import type { ReactNode } from 'react'
import { education, eventCount, experience, organizations, profile, projects, type Job, type Project } from '../data/profile.ts'
import { stops, totalPrize, wins } from '../data/timeline.ts'
import ResumeButton from '../components/ResumeButton.tsx'
import { requestProject } from '../projectLink.ts'
import { skillUsage } from '../data/skillUsage.ts'
import { localDate, locale, t } from '../i18n.ts'
import type { AppContext } from './registry.tsx'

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
        <b>{localDate(period)}</b>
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
      <h1>{t('Experience', 'Pengalaman')}</h1>
      <p className="subtitle">{t('& the road so far', '& perjalanan sejauh ini')}</p>
      <p>
        {t(
          'I have not had a job or an internship yet. So far my experience comes from three places: my degree at UGM, the committees I joined on campus, and a lot of hackathons. The hackathons are where I learned the most, so they get the biggest part of this page.',
          'Saya belum pernah punya pekerjaan atau magang. Sejauh ini pengalaman saya datang dari tiga tempat: kuliah di UGM, kepanitiaan yang saya ikuti di kampus, dan banyak hackathon. Hackathon adalah tempat saya belajar paling banyak, jadi bagian terbesar halaman ini untuk mereka.',
        )}
      </p>
      <p>
        {t(
          <>
            If you have an internship or a team that needs another builder, I would love to hear about it through the{' '}
            {link('contact page', () => ctx.launch('contact'))}.
          </>,
          <>
            Kalau kamu punya lowongan magang atau tim yang butuh builder tambahan, saya senang sekali mendengarnya lewat{' '}
            {link('halaman kontak', () => ctx.launch('contact'))}.
          </>,
        )}
      </p>

      <div className="resume-box">
        <p>{t('Want all of this on one page?', 'Mau semua ini dalam satu halaman?')}</p>
        <ResumeButton />
      </div>

      <h2>{t('Education', 'Pendidikan')}</h2>
      <Entry
        name={education.school}
        period={education.period}
        role={education.degree}
        place={education.location}
        about={education.about}
      />

      {experience.length > 0 && (
        <>
          <h2>{t('Work', 'Pekerjaan')}</h2>
          {experience.map(jobEntry)}
        </>
      )}

      <h2>{t('Hackathon journey', 'Perjalanan hackathon')}</h2>
      <p>
        {t(
          'Every hackathon and competition I have entered, from the first one to the latest. Click a project to open its full story.',
          'Setiap hackathon dan kompetisi yang pernah saya ikuti, dari yang pertama sampai yang terbaru. Klik sebuah proyek untuk membuka cerita lengkapnya.',
        )}
      </p>
      <ul className="stats">
        <li className="stat">
          <b>${totalPrize.toLocaleString(locale)}</b> {t('in prizes', 'total hadiah')}
        </li>
        <li className="stat">
          <b>{wins}</b> {t('awards', 'penghargaan')}
        </li>
        <li className="stat">
          <b>{eventCount}</b> {t('events', 'acara')}
        </li>
      </ul>
      <ol className="timeline">
        {stops.map((s) => (
          <li key={s.event + s.project.name} className={s.award?.prizeUsd ? 'won' : undefined}>
            <span className="timeline-date">{localDate(s.date)}</span>
            <div>
              <b>{s.event}</b>
              <div>
                {t('with', 'bersama')} {openProject(s.project)} <span className="muted">· {s.project.role}</span>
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

      <h2>{t('Organizations & committees', 'Organisasi & kepanitiaan')}</h2>
      {organizations.map(jobEntry)}

      <h2>{t('Skills', 'Keahlian')}</h2>
      <p>
        {t(
          'Each skill links to the projects that use it, checked against the code in every repo. Click a logo to open that project.',
          'Setiap keahlian ditautkan ke proyek yang memakainya, dicek langsung dari kode di tiap repo. Klik sebuah logo untuk membuka proyek tersebut.',
        )}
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
                    {used.length > 0 ? t(`${used.length} ${used.length === 1 ? 'project' : 'projects'}`, `${used.length} proyek`)
                      : t('outside these projects', 'di luar proyek-proyek ini')}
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
