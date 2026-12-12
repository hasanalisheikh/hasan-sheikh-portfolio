import { experiences, workExperience } from "@/lib/data";

type EntryData = { company: string; period: string; description?: string };

function Entry({ title, item }: { title: string; item: EntryData }) {
  return (
    <div className="entry">
      <div data-reveal>
        <h3>{title}</h3>
        <p className="exp-meta">{item.company}, <span>{item.period}</span></p>
        {item.description && <p className="description">{item.description}</p>}
      </div>
    </div>
  );
}

export function Experience() {
  return (
    <div className="content">
      <h2 className="label" data-reveal>Experience</h2>
      <div className="credit-roll">
        <a href="#contact" className="credit-skip" aria-label="Skip to Contact">
          <svg aria-hidden="true" viewBox="0 0 24 40" fill="currentColor" shapeRendering="crispEdges">
            <path opacity=".25" d="M10 0h4v3h-4z" />
            <path opacity=".55" d="M10 6h4v5h-4z" />
            <path d="M10 14h4v18h3v-4h4v-4h3v6h-4v4h-4v4h-2v2h-4v-2H8v-4H4v-4H0v-6h3v4h4v4h3z" />
          </svg>
        </a>
        <div className="spread">
          <div className="exp-list highlights" role="group" aria-label="Awards and education">
            {experiences.map(exp => <Entry key={exp.title} title={exp.title} item={exp} />)}
          </div>
          <section className="exp-list" aria-label="Work history">
            {workExperience.map(job => <Entry key={job.company} title={job.role} item={job} />)}
          </section>
        </div>
      </div>
    </div>
  );
}
