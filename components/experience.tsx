import { SectionFlow } from "@/components/section-flow";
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
      <SectionFlow
        href="#from-deep-fryers-to-deep-learning"
        label="Skip to “From Deep Fryers to Deep Learning”"
      >
        <div className="spread">
          <div className="exp-list highlights" role="group" aria-label="Awards and education">
            {experiences.map(exp => <Entry key={exp.title} title={exp.title} item={exp} />)}
          </div>
          <section className="exp-list" aria-label="Work history">
            {workExperience.map(job => <Entry key={job.company} title={job.role} item={job} />)}
          </section>
        </div>
      </SectionFlow>
    </div>
  );
}
