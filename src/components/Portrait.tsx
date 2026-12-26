"use client";
import Image from "next/image";
import { useRef } from "react";

export default function Portrait({ alt }: { alt: string }) {
  const ref = useRef<HTMLButtonElement>(null);
  const move = (e: React.PointerEvent) => {
    const el = ref.current!;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--x", `${x * 100}%`);
    el.style.setProperty("--y", `${y * 100}%`);
    el.style.setProperty("--rx", `${(0.5 - y) * 10}deg`);
    el.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
  };
  const reset = () => ["--x", "--y", "--rx", "--ry"].forEach((p) => ref.current!.style.removeProperty(p));
  const ping = () => {
    const el = ref.current!;
    el.classList.remove("ping"); void el.offsetWidth; el.classList.add("ping");
  };
  return (
    <button ref={ref} className="portrait" onPointerMove={move} onPointerLeave={reset} onClick={ping} aria-label="Portrait. Press to send a sonar ping.">
      <Image src="/photos/seto.webp" alt={alt} width={472} height={673} priority />
      <span className="lens" /><span className="ring" />
    </button>
  );
}
