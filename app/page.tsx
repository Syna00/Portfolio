import Link from "next/link";
import AsciiArt from "@/src/components/AsciiArt";
import Portrait from "@/src/components/Portrait";
import Simulator from "@/src/components/Simulator";
import AuvScan from "@/src/components/AuvScan";
import Terminal from "@/src/components/Terminal";
import { education, experience, honors, profile, projects, skills } from "@/src/data/portfolio";

export default function Home() {
  return (
    <>
      <header className="hero">
        <div>
          <h1>{profile.name}</h1>
          <p className="tagline">{profile.tagline}</p>
          <p>{profile.role}. {profile.focus}.</p>
          <p className="actions">
            <a className="primary" href="#drive">Drive the thrusters</a>
            <a href={profile.cv} download>Download CV</a>
          </p>
        </div>
        <Portrait alt={`Portrait of ${profile.name}`} />
      </header>

      <AuvScan />

      <section id="drive">
        <h2>Drive the thrusters</h2>
        <p>A browser version of the four-thruster layout from our ROV.</p>
        <Simulator />
      </section>

      <section id="projects" className="deck">
        <h2>Projects</h2>
        <div className="projects">
          {projects.map((p) => (
            <Link href={`/projects/${p.slug}`} key={p.slug} className="card">
              <AsciiArt slug={p.slug} src={p.image?.src} />
              <h3>{p.title}</h3>
              <p>{p.summary}</p>
              <ul>{p.bullets.map((t) => <li key={t}>{t}</li>)}</ul>
            </Link>
          ))}
        </div>
      </section>

      <section id="experience">
        <h2>Experience</h2>
        <ol className="timeline">
          {experience.map((x) => (
            <li key={x.title}><h3>{x.title}</h3><p className="meta">{x.org}, {x.period}</p><p>{x.text}</p></li>
          ))}
        </ol>
      </section>

      <section className="cols">
        <div><h2>About</h2><p>{profile.about}</p>
          <h2>Education</h2>
          {education.map((e) => <p key={e.school}><b>{e.school}</b><br />{e.detail}, {e.period}</p>)}
        </div>
        <div><h2>Skills</h2>
          {Object.entries(skills).map(([k, v]) => <p key={k}><b>{k}</b><br />{v.join(", ")}</p>)}
          <h2>Recognition</h2>
          <ul>{honors.map((h) => <li key={h}>{h}</li>)}</ul>
        </div>
      </section>

      <section id="contact">
        <h2>Contact</h2>
        <div className="reach">
          <ul>
            <li><span>Email</span><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            <li><span>GitHub</span><a href={profile.github}>Syna00</a></li>
            <li><span>LinkedIn</span><a href={profile.linkedin}>sinatrioseto</a></li>
            <li><span>Instagram</span><a href={profile.instagram}>@siinatrio</a></li>
            <li><span>Spotify</span><a href={profile.spotify}>Listening profile</a></li>
            <li><span>Based in</span>{profile.location}</li>
          </ul>
          <Terminal />
        </div>
      </section>
    </>
  );
}
