import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import SignalFlow from "@/src/components/SignalFlow";
import { projects } from "@/src/data/portfolio";

type Props = { params: Promise<{ slug: string }> };
export const generateStaticParams = () => projects.map((p) => ({ slug: p.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  return { title: p?.title, description: p?.summary };
}

export default async function Project({ params }: Props) {
  const { slug } = await params;
  const p = projects.find((x) => x.slug === slug);
  if (!p) notFound();
  return (
    <article className="case">
      <Link href="/#projects">Back to projects</Link>
      <h1>{p.title}</h1>
      <p className="tagline">{p.summary}</p>
      {p.image && (
        <a href={p.image.src}><Image src={p.image.src} alt={p.image.alt} width={p.image.w} height={p.image.h} priority /></a>
      )}
      {p.note && <p className="meta">{p.note}</p>}
      <h2>My part</h2><p>{p.role}</p>
      <h2>How it works</h2><ul>{p.points.map((x) => <li key={x}>{x}</li>)}</ul>
      {p.flow && (<><h2>From stick to thruster</h2><SignalFlow steps={p.flow} /></>)}
      <h2>Stack</h2><p>{p.stack.join(", ")}</p>
      {p.log && (<><h2>Debugging log</h2>{p.log.map((b) => (
        <details key={b.title} className="bug">
          <summary>{b.title}</summary>
          <p><b>Symptom:</b> {b.symptom}</p><p><b>Cause:</b> {b.cause}</p><p><b>Fix:</b> {b.fix}</p><p><b>Lesson:</b> {b.lesson}</p>
        </details>))}</>)}
      {p.tree && (<><h2>Repository structure</h2><pre className="tree" tabIndex={0}>{p.tree}</pre></>)}
      {(p.repo || p.demo) && (
        <p className="actions">
          {p.repo && <a className="primary" href={p.repo} target="_blank" rel="noreferrer">View on GitHub</a>}
          {p.demo && <a className="primary" href={p.demo} target="_blank" rel="noreferrer">Open live demo</a>}
        </p>
      )}
    </article>
  );
}
