// Inlined at build time so the scene is visible before React hydrates.
import { paintOpening } from "./hero";

const canvas = document.querySelector<HTMLCanvasElement>("canvas.field");
if (canvas) paintOpening(canvas);
