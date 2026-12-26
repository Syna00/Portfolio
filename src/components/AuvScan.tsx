"use client";
import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

// Put your own CAD export in public/models/ and set this, e.g. "/models/auv.glb"
const MODEL_URL = "";
const RAMP = " .:-=+*#%@";

const LABELS = [
  { id: "cam", at: new THREE.Vector3(0, 0, 1.75), title: "Camera", text: "Front-facing dome", side: -1 },
  { id: "hull", at: new THREE.Vector3(0, 0.42, -0.2), title: "Electronics hull", text: "Raspberry Pi 3 and Pixhawk", side: 1 },
  { id: "thr", at: new THREE.Vector3(1.25, -0.35, -0.85), title: "Six thrusters", text: "One ESC each, 14.8 V", side: 1 },
];

function buildAuv() {
  const g = new THREE.Group();
  const white = new THREE.MeshStandardMaterial({ color: 0xdfe9ea, roughness: 0.35, metalness: 0.3 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x35505c, roughness: 0.5, metalness: 0.6 });
  const accent = new THREE.MeshStandardMaterial({ color: 0x3dff8b, emissive: 0x1c7a48, roughness: 0.4 });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m;
  };
  const H = Math.PI / 2;
  add(new THREE.CylinderGeometry(0.46, 0.46, 2.4, 40), white, 0, 0, 0, H);
  add(new THREE.SphereGeometry(0.46, 40, 20, 0, Math.PI * 2, 0, H), new THREE.MeshStandardMaterial({ color: 0x6fd8ff, transparent: true, opacity: 0.55, roughness: 0.05 }), 0, 0, 1.2, H);
  add(new THREE.SphereGeometry(0.18, 24, 16), dark, 0, 0, 1.34);
  add(new THREE.SphereGeometry(0.46, 40, 20, 0, Math.PI * 2, 0, H), dark, 0, 0, -1.2, -H);
  [-0.8, 0, 0.8].forEach((z) => add(new THREE.TorusGeometry(0.48, 0.05, 10, 48), dark, 0, 0, z));
  add(new THREE.BoxGeometry(0.08, 0.04, 1.4), accent, 0, 0.47, 0);
  [-0.95, 0.95].forEach((x) => {
    add(new THREE.BoxGeometry(0.1, 0.1, 2.7), dark, x, -0.62, 0);
    [-0.9, 0.9].forEach((z) => {
      add(new THREE.BoxGeometry(0.08, 0.75, 0.08), dark, x, -0.28, z);
      add(new THREE.BoxGeometry(0.95, 0.07, 0.07), dark, x / 2, 0.05, z);
    });
  });
  const thruster = (x: number, y: number, z: number, rx: number) => {
    const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.x = rx;
    t.add(new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.36, 28, 1, true), Object.assign(white.clone(), { side: THREE.DoubleSide })));
    const prop = new THREE.Group(); prop.name = "prop";
    for (let i = 0; i < 4; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.02, 0.08), accent);
      blade.rotation.set(0.5, (i * Math.PI) / 2, 0, "YXZ"); blade.translateX(0.12); prop.add(blade);
    }
    prop.add(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 16), dark));
    t.add(prop); g.add(t);
  };
  [-1.25, 1.25].forEach((x) => [-0.85, 0.85].forEach((z) => thruster(x, -0.35, z, H))); // horizontal
  [-0.8, 0.8].forEach((x) => thruster(x, 0.12, 0, 0)); // vertical
  return g;
}

