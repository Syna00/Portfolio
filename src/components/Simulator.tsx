"use client";
import { useEffect, useRef, useState } from "react";

const KEYS = [
  ["w", "Forward"], ["s", "Back"], ["a", "Turn left"], ["d", "Turn right"],
  ["r", "Up"], ["f", "Down"], ["q", "Roll left"], ["e", "Roll right"],
] as const;
const NAMES = ["H-Left", "H-Right", "V-Left", "V-Right"];

export default function Simulator() {
  const held = useRef(new Set<string>());
  const [armed, setArmed] = useState(false);
  const [gain, setGain] = useState(20);
  const [s, setS] = useState({ out: [0, 0, 0, 0], heading: 72, depth: 1.2, roll: 0 });

  const stop = () => { held.current.clear(); setArmed(false); setS((p) => ({ ...p, out: [0, 0, 0, 0] })); };

  useEffect(() => {
    if (!armed) return;
    const id = setInterval(() => {
      const k = held.current, ax = (a: string, b: string) => Number(k.has(a)) - Number(k.has(b));
      const surge = ax("w", "s"), yaw = ax("d", "a"), heave = ax("r", "f"), roll = ax("e", "q");
      const g = gain / 100;
      const raw = [surge + yaw, surge - yaw, heave + roll, heave - roll];
      const peak = Math.max(1, ...raw.map(Math.abs)); // too much? scale all four together, so the direction stays true
      const target = raw.map((v) => (v / peak) * g);
      setS((p) => ({
        out: p.out.map((v, i) => v + (target[i] - v) * 0.3),
        heading: (p.heading + yaw * g * 8 + 360) % 360,
        depth: Math.max(0, Math.min(10, p.depth - heave * g * 0.25)),
        roll: p.roll + (roll * 25 - p.roll) * 0.15,
      }));
    }, 60);
    return () => clearInterval(id);
  }, [armed, gain]);

  useEffect(() => {
    const clear = () => held.current.clear();
    window.addEventListener("blur", clear);
    return () => window.removeEventListener("blur", clear);
  }, []);

  const pwm = s.out.map((v) => Math.round(1500 + v * 400));
  const glow = (i: number) => ({ opacity: 0.15 + Math.min(1, Math.abs(s.out[i]) * 2.5), fill: s.out[i] >= 0 ? "var(--signal)" : "var(--amber)" });

  return (
    <div className="sim" tabIndex={0} aria-label="ROV thruster simulator"
      onKeyDown={(e) => {
        const k = e.key.toLowerCase();
        if (e.key === " ") { e.preventDefault(); stop(); }
        else if (KEYS.some(([x]) => x === k)) { e.preventDefault(); held.current.add(k); }
      }}
      onKeyUp={(e) => held.current.delete(e.key.toLowerCase())}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) held.current.clear(); }}>
      <div className="simbar">
        <button className={armed ? "arm on" : "arm"} onClick={() => (armed ? stop() : setArmed(true))}>{armed ? "Disarm" : "Arm thrusters"}</button>
        <label>Gain {gain}% <input type="range" min={10} max={60} step={5} value={gain} onChange={(e) => setGain(+e.target.value)} /></label>
        <button className="estop" onClick={stop}>Emergency stop</button>
      </div>
      <div className="simgrid">
        <svg viewBox="0 0 240 240" role="img" aria-label="Top view of the vehicle and its four thrusters">
          <g transform={`rotate(${s.heading - 72} 120 120)`}>
            <rect x="75" y="50" width="90" height="140" rx="22" className="hull" />
            <path d="M120 62l12 20h-24z" fill="var(--foam)" />
            <rect x="42" y="135" width="24" height="55" rx="8" style={glow(0)} />
            <rect x="174" y="135" width="24" height="55" rx="8" style={glow(1)} />
            <circle cx="98" cy="118" r="17" style={glow(2)} />
            <circle cx="142" cy="118" r="17" style={glow(3)} />
          </g>
        </svg>
        <div>
          {NAMES.map((n, i) => (
            <div className="bar" key={n}>
              <span>{n}</span>
              <div><i style={{ left: `${50 + Math.min(0, s.out[i]) * 50}%`, width: `${Math.abs(s.out[i]) * 50}%`, background: glow(i).fill }} /></div>
              <b>{armed ? pwm[i] : "Off"}</b>
            </div>
          ))}
          <dl>
            <div><dt>Heading</dt><dd>{Math.round(s.heading) % 360}°</dd></div>
            <div><dt>Depth</dt><dd>{s.depth.toFixed(2)} m</dd></div>
            <div><dt>Roll</dt><dd>{s.roll.toFixed(0)}°</dd></div>
          </dl>
        </div>
      </div>
      <div className="pad">
        {KEYS.map(([k, label]) => (
          <button key={k} disabled={!armed}
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); held.current.add(k); }}
            onPointerUp={() => held.current.delete(k)} onPointerCancel={() => held.current.delete(k)} onLostPointerCapture={() => held.current.delete(k)}>
            <kbd>{k.toUpperCase()}</kbd> {label}
          </button>
        ))}
      </div>
      <p className="hint">Arm, then hold a button or key. Space stops everything. This is a browser simulation, not a live vehicle.</p>
    </div>
  );
}
