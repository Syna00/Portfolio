"use client";
import { useEffect, useRef, useState } from "react";

type Step = { name: string; via?: string; text: string };

export default function SignalFlow({ steps }: { steps: Step[] }) {
  const [at, setAt] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const [running, setRunning] = useState(false);
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setRunning(false); };
  useEffect(() => stop, []);

  const trace = () => {
    stop(); setAt(0); setRunning(true);
    let i = 0;
    timer.current = setInterval(() => { i += 1; setAt(i); if (i === steps.length - 1) stop(); }, 700);
  };

  return (
    <div className="flow">
      <ol>
        {steps.map((s, i) => (
          <li key={s.name} className={i < at ? "done" : ""}>
            <button aria-pressed={i === at} onClick={() => { stop(); setAt(i); }}>{s.name}</button>
            {s.via && <span>{s.via}</span>}
          </li>
        ))}
      </ol>
      <p className="flowtext" aria-live={running ? "off" : "polite"}><b>{steps[at].name}.</b> {steps[at].text}</p>
      <button className="trace" onClick={trace}>Trace a command</button>
    </div>
  );
}
