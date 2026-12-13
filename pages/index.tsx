import { useEffect } from "react";
import type { PageConfig } from "next";
import Image from "next/image";
import { MobileMenu } from "@/components/mobile-menu";
import { logoAlpha } from "@/lib/logo";
import { Experience } from "@/components/experience";
import { SectionFlow } from "@/components/section-flow";
import Head from "next/head";
import { PixelWord } from "@/components/pixel-word";
import {
  personalInfo,
  projects,
  socialLinks,
  type Project,
} from "@/lib/data";

const [firstName, lastName] = personalInfo.name.toUpperCase().split(" ");
// Static HTML with a small, independent animation runtime. No client router.
export const config: PageConfig = { unstable_runtimeJS: false };

/** Keep the original image and its colours. Mask only the backdrop. */
function LogoFilters() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="logo-filters">
      <defs>
        {projects.map(project => project.imageBg && (
          <filter key={project.id} id={`mark-${project.id}`} colorInterpolationFilters="sRGB">
            <feColorMatrix
              type="matrix"
              values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${logoAlpha(project.imageBg).join(" ")}`}
              result="coverage"
            />
            <feComposite in="SourceGraphic" in2="coverage" operator="in" />
          </filter>
        ))}
      </defs>
    </svg>
  );
}

function ProjectCard({ project }: { project: Project }) {
  const separator = project.title.search(/ [—-] /);
  const title = separator < 0 ? project.title : project.title.slice(0, separator);
  const detail = separator < 0 ? "" : project.title.slice(separator);
  const href = project.demo || project.github || project.linkedin || "#projects";
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="project-card"
      data-reveal
    >
      <div className="project-card-body">
        <div className="project-copy">
          <h3 className="project-card-title">
            <span>{title}{detail && <small>{detail}</small>}</span>
            <svg viewBox="0 0 12 12" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
              <path d="M2 0h10v10h-2V4H8v2H6v2H4v2H2v2H0v-2h2V8h2V6h2V4h2V2H2z" />
            </svg>
          </h3>
          <p className="project-card-desc">{project.summary}</p>
        </div>
      </div>
      <div className="project-art">
        <div className="project-card-media">
          {project.image && (
            <Image
              src={project.image}
              alt={`${project.title} ${project.imageContain ? "logo" : "screenshot"}`}
              className="project-card-img"
              width={400}
              height={400}
              loading="lazy"
              fetchPriority="low"
              sizes="(max-width: 799px) 47vw, min(19vw, 307px)"
              style={{
                objectFit: project.imageContain ? "contain" : "cover",
                scale: project.imageScale,
                filter: project.imageBg ? `url(#mark-${project.id})` : undefined,
              }}
            />
          )}
        </div>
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
  // Next hides the document until hydration in dev. Wait for layout before
  // measuring it there. The static build starts directly from the HTML.
  useEffect(() => {
    if (process.env.NODE_ENV === "development") void import("@/lib/playback");
  }, []);

  return (
    <>
      <Head>
        <title>{personalInfo.name}</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={personalInfo.description} />
        <meta name="author" content={personalInfo.name} />
        <meta name="keywords" content="portfolio,web developer,software developer,software engineer" />
        <meta property="og:title" content={personalInfo.name} />
        <meta property="og:description" content={personalInfo.description} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={personalInfo.name} />
        <meta name="twitter:description" content={personalInfo.description} />
        <link rel="icon" href="/favicon.ico" sizes="48x48" type="image/x-icon" />
        <link rel="icon" href="/icon" type="image/png" sizes="1024x1024" />
        <link rel="apple-touch-icon" href="/apple-icon" type="image/png" sizes="1024x1024" />
      </Head>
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
        <a href="#about" className="down" aria-label="About">
          <svg viewBox="0 0 18 16" fill="currentColor" shapeRendering="crispEdges" aria-hidden="true">
            <path d="M0 0h3v2h2v2h2v2h4V4h2V2h2V0h3v3h-2v2h-2v2h-2v2H6V7H4V5H2V3H0z"/>
            <path d="M0 7h3v2h2v2h2v2h4v-2h2V9h2V7h3v3h-2v2h-2v2h-2v2H6v-2H4v-2H2v-2H0z"/>
          </svg>
        </a>
      </header>

      <main>
        <section id="about" className="spread about">
          <div className="portrait-frame" data-enter="0">
            <div className="about-portrait-wrap">
              <Image
                src={personalInfo.aboutPhoto}
                alt={`${personalInfo.name} speaking on stage at a microphone`}
                className="about-portrait"
                style={{ objectPosition: personalInfo.aboutPhotoPosition }}
                width={680}
                height={360}
                sizes="(max-width: 799px) 90vw, 44vw"
                loading="lazy"
                fetchPriority="low"
              />
            </div>
          </div>
          <div className="intro">
            <h2 className="label" data-enter="0">About</h2>
            <p className="about-copy" data-enter=".035">{personalInfo.bio}</p>
          </div>
        </section>

        <section id="projects">
          <div className="strip-cell" aria-hidden="true" data-chapter="PROJECTS">
            <div className="strip-text"><span>PROJECTS</span> PROJECTS <span>PROJECTS</span></div>
          </div>
          <LogoFilters />
          <div className="content">
            <h2 className="label" data-reveal>Projects</h2>
            <SectionFlow href="#experience" label="Skip to Experience">
              <div className="cards">
                {projects.map((project, index) => (
                  <div key={project.id} className={index % 2 ? "slot right" : "slot"}>
                    <ProjectCard project={project} />
                  </div>
                ))}
              </div>
            </SectionFlow>
          </div>
        </section>

        <section id="experience">
          <div className="strip-cell" aria-hidden="true" data-chapter="EXPERIENCE">
            <div className="strip-text">EXPERIENCE <span>EXPERIENCE</span></div>
          </div>
          <Experience />
        </section>

        <div className="contact-banner">
          <p id="from-deep-fryers-to-deep-learning" className="banner-line">
            <span data-enter="0">FROM DEEP FRYERS</span>{" "}
            <span data-enter=".055">TO DEEP LEARNING</span>
          </p>
        </div>
        <section id="contact">
          <h2 className="label" data-enter="0">Contact</h2>
          <div className="contact-lines">
            <a href={personalInfo.resume} download="Hasan_Sheikh_Resume.pdf" className="contact-link contact-cv-link" data-enter=".015">
              <span className="arrow-glyph">↗</span> Download CV
            </a>
            <a href={socialLinks.email} className="contact-link" data-enter=".04">
              <span className="arrow-glyph">↗</span> {personalInfo.email}
            </a>
            <p data-enter="0">Let&apos;s work together.</p>
          </div>
          <div className="social-pills">
            <a href={socialLinks.x} target="_blank" rel="noopener noreferrer" className="pill-btn" data-enter=".055">
              <svg className="pill-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />
              </svg>
              Twitter
            </a>
            <a href={socialLinks.linkedin} target="_blank" rel="noopener noreferrer" className="pill-btn" data-enter=".075">
              <svg className="pill-logo" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.889 1.637-1.832 3.37-1.832 3.601 0 4.267 2.37 4.267 4.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
              </svg>
              LinkedIn
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <NavBar className="nav-bar" label="Footer" />
      </footer>
    </>
  );
}
