import { initMenu } from "./menu";
import { startEffects } from "./page-effects";
import { workerLoop } from "./renderer";

// The same bundled code runs in either context. No extra request on startup
// and no second copy of the terrain equations for the fallback renderer.
if (typeof document === "undefined") {
  workerLoop();
} else if (document.getElementById("hero-lettering")) {
  initMenu();
  startEffects(document.currentScript?.textContent ?? "");
}
