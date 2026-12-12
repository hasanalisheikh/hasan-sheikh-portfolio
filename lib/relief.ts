const tau = Math.PI * 2;

/** An etched height field. Different frequencies travel at different rates,
 * so ridgelines roll past each other rather than sliding across a flat plane. */
export function elevation(u: number, v: number, time: number) {
  const x = (u - .5) * tau;
  const z = v * tau;
  const ridge = Math.cos(x * 1.17 + z * .83 + .12 * Math.sin(time)) * .095;
  const valley = 1 - .7 * Math.exp(-x * x * 2.5 - z * z);
  const swell = Math.sin(x * 2.1 - z * 1.55 + .48 * Math.sin(time * .78)) * .047
    + Math.cos(x * 4.1 + z * 1.32 + Math.sin(x * 1.8 + time * .56)) * .045;
  const fold = Math.sin(x * 7 + z * 1.45 + Math.cos(z * 2.4 + x * 2.7 + time * .45) * 1.7) * .019
    + Math.sin(x * 11.7 - z * 3.2 + Math.sin(x * 4.1 + time) * 1.6) * .012;
  const grain = Math.cos(x * 22 + z * 4.4 + Math.cos(x * 8.1 - z * 2.2)) * .004
    + Math.sin(x * 44.5 - z * 6.8) * .0019;
  return ridge + valley * (swell + fold + grain);
}

export function sun(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, lift: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.globalAlpha = 1 - lift;
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 2.5);
  halo.addColorStop(0, "#ffffff42");
  halo.addColorStop(.4, "#ffffff14");
  halo.addColorStop(1, "#ffffff00");
  ctx.fillStyle = halo;
  ctx.fillRect(-r * 2.5, -r * 2.5, r * 5, r * 5);
  ctx.strokeStyle = "#ddd";
  ctx.lineWidth = .6;
  for (let ring = 1; ring < 10; ring++) {
    const radius = r * (1 + ring * .025 + (ring * .26 + .25) * lift);
    ctx.globalAlpha = (1 - lift) * (.09 + lift) * (1 - ring / 11);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, tau);
    ctx.stroke();
  }
  ctx.globalAlpha = 1 - lift;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, tau);
  const silver = ctx.createLinearGradient(0, -r, 0, r);
  silver.addColorStop(0, "#fff");
  silver.addColorStop(.55, "#f7f7f7");
  silver.addColorStop(1, "#888");
  ctx.fillStyle = silver;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = "black";
  for (let i = 0; i < 23; i++) {
    ctx.fillRect(-r, r * (-.22 + i * .055), 2 * r, r * .045 * ((i + 1) / 23) ** 1.6);
  }
  ctx.restore();
}
