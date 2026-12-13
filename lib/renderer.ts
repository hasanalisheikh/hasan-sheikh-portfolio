import { createField, fitHeight, type Frame, type Layout } from "./field";

type DrawRequest = { surface?: OffscreenCanvas; layout?: Layout; height?: number; frame: Frame };

export function workerLoop() {
  let canvas: OffscreenCanvas;
  let layout: Layout;
  let draw: ReturnType<typeof createField>;
  self.onmessage = ({ data }: MessageEvent<DrawRequest>) => {
    if (data.surface) canvas = data.surface;
    if (data.layout || data.height !== undefined) {
      layout = data.layout ?? fitHeight(layout, data.height!);
      draw = createField(canvas, layout);
    }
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
  let sent: Layout | undefined;
  let pending = false;
  let busy = false;
  let started = false;

  function submit(surface?: OffscreenCanvas) {
    // Only the most recent frame is useful after a long draw. Compare with
    // the last layout the worker actually received, even across a rotation.
    if (busy) {
      pending = true;
      return;
    }
    pending = false;
    busy = true;
    const request: DrawRequest = { frame: latest };
    if (surface) request.surface = surface;
    if (sent !== layout) {
      if (sent?.pixels === layout.pixels) request.height = layout.h;
      else request.layout = layout;
      sent = layout;
    }
    worker!.postMessage(request, surface ? [surface] : []);
  }

  function startWorker() {
    if (!source || !canvas.transferControlToOffscreen || typeof Worker === "undefined") return;
    const layer = canvas.cloneNode() as HTMLCanvasElement;
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    function fallback() {
      worker?.terminate();
      worker = undefined;
      pending = false;
      sent = undefined;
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
        if (pending) submit();
      };
      submit(surface);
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
      submit();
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
