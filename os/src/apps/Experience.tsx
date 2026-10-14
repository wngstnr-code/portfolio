import type { ReactNode } from 'react'
import {
  achievements,
  education,
  eventCount,
  experience,
  organizations,
  profile,
  projects,
  type Achievement,
  type Job,
  type Project,
} from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'
import { requestProject } from '../projectLink.ts'
import { skillUsage } from '../data/skillUsage.ts'
import type { AppContext } from './registry.tsx'

const when = (date: string) => Date.parse(`1 ${date}`)

// One stop per event a project was entered in, oldest first.
// A project can be entered in several events, written as "Event A · Event B".
type Stop = { date: string; event: string; project: Project; award?: Achievement }
const stops: Stop[] = projects
  .filter((p) => p.event)
  .flatMap((p) =>
    p.event!.split(' · ').map((event) => {
      const award = achievements.find(
        (a) => a.project === p.name && (a.event.startsWith(event) || event.startsWith(a.event)),
      )
      return { date: award?.date ?? p.date, event, project: p, award }
    }),
  )
  // profile.ts lists newer projects first, so within the same month the later entry is the older one
  .sort((a, b) => when(a.date) - when(b.date) || projects.indexOf(b.project) - projects.indexOf(a.project))

const totalPrize = achievements.reduce((sum, a) => sum + (a.prizeUsd ?? 0), 0)
const wins = achievements.filter((a) => a.prizeUsd).length

function Entry({ name, period, role, place, about, points }: {
  name: string
  period: string
  role: string
  place?: string
  about?: string
  points?: string[]
}) {
  return (
    <section className="entry">
      <div className="entry-row">
        <h3>{name}</h3>
        <b>{period}</b>
      </div>
      <div className="entry-row">
        <span className="entry-role">{role}</span>
        {place && <span className="muted">{place}</span>}
      </div>
      {about && <p>{about}</p>}
      {points && points.length > 0 && (
        <ul>
          {points.map((pt) => (
            <li key={pt}>{pt}</li>
          ))}
        </ul>
      )}
    </section>
  )
}

const jobEntry = (job: Job) => (
  <Entry key={job.company + job.period} name={job.company} period={job.period} role={job.title} about={job.about} points={job.points} />
)

export default function Experience({ ctx }: { ctx: AppContext }) {
  const link = (label: ReactNode, onClick: () => void) => (
    <button type="button" className="link-btn" onClick={onClick}>
      {label}
    </button>
  )
  const openProject = (p: Project) =>
    link(p.name, () => {
      requestProject(p.name)
      ctx.launch('projects')
    })

  return (
    <div className="doc story">
      <h1>Experience</h1>
      <p className="subtitle">&amp; the road so far</p>
      <p>
        I have not had a job or an internship yet. So far my experience comes from three places: my degree at UGM, the
        committees I joined on campus, and a lot of hackathons. The hackathons are where I learned the most, so they
        get the biggest part of this page.
      </p>
      <p>
        If you have an internship or a team that needs another builder, I would love to hear about it through the{' '}
        {link('contact page', () => ctx.launch('contact'))}.
      </p>

      <div className="resume-box">
        <p>Want all of this on one page?</p>
        <ResumeButton />
      </div>

      <h2>Education</h2>
      <Entry
        name={education.school}
        period={education.period}
        role={education.degree}
        place={education.location}
        about={education.about}
      />

      {experience.length > 0 && (
        <>
          <h2>Work</h2>
          {experience.map(jobEntry)}
        </>
      )}

      <h2>Hackathon journey</h2>
      <p>
        Every hackathon and competition I have entered, from the first one to the latest. Click a project to open its
        full story.
      </p>
      <ul className="stats">
        <li className="stat">
          <b>${totalPrize.toLocaleString('en-US')}</b> in prizes
        </li>
        <li className="stat">
          <b>{wins}</b> awards
        </li>
        <li className="stat">
          <b>{eventCount}</b> events
        </li>
      </ul>
      <ol className="timeline">
        {stops.map((s) => (
          <li key={s.event + s.project.name} className={s.award?.prizeUsd ? 'won' : undefined}>
            <span className="timeline-date">{s.date}</span>
            <div>
              <b>{s.event}</b>
              <div>
                with {openProject(s.project)} <span className="muted">· {s.project.role}</span>
              </div>
              {s.award && (
                <div className="timeline-award">
                  {s.award.badge ?? '🏆'} {s.award.title}
                  {s.award.prize && ` · ${s.award.prize}`}
                  {s.award.note && ` · ${s.award.note}`}
                </div>
              )}
            </div>
          </li>
        ))}
      </ol>

      <h2>Organizations &amp; committees</h2>
      {organizations.map(jobEntry)}

      <h2>Skills</h2>
      <p>
        Each skill links to the projects that use it, checked against the code in every repo. Click a logo to open that
        project.
      </p>
      {profile.skills.map((g) => (
        <section key={g.group} className="skill-group">
          <h3>{g.group}</h3>
          {[...g.items]
            .sort((a, b) => (skillUsage[b]?.length ?? 0) - (skillUsage[a]?.length ?? 0))
            .map((skill) => {
              const used = (skillUsage[skill] ?? []).map((n) => projects.find((p) => p.name === n)!)
              return (
                <div key={skill} className="skill-row">
                  <span className="skill-name">{skill}</span>
                  <span className="muted skill-count">
                    {used.length > 0 ? `${used.length} ${used.length === 1 ? 'project' : 'projects'}` : 'outside these projects'}
                  </span>
                  <span className="skill-projects">
                    {used.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        className="logo-btn"
                        title={p.name}
                        onClick={() => {
                          requestProject(p.name)
                          ctx.launch('projects')
                        }}
                      >
                        <img src={p.logo} alt={p.name} width={18} height={18} />
                      </button>
                    ))}
                  </span>
                </div>
              )
            })}
        </section>
      ))}
    </div>
  )
}
