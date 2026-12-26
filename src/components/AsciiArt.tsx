"use client";
import { useEffect, useRef } from "react";

type C = CanvasRenderingContext2D;
const W = 640, H = 380;

function sphere(c: C, x: number, y: number, r: number, light = 235) {
  const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  g.addColorStop(0, `rgb(${light},${light},${light})`); g.addColorStop(0.7, "#666"); g.addColorStop(1, "#222");
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
}
const line = (c: C, a: number[], b: number[], w = 4, col = "#777") => {
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
};
const ring = (c: C, x: number, y: number, r: number, w: number, col: string) => {
  c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
};

// Original tonal drawings, one per project. They are turned into characters below.
const SCENES: Record<string, (c: C) => void> = {
  "rov-thruster-control": (c) => {
    ring(c, 320, 190, 165, 26, "#999"); ring(c, 320, 190, 183, 5, "#555");
    for (let i = 0; i < 4; i++) {
      c.save(); c.translate(320, 190); c.rotate((i * Math.PI) / 2 + 0.4);
      const g = c.createLinearGradient(0, -60, 150, 60); g.addColorStop(0, "#eee"); g.addColorStop(1, "#333");
      c.fillStyle = g; c.beginPath(); c.moveTo(25, -12); c.bezierCurveTo(80, -95, 160, -60, 145, 5); c.bezierCurveTo(115, 30, 60, 25, 25, 14); c.fill();
      c.restore();
    }
    sphere(c, 320, 190, 44);
  },
  "auv-power-distribution": (c) => {
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2, p = [320 + Math.cos(a) * 225, 190 + Math.sin(a) * 140];
      line(c, [320, 190], p, 9); ring(c, p[0], p[1], 40, 9, "#aaa"); sphere(c, p[0], p[1], 20);
    }
    c.fillStyle = "#555"; c.fillRect(245, 135, 150, 110); ring(c, 320, 190, 100, 3, "#666");
    c.fillStyle = "#eee"; c.beginPath();
    [[340, 122], [284, 200], [318, 200], [298, 262], [362, 176], [326, 176]].forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.fill();
  },
  skillsync: (c) => {
    const n = [[320, 190, 62], [120, 95, 38], [515, 80, 44], [105, 295, 46], [500, 300, 36], [310, 45, 24], [350, 335, 26]];
    n.slice(1).forEach((p, i) => { line(c, n[0], p, 6); line(c, p, n[1 + ((i + 2) % 6)], 2, "#444"); });
    n.forEach(([x, y, r]) => sphere(c, x, y, r));
  },
  kocokin: (c) => {
    ring(c, 320, 190, 135, 4, "#555");
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2, x = 320 + Math.cos(a) * 215, y = 190 + Math.sin(a) * 140;
      sphere(c, x, y, 36, i === 0 ? 255 : 150); ring(c, x, y, 25, 3, "#333");
    }
    [260, 222, 184, 146].forEach((y, i) => {
      c.fillStyle = i === 3 ? "#ddd" : "#777"; c.beginPath(); c.ellipse(320, y, 82, 26, 0, 0, Math.PI * 2); c.fill();
      ring(c, 320, y, 8, 3, "#222");
    });
  },
};

export default function AsciiArt({ slug, src }: { slug: string; src?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = box.current!, out = canvas.current!;
    const scene = document.createElement("canvas"); scene.width = W; scene.height = H;
    const s = scene.getContext("2d")!; SCENES[slug]?.(s);
    const small = document.createElement("canvas"), sm = small.getContext("2d", { willReadFrequently: true })!;
    const x = out.getContext("2d")!;
    let data: Uint8ClampedArray, cols = 0, rows = 0, w = 0, h = 0, raf = 0;

    const paint = (scan: number) => {
      x.fillStyle = "#0a2a15"; x.fillRect(0, 0, w, h);
      x.font = "6px ui-monospace, Menlo, Consolas, monospace"; x.textBaseline = "top";
      for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
        const i = (r * cols + q) * 4;
        const l = (data[i] / 255) * (data[i + 3] / 255);
        const boost = Math.abs(r - scan) < 3 ? 0.18 : 0;
        const v = Math.min(1, l + boost + ((q * 7 + r * 13) % 11) / 90);
        if (v < 0.06) continue;
        x.fillStyle = `rgba(${50 + v * 160},${150 + v * 105},${80 + v * 110},${0.18 + v * 0.82})`;
        x.fillText(v > 0.75 ? "#" : v > 0.45 ? "+" : v > 0.2 ? ":" : ".", q * 4, r * 5);
      }
    };
    const resize = () => {
      w = el.clientWidth; h = el.clientHeight; cols = Math.ceil(w / 4); rows = Math.ceil(h / 5);
      if (!cols || !rows) return;
      const dpr = Math.min(devicePixelRatio, 2); out.width = w * dpr; out.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0);
      small.width = cols; small.height = rows;
      const k = Math.min(cols * 4 / W, rows * 5 / H);
      sm.drawImage(scene, (cols - (W * k) / 4) / 2, (rows - (H * k) / 5) / 2, (W * k) / 4, (H * k) / 5);
      data = sm.getImageData(0, 0, cols, rows).data;
      paint(-9);
    };
    const ro = new ResizeObserver(resize); ro.observe(el);

    // A scan line runs across the picture while the card is hovered or focused
    const card = el.closest("a")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const start = () => {
      if (still || src) return;
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const step = (t: number) => { paint(((t - t0) / 25) % (rows + 10)); raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    };
    const stop = () => { cancelAnimationFrame(raf); paint(-9); };
    card.addEventListener("pointerenter", start); card.addEventListener("pointerleave", stop);
    card.addEventListener("focus", start); card.addEventListener("blur", stop);

    const io = new IntersectionObserver(([e]) => {
      if (matchMedia("(hover: none)").matches) el.classList.toggle("seen", e.intersectionRatio > 0.9);
    }, { threshold: [0, 0.9, 1] });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      card.removeEventListener("pointerenter", start); card.removeEventListener("pointerleave", stop);
      card.removeEventListener("focus", start); card.removeEventListener("blur", stop);
    };
  }, [slug, src]);

  return (
    <span ref={box} className="art" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" />}
      <canvas ref={canvas} />
    </span>
  );
}
