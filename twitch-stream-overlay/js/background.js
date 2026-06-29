/* Procedural, reusable lava/contour renderer. Tune speed and colors here if desired. */
(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  class LavaBackground {
    constructor(host, index) {
      this.host = host;
      this.canvas = document.createElement("canvas");
      this.canvas.className = "lava-canvas";
      this.canvas.setAttribute("aria-hidden", "true");
      this.ctx = this.canvas.getContext("2d", { alpha: false, desynchronized: true });
      this.seed = 41 + index * 19;
      this.lastFrame = 0;
      this.host.prepend(this.canvas);
      this.resize = this.resize.bind(this);
      this.frame = this.frame.bind(this);
      this.resize();
      new ResizeObserver(this.resize).observe(this.host);
      requestAnimationFrame(this.frame);
    }

    resize() {
      const rect = this.host.getBoundingClientRect();
      /* Half-resolution rendering keeps OBS GPU use modest while CSS scales cleanly. */
      this.width = Math.max(480, Math.round(rect.width * 0.58));
      this.height = Math.max(270, Math.round(rect.height * 0.58));
      if (this.canvas.width !== this.width || this.canvas.height !== this.height) {
        this.canvas.width = this.width;
        this.canvas.height = this.height;
      }
      this.applyCameraCutout(rect);
    }

    applyCameraCutout(hostRect) {
      const cutout = this.host.closest(".scene")?.querySelector("[data-background-cutout]");
      if (!cutout) return;
      const rect = cutout.getBoundingClientRect();
      const x = Math.max(0, rect.left - hostRect.left);
      const y = Math.max(0, rect.top - hostRect.top);
      const width = Math.min(hostRect.width - x, rect.width);
      const height = Math.min(hostRect.height - y, rect.height);
      const images = "linear-gradient(#000 0 0), linear-gradient(#000 0 0)";
      const sizes = `100% 100%, ${width}px ${height}px`;
      const positions = `0 0, ${x}px ${y}px`;
      this.host.style.webkitMaskImage = images;
      this.host.style.webkitMaskSize = sizes;
      this.host.style.webkitMaskPosition = positions;
      this.host.style.webkitMaskRepeat = "no-repeat";
      this.host.style.webkitMaskComposite = "xor";
      this.host.style.maskImage = images;
      this.host.style.maskSize = sizes;
      this.host.style.maskPosition = positions;
      this.host.style.maskRepeat = "no-repeat";
      this.host.style.maskComposite = "exclude";
    }

    blobPath(cx, cy, radius, time, seed, offset) {
      const ctx = this.ctx;
      const points = 72;
      ctx.beginPath();
      for (let i = 0; i <= points; i += 1) {
        const angle = (i / points) * TAU;
        const wobble =
          Math.sin(angle * 2 + seed * 0.7 + time * 0.18) * 0.13 +
          Math.sin(angle * 3 - seed + time * 0.11) * 0.08 +
          Math.cos(angle * 5 + seed * 1.3 - time * 0.07) * 0.045;
        const r = radius * (offset + wobble);
        const x = cx + Math.cos(angle) * r * (1 + 0.14 * Math.sin(seed));
        const y = cy + Math.sin(angle) * r * (0.84 + 0.12 * Math.cos(seed * 1.7));
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }

    drawBlob(blob, time) {
      const ctx = this.ctx;
      const cycle = time / 48;
      const a = cycle * TAU;
      const cx = this.width * (blob.x + Math.sin(a * blob.fx + blob.p) * blob.dx);
      const cy = this.height * (blob.y + Math.cos(a * blob.fy + blob.p * 1.3) * blob.dy);
      const radius = Math.min(this.width, this.height) * blob.r;
      const rings = blob.rings || 6;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(a * blob.fr + blob.p) * 0.18);
      ctx.translate(-cx, -cy);

      for (let ring = rings; ring >= 0; ring -= 1) {
        const factor = 0.38 + (ring / rings) * 0.68;
        this.blobPath(cx, cy, radius, time, blob.p + ring * 0.23, factor);
        if (ring === rings) {
          const gradient = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius * 1.15);
          gradient.addColorStop(0, blob.hot ? "#ff6930" : "#d83217");
          gradient.addColorStop(0.48, blob.hot ? "#e83b19" : "#b92613");
          gradient.addColorStop(1, "#65170f");
          ctx.fillStyle = gradient;
          ctx.globalAlpha = 0.9;
          ctx.fill();
        } else {
          ctx.globalAlpha = 0.9 - (rings - ring) * 0.035;
          ctx.strokeStyle = ring % 2 ? "#121711" : (blob.hot ? "#ff6a31" : "#e63d1c");
          ctx.lineWidth = Math.max(1.25, radius * 0.022);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 0.92;
      this.blobPath(cx, cy, radius, time, blob.p + 3.4, 0.23);
      ctx.fillStyle = blob.hot ? "#ff6a31" : "#1a1e18";
      ctx.fill();
      ctx.restore();
    }

    drawRibbon(time) {
      const ctx = this.ctx;
      const xBase = this.width * 0.27;
      ctx.save();
      ctx.globalAlpha = 0.78;
      for (let line = 0; line < 7; line += 1) {
        ctx.beginPath();
        for (let y = -30; y <= this.height + 30; y += 8) {
          const x = xBase + line * 11 + Math.sin(y * 0.013 + time * 0.12 + line * 0.32) * 26 + Math.sin(y * 0.025 - time * 0.07) * 8;
          if (y === -30) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = line % 3 === 0 ? "#ff5725" : "#d83217";
        ctx.lineWidth = line % 3 === 0 ? 3 : 1.8;
        ctx.stroke();
      }
      ctx.restore();
    }

    draw(time) {
      const ctx = this.ctx;
      const bg = ctx.createLinearGradient(0, 0, this.width, this.height);
      bg.addColorStop(0, "#090b09");
      bg.addColorStop(0.52, "#171b15");
      bg.addColorStop(1, "#080a08");
      ctx.globalAlpha = 1;
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, this.width, this.height);

      const blobs = [
        { x: -0.03, y: 0.15, r: 0.46, dx: 0.05, dy: 0.06, fx: 1, fy: 1, fr: 2, p: 0.2, hot: true, rings: 7 },
        { x: 0.79, y: 0.11, r: 0.36, dx: 0.05, dy: 0.04, fx: 2, fy: 1, fr: 1, p: 2.1, hot: false, rings: 6 },
        { x: 0.67, y: 0.68, r: 0.5, dx: 0.08, dy: 0.05, fx: 1, fy: 2, fr: 1, p: 4.3, hot: true, rings: 7 },
        { x: 0.14, y: 0.92, r: 0.35, dx: 0.04, dy: 0.06, fx: 2, fy: 1, fr: 2, p: 5.4, hot: false, rings: 5 },
        { x: 1.01, y: 0.94, r: 0.29, dx: 0.03, dy: 0.03, fx: 1, fy: 1, fr: 1, p: 1.4, hot: false, rings: 5 },
      ];

      blobs.forEach((blob) => this.drawBlob(blob, time));
      this.drawRibbon(time);
    }

    frame(timestamp) {
      if (reducedMotion || timestamp - this.lastFrame > 33) {
        this.draw(reducedMotion ? 0 : timestamp / 1000);
        this.lastFrame = timestamp;
      }
      if (!reducedMotion) requestAnimationFrame(this.frame);
    }
  }

  document.querySelectorAll(".lava-background").forEach((host, index) => new LavaBackground(host, index));
})();
