import Image from "next/image";
import { MobileMenu } from "@/components/mobile-menu";
import { PageEffects } from "@/components/page-effects";
import { PixelWord } from "@/components/pixel-word";
import {
  experiences,
  personalInfo,
  projects,
  socialLinks,
  workExperience,
  type Project,
} from "@/lib/data";

const [firstName, lastName] = personalInfo.name.toUpperCase().split(" ");
// Projects in rows of two, so both cards in a row share one height.
const projectRows: Project[][] = [];
for (let i = 0; i < projects.length; i += 2) projectRows.push(projects.slice(i, i + 2));

function ProjectCard({ project, pale }: { project: Project; pale: boolean }) {
  const href = project.demo || project.github || project.linkedin || "#projects";
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`project-card${pale ? " project-card--pale" : ""} js-project-card`}
    >
      <div className="project-card-body">
        <h3 className="project-card-title"><span className="title-bold">{project.title}</span></h3>
        <p className="project-card-desc">{project.summary}</p>
      </div>
      <div className="project-card-media">
        {project.image && (
          <Image
            src={project.image}
            alt={`${project.title} ${project.imageContain ? "logo" : "screenshot"}`}
            className="project-card-img"
            width={400}
            height={240}
            sizes="(max-width: 750px) 46vw, 23vw"
            style={
              project.imageContain
                ? { objectFit: "contain", background: project.imageBg }
                : undefined
            }
          />
        )}
      </div>
    </a>
  );
}

function NavBar({ className, label }: { className: string; label: string }) {
  return (
    <nav className={className} aria-label={label}>
      <div className="nav-group">
        <a href="#top" className="nav-link" aria-label="Home">λ</a>
        <a href="#about" className="nav-link">About</a>
        <a href="#projects" className="nav-link">Projects</a>
        <a href="#contact" className="nav-link">Contact</a>
      </div>
      <div className="nav-group">
        <a href={personalInfo.resume} target="_blank" rel="noopener noreferrer" className="nav-link">Resume</a>
        <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="nav-link">↗ LinkedIn</a>
        <a href={socialLinks.github} target="_blank" rel="noopener noreferrer" className="nav-link">↗ GitHub</a>
      </div>
    </nav>
  );
}

export default function Home() {
  return (
    <>
      {/* HERO */}
      <header id="top" className="hero">
        <NavBar className="nav-bar hero-nav" label="Primary" />
        <MobileMenu />

        <div className="hero-lettering-wrap">
          <svg
            id="hero-lettering"
            className="hero-svg"
            viewBox="0 0 511 140"
            fill="#ffffff"
            role="img"
            aria-label={personalInfo.name.toUpperCase()}
          >
            <PixelWord id="hero-first" word={firstName} y={0} />
            <PixelWord id="hero-second" word={lastName} y={98} />
          </svg>
        </div>
      </header>

      {/* MAIN TWO-COLUMN GRID */}
      <main className="page-grid">
        {/* ABOUT CELL */}
        <section id="about" className="cell cell-left">
          <h2 className="cell-label title-bold">About</h2>
          <div className="about-portrait-wrap">
            <Image
              src={personalInfo.aboutPhoto}
              alt={`${personalInfo.name} speaking on stage at a microphone`}
              className="about-portrait"
              style={{ objectPosition: personalInfo.aboutPhotoPosition }}
              width={680}
              height={360}
              sizes="(max-width: 750px) 100vw, 50vw"
              priority
            />
          </div>
          <p className="about-copy">{personalInfo.bio}</p>
        </section>

        <div className="cell cell-empty" aria-hidden="true" />

        {/* PROJECTS STRIP */}
        <div className="cell-span strip-cell strip-projects" aria-hidden="true">
          <div className="strip-text js-scroll-strip" data-max-shift="240">PROJECTS PROJECTS PROJECTS</div>
        </div>

        {/* PROJECTS: rows of two cells; each grid row shares one height */}
        {projectRows.flatMap((row, r) => {
          const first = r === 0;
          const last = r === projectRows.length - 1;
          return [0, 1].map((c) => {
            const project = row[c];
            const cls = [
              "cell",
              "project-row-cell",
              c === 0 ? "cell-left" : "project-row-cell--right",
              first ? "project-row-cell--first" : "",
              last ? "project-row-cell--last" : "",
            ]
              .filter(Boolean)
              .join(" ");
            return (
              <div
                key={`${r}-${c}`}
                id={first && c === 0 ? "projects" : undefined}
                className={cls}
                aria-hidden={project ? undefined : true}
              >
                {first &&
                  (c === 0 ? (
                    <h2 className="cell-label title-bold">Projects</h2>
                  ) : (
                    <p className="cell-label cell-label--spacer" aria-hidden="true">Projects</p>
                  ))}
                {project && <ProjectCard project={project} pale={(r + c) % 2 === 1} />}
              </div>
            );
          });
        })}

        {/* EXPERIENCE STRIP */}
        <div id="experience" className="cell-span strip-cell strip-experience" aria-hidden="true">
          <div className="strip-text js-scroll-strip" data-max-shift="200">EXPERIENCE EXPERIENCE</div>
        </div>

        {/* EXPERIENCE CELL */}
        <section className="cell cell-left" aria-labelledby="experience-label">
          <h2 id="experience-label" className="cell-label title-bold">Experience</h2>
          <div className="contact-lines exp-list">
            {experiences.map((exp) => (
              <div key={`${exp.title}-${exp.company}`}>
                <h3 className="project-card-title"><span className="title-bold">{exp.title}</span></h3>
                <p className="exp-meta">{exp.company}, {exp.period}</p>
                {exp.description && <p className="project-card-desc">{exp.description}</p>}
              </div>
            ))}
          </div>
        </section>

        {/* WORK HISTORY: right-hand Experience column */}
        <section className="cell" aria-label="Work history">
          <p className="cell-label cell-label--spacer" aria-hidden="true">Experience</p>
          <div className="contact-lines exp-list">
            {workExperience.map((job) => (
              <div key={`${job.role}-${job.company}-${job.period}`}>
                <h3 className="project-card-title"><span className="title-bold">{job.role}</span></h3>
                <p className="exp-meta">{job.company}, {job.period}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT BANNER */}
        <div className="cell-span contact-banner">
          <p className="banner-line">
            FROM DEEP FRYERS TO DEEP LEARNIN<span className="banner-drop-e">G</span>
          </p>
        </div>

        <div className="cell cell-left cell-empty" aria-hidden="true" />

        {/* CONTACT CELL (right column) */}
        <section id="contact" className="cell">
          <h2 className="cell-label title-bold">Contact</h2>
          <div className="contact-lines">
            <a href={personalInfo.resume} download="Hasan_Sheikh_Resume.pdf" className="contact-link contact-cv-link">
              <span className="arrow-glyph">↗</span> Download CV
            </a>
            <a href={socialLinks.email} className="contact-link">
              <span className="arrow-glyph">↗</span> {personalInfo.email}
            </a>
            <p>Let&apos;s work together.</p>
          </div>
          <div className="social-pills">
            <a href={socialLinks.x} target="_blank" rel="noopener noreferrer" className="pill-btn">
              <svg className="pill-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
              </svg>
              Twitter
            </a>
            <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="pill-btn">
              <svg className="pill-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.889 1.637-1.832 3.37-1.832 3.601 0 4.267 2.37 4.267 4.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              LinkedIn
            </a>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="footer-nav-wrap">
          <NavBar className="nav-bar" label="Footer" />
        </div>
      </footer>

      <PageEffects />
    </>
  );
}
