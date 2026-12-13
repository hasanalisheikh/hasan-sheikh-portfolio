import { createField, type Frame, type Layout } from "./field";

type DrawRequest = { surface?: OffscreenCanvas; layout?: Layout; frame: Frame };

export function workerLoop() {
  let canvas: OffscreenCanvas;
  let draw: ReturnType<typeof createField>;
  self.onmessage = ({ data }: MessageEvent<DrawRequest>) => {
    if (data.surface) canvas = data.surface;
    if (data.layout) draw = createField(canvas, data.layout);
    draw(data.frame);
    self.postMessage(null);
  };
}

/** Paint the opening frame immediately. While the worker starts, leave it
 * visible. Browsers without worker canvas support use the same draw function. */
export function renderer(canvas: HTMLCanvasElement, source: string) {
  let worker: Worker | undefined;
  let draw: ReturnType<typeof createField>;
  let layout: Layout;
  let latest: Frame;
  let pending: DrawRequest | undefined;
  let busy = false;
  let started = false;

  function submit(request: DrawRequest) {
    // A long scroll must never build a queue of stale frames.
    if (busy) {
      pending = { ...pending, ...request };
      return;
    }
    busy = true;
    worker!.postMessage(request, request.surface ? [request.surface] : []);
  }

  function startWorker() {
    if (!source || !canvas.transferControlToOffscreen || typeof Worker === "undefined") return;
    const layer = canvas.cloneNode() as HTMLCanvasElement;
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    function fallback() {
      worker?.terminate();
      worker = undefined;
      pending = undefined;
      draw = createField(canvas, layout);
      draw(latest);
      if (layer.isConnected) layer.replaceWith(canvas);
    }
    try {
      const surface = layer.transferControlToOffscreen();
      worker = new Worker(url, { name: "Landscape" });
      worker.onerror = fallback;
      worker.onmessage = () => {
        if (canvas.isConnected) {
          canvas.replaceWith(layer);
          // Release the opening frame's backing store.
          canvas.width = 1;
        }
        busy = false;
        if (pending) {
          const request = pending;
          pending = undefined;
          submit(request);
        }
      };
      submit({ surface, layout, frame: latest });
    } catch {
      fallback();
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  return (next: Layout, frame: Frame, still: boolean) => {
    latest = frame;
    const changed = next !== layout;
    layout = next;
    if (worker) {
      submit(changed ? { layout, frame } : { frame });
    } else {
      if (changed) draw = createField(canvas, layout);
      draw(frame);
      if (!started && !still) {
        started = true;
        startWorker();
      }
    }
  };
}
