"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { profile, projects, skills } from "@/src/data/portfolio";

type Line = { text: string; href?: string };
const say = (text: string): Line[] => [{ text }];
const LINKS: [string, string][] = [
  ["email", `mailto:${profile.email}`], ["github", profile.github], ["linkedin", profile.linkedin],
  ["instagram", profile.instagram], ["spotify", profile.spotify],
];

export default function Terminal() {
  const router = useRouter();
  const [lines, setLines] = useState<Line[]>(say("Type help and press Enter."));
  const [value, setValue] = useState("");
  const past = useRef<string[]>([]), at = useRef(0), log = useRef<HTMLDivElement>(null);
  useEffect(() => { log.current!.scrollTop = log.current!.scrollHeight; }, [lines]);

  const run = (c: string): Line[] => {
    const [cmd, ...rest] = c.split(/\s+/), arg = rest.join(" ");
    const link = LINKS.find(([k]) => k === cmd);
    if (link) return [{ text: link[1].replace("mailto:", ""), href: link[1] }];
    switch (cmd) {
      case "help": return [
        "whoami             who built this page",
        "skills             languages and tools",
        "projects           list the projects",
        "open <project>     go to one, for example: open rov",
        "drive              jump to the thruster simulator",
        "cv                 get the CV",
        "contact            email and social links",
        "clear              empty the screen",
      ].map((text) => ({ text }));
      case "whoami": return say(`${profile.name}. ${profile.role}.`);
      case "skills": return Object.entries(skills).map(([k, v]) => ({ text: `${k}: ${v.join(", ")}` }));
      case "projects": return projects.map((p) => ({ text: p.title, href: `/projects/${p.slug}` }));
      case "open": {
        const p = arg && projects.find((x) => `${x.slug} ${x.title}`.toLowerCase().includes(arg));
        if (!p) return say(arg ? `No project called "${arg}". Type projects to see them.` : "Open which one? Try open rov.");
        router.push(`/projects/${p.slug}`);
        return say(`Opening ${p.title}...`);
      }
      case "drive": document.getElementById("drive")?.scrollIntoView(); return say("Arm the thrusters, then hold W.");
      case "cv": return [{ text: "Sinatrio-Seto-Wahyudi-CV.pdf", href: profile.cv }];
      case "contact": return LINKS.map(([, href]) => ({ text: href.replace("mailto:", ""), href }));
      default: return say(`Unknown command: ${cmd}. Type help.`);
    }
  };

  return (
    <form className="terminal" onSubmit={(e) => {
      e.preventDefault();
      const c = value.trim().toLowerCase();
      setValue("");
      if (!c) return;
      past.current.push(c); at.current = past.current.length;
      if (c === "clear") return setLines([]);
      const out = run(c);
      setLines((l) => [...l, { text: `$ ${c}` }, ...out].slice(-60));
    }}>
      <div className="log" ref={log} aria-live="polite">
        {lines.map((l, i) => <p key={i}>{l.href ? <a href={l.href}>{l.text}</a> : l.text}</p>)}
      </div>
      <label>$ <input value={value} onChange={(e) => setValue(e.target.value)} aria-label="Terminal command" autoComplete="off" autoCapitalize="none" spellCheck={false}
        onKeyDown={(e) => {
          if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
          e.preventDefault();
          at.current = Math.max(0, Math.min(past.current.length, at.current + (e.key === "ArrowUp" ? -1 : 1)));
          setValue(past.current[at.current] ?? "");
        }} /></label>
    </form>
  );
}
