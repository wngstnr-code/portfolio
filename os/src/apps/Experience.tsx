import { experience } from '../data/profile.ts'

export default function Experience() {
  return (
    <div className="doc">
      <h1>Experience</h1>
      {experience.map((job) => (
        <section key={job.company + job.period} className="job">
          <h2>
            {job.title} <span className="muted">@ {job.company}</span>
          </h2>
          <p className="muted">{job.period}</p>
          <ul>
            {job.points.map((pt) => (
              <li key={pt}>{pt}</li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
