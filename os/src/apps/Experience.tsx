import { achievements, education, eventCount, experience, organizations, profile, projects, type Job } from '../data/profile.ts'

// Every project built for a hackathon, newest first
const hackathons = projects
  .filter((p) => p.event)
  .sort((a, b) => Date.parse(`1 ${b.date}`) - Date.parse(`1 ${a.date}`))

const totalPrize = achievements.reduce((sum, a) => sum + (a.prizeUsd ?? 0), 0)
const wins = achievements.filter((a) => a.prizeUsd).length

function renderJob(job: Job) {
  return (
    <section key={job.title + job.period} className="job">
      <h3 className="entry-title">{job.title}</h3>
      <p>{job.company}</p>
      <p className="muted">{job.period}</p>
      {job.points.length > 0 && (
        <ul>
          {job.points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default function Experience() {
  return (
    <div className="doc">
      <h1>Experience</h1>

      <h2>Education</h2>
      <section className="job">
        <h3 className="entry-title">{education.school}</h3>
        <p>{education.degree}</p>
        <p className="muted">
          {education.period} · {education.location}
        </p>
      </section>

      {experience.length > 0 && (
        <>
          <h2>Work</h2>
          {experience.map(renderJob)}
        </>
      )}

      <h2>Skills</h2>
      {profile.skills.map((s) => (
        <div key={s.group} className="skill-group">
          <h3>{s.group}</h3>
          <ul className="tags">
            {s.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}

      <h2>Organizations &amp; Committees</h2>
      {organizations.map(renderJob)}

      <h2>Achievements</h2>
      <p className="prize-total">
        💰 <b>${totalPrize.toLocaleString('en-US')}</b> in hackathon prizes from {wins} awards
      </p>
      <ul className="achievements">
        {achievements.map((a) => (
          <li key={a.event + a.title}>
            <span className="trophy" aria-hidden>
              {a.badge ?? '🏆'}
            </span>
            <div>
              <b>{a.title}</b> · {a.event}
              <div className="muted">
                {a.date} · with <i>{a.project}</i>
                {a.prize && ` · Prize: ${a.prize}`}
                {a.note && ` · ${a.note}`}
              </div>
            </div>
          </li>
        ))}
      </ul>

      <h2>Hackathon track record</h2>
      <p className="muted">{eventCount} hackathons and competitions since 2025.</p>
      <table className="track">
        <tbody>
          {hackathons.map((p) => (
            <tr key={p.name}>
              <td className="muted">{p.date}</td>
              <td>{p.event}</td>
              <td>
                <i>{p.name}</i>
                {p.awards && ' 🏆'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