export default function AuvScan() {
  const wrap = useRef<HTMLDivElement>(null);
  const gl = useRef<HTMLCanvasElement>(null);
  const txt = useRef<HTMLCanvasElement>(null);
  const deg = useRef<HTMLSpanElement>(null);
  const full = useRef(false);
  const [ascii, setAscii] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const box = wrap.current!, out = txt.current!, ctx = out.getContext("2d")!;
    const small = document.createElement("canvas"), sctx = small.getContext("2d", { willReadFrequently: true })!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: gl.current!, alpha: true, antialias: true }); }
    catch { setFailed(true); return; }
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 1.75, 6.3); camera.lookAt(0, -0.1, 0);
    scene.add(new THREE.HemisphereLight(0xcfefff, 0x06202c, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(4, 5, 4); scene.add(key);
    const rim = new THREE.DirectionalLight(0x3dff8b, 1.4); rim.position.set(-5, 1, -4); scene.add(rim);
    const rig = new THREE.Group(); scene.add(rig);
    if (MODEL_URL) new GLTFLoader().load(MODEL_URL, ({ scene: m }) => {
      const b = new THREE.Box3().setFromObject(m), s = b.getSize(new THREE.Vector3());
      const k = 3.4 / Math.max(s.x, s.y, s.z);
      m.scale.setScalar(k); m.position.copy(b.getCenter(new THREE.Vector3()).multiplyScalar(-k)); rig.add(m);
    }, undefined, () => setFailed(true));
    else rig.add(buildAuv());

    let w = 0, h = 0;
    const resize = () => {
      w = box.clientWidth; h = box.clientHeight;
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.fov = w < 600 ? 50 : 34; camera.updateProjectionMatrix();
      out.width = w; out.height = h;
    };
    const ro = new ResizeObserver(resize); ro.observe(box); resize();

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yaw = -0.75, drag: number | null = null, mouse: [number, number] | null = null, visible = true, raf = 0, last = 0;
    const down = (e: PointerEvent) => { drag = e.clientX; box.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect(); mouse = [e.clientX - r.left, e.clientY - r.top];
      if (drag !== null) { yaw += (e.clientX - drag) * 0.01; drag = e.clientX; }
    };
    const up = () => { drag = null; };
    const leave = () => { mouse = null; drag = null; };
    const keys = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") { yaw -= 0.15; e.preventDefault(); }
      if (e.key === "ArrowRight") { yaw += 0.15; e.preventDefault(); }
    };
    box.addEventListener("pointerdown", down); box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up); box.addEventListener("pointercancel", up);
    box.addEventListener("pointerleave", leave); box.addEventListener("keydown", keys);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }); io.observe(box);
    const v = new THREE.Vector3();

    const frame = (t: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (t - last) / 1000); last = t;
      if (!visible) return;
      if (drag === null && !still) yaw += dt * 0.35;
      rig.rotation.y = yaw;
      rig.position.y = still ? 0 : Math.sin(t / 1100) * 0.07;
      if (!still) rig.traverse((o) => { if (o.name === "prop") o.rotation.y += dt * 9; });
      renderer.render(scene, camera);

      // ASCII: sample the 3D render at one pixel per character
      const cw = 6, ch = 9, cols = Math.floor(w / cw), rows = Math.floor(h / ch);
      ctx.clearRect(0, 0, w, h);
      gl.current!.style.opacity = full.current ? "0" : "1";
      if (cols && rows) {
        small.width = cols; small.height = rows;
        sctx.drawImage(gl.current!, 0, 0, cols, rows);
        const px = sctx.getImageData(0, 0, cols, rows).data;
        const bandY = still ? h * 0.38 : ((Math.sin(t / 1900) + 1) / 2) * (h - 110), bandH = 100;
        ctx.font = "9px ui-monospace, Menlo, Consolas, monospace"; ctx.textBaseline = "top";
        for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
          const x = c * cw, y = r * ch;
          const on = full.current || (y > bandY && y < bandY + bandH) || (mouse && Math.hypot(x - mouse[0], y - mouse[1]) < 70);
          if (!on) continue;
          const i = (r * cols + c) * 4;
          if (px[i + 3] < 40) continue;
          const lum = (px[i] * 0.3 + px[i + 1] * 0.6 + px[i + 2] * 0.1) / 255;
          ctx.fillStyle = "#040d07"; ctx.fillRect(x, y, cw, ch);
          ctx.fillStyle = lum > 0.62 ? "#d6f5de" : "#3dff8b";
          ctx.fillText(RAMP[Math.max(1, Math.min(RAMP.length - 1, Math.round(lum * (RAMP.length - 1))))], x, y);
        }
        if (!full.current) { ctx.fillStyle = "rgba(61,255,139,.5)"; ctx.fillRect(0, bandY, w, 1); ctx.fillRect(0, bandY + bandH, w, 1); }
      }

      // Compass ring under the vehicle; it turns with the model
      const rx = Math.min(w * 0.44, 390), ry = rx * 0.27, cx = w / 2, cy = h * 0.66;
      ctx.save(); ctx.globalCompositeOperation = "destination-over";
      for (let i = 0; i < 72; i++) {
        const a = (i / 72) * Math.PI * 2 + yaw, k = i % 6 === 0 ? 1.09 : 1.04;
        ctx.strokeStyle = i % 18 === 0 ? "#ffd257" : "rgba(141,187,155,.45)";
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * rx, cy + Math.sin(a) * ry);
        ctx.lineTo(cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k); ctx.stroke();
      }
      ctx.restore();

      // Callout lines that follow points on the vehicle
      if (w > 700) {
        LABELS.forEach((l, i) => {
          v.copy(l.at); rig.localToWorld(v); v.project(camera);
          const x = ((v.x + 1) / 2) * w, y = ((1 - v.y) / 2) * h;
          const el = box.querySelector<HTMLElement>(`[data-label="${l.id}"]`)!;
          const ex = l.side < 0 ? el.offsetLeft + el.offsetWidth : el.offsetLeft, ey = el.offsetTop + el.offsetHeight + 4;
          ctx.strokeStyle = "rgba(214,245,222,.6)"; ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(x, y); ctx.stroke();
          ctx.beginPath(); ctx.arc(x, y, 3 + i * 0, 0, Math.PI * 2); ctx.fillStyle = "#ffd257"; ctx.fill();
        });
      }
      if (deg.current) deg.current.textContent = String(Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360)).padStart(3, "0");
    };
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect();
      box.removeEventListener("pointerdown", down); box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up); box.removeEventListener("pointercancel", up);
      box.removeEventListener("pointerleave", leave); box.removeEventListener("keydown", keys);
      renderer.dispose();
    };
  }, []);

  return (
    <figure className="scan">
      <div ref={wrap} className="stage" tabIndex={0} aria-label="Rotating 3D model of an AUV. Drag or use the arrow keys to turn it.">
        <canvas ref={gl} /><canvas ref={txt} />
        {LABELS.map((l) => (
          <p key={l.id} data-label={l.id} className={`callout c-${l.id}`}><b>{l.title}</b><br />{l.text}</p>
        ))}
        {failed && <p className="fail">The 3D view could not load in this browser.</p>}
      </div>
      <figcaption>
        <span>Illustrative AUV model. Drag to turn it. Heading <span ref={deg}>000</span>°</span>
        <button aria-pressed={ascii} onClick={() => { full.current = !ascii; setAscii(!ascii); }}>{ascii ? "Show scan line" : "Show all as ASCII"}</button>
      </figcaption>
    </figure>
  );
}
