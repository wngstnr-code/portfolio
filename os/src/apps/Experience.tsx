import { useState, type ReactNode } from 'react'
import { education, eventCount, experience, organizations, profile, projects, type Job, type Project } from '../data/profile.ts'
import { stops, totalPrize, wins, type Stop } from '../data/timeline.ts'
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

// Chains across all projects, the most used first
const chains = [...new Set(projects.flatMap((p) => p.chains ?? []))]
  .map((chain) => ({ chain, used: projects.filter((p) => p.chains?.includes(chain)) }))
  .sort((a, b) => b.used.length - a.used.length)

const won = (s: Stop) => Boolean(s.award?.prizeUsd)

// Consecutive stops in the same month, under one heading
const byMonth = (list: Stop[]) =>
  list.reduce<{ month: string; items: Stop[] }[]>((groups, s) => {
    const last = groups[groups.length - 1]
    if (last?.month === s.date) last.items.push(s)
    else groups.push({ month: s.date, items: [s] })
    return groups
  }, [])

const jobEntry = (job: Job) => (
  <Entry key={job.company + job.period} name={job.company} period={job.period} role={job.title} about={job.about} points={job.points} />
)

export default function Experience({ ctx }: { ctx: AppContext }) {
  const [winsOnly, setWinsOnly] = useState(false)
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
          'My experience so far comes from three places: 15 hackathons in eight months, two projects I built entirely on my own, and the committees I joined at UGM. The hackathons are where I learned the most, so they get the biggest part of this page.',
          'Pengalaman saya sejauh ini datang dari tiga tempat: 15 hackathon dalam delapan bulan, dua proyek yang saya bangun sepenuhnya sendiri, dan kepanitiaan yang saya ikuti di UGM. Hackathon adalah tempat saya belajar paling banyak, jadi bagian terbesar halaman ini untuk mereka.',
        )}
      </p>
      <p>
        {t(
          <>
            I'm looking for an internship, a remote role or freelance work. If you have one, or a team that needs another
            builder, I would love to hear about it through the {link('contact page', () => ctx.launch('contact'))}.
          </>,
          <>
            Saya sedang mencari internship, kerja remote, atau proyek freelance. Kalau kamu punya salah satunya, atau tim
            yang butuh builder tambahan, saya senang sekali mendengarnya lewat{' '}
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
      <div className="timeline-filter" role="group" aria-label={t('Filter the timeline', 'Saring timeline')}>
        <button type="button" className={winsOnly ? 'btn' : 'btn pressed'} aria-pressed={!winsOnly} onClick={() => setWinsOnly(false)}>
          {t('All', 'Semua')} ({stops.length})
        </button>
        <button type="button" className={winsOnly ? 'btn pressed' : 'btn'} aria-pressed={winsOnly} onClick={() => setWinsOnly(true)}>
          🏆 {t('Wins', 'Yang menang')} ({stops.filter(won).length})
        </button>
      </div>
      <ol className="timeline">
        {byMonth(winsOnly ? stops.filter(won) : stops).map((g) => (
          <li key={g.month} className="timeline-month">
            <h3>{localDate(g.month)}</h3>
            <ol>
              {g.items.map((s) => (
                <li key={s.event + s.project.name} className={won(s) ? 'won' : undefined}>
                  <b>{s.event}</b>
                  <div>
                    {t('with', 'bersama')} {openProject(s.project)} <span className="muted">· {s.project.role}</span>
                  </div>
                  <div className="timeline-what">{s.project.tagline}</div>
                  {s.award && (
                    <div className="timeline-award">
                      {s.award.badge ?? '🏆'} {s.award.title}
                      {s.award.prize && ` · ${s.award.prize}`}
                      {s.award.note && ` · ${s.award.note}`}
                    </div>
                  )}
                </li>
              ))}
            </ol>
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
      <section className="skill-group">
        <h3>{t('Chains', 'Chain')}</h3>
        <p className="muted">
          {t(
            `Every chain I have deployed to, on mainnet or testnet: ${chains.length} so far.`,
            `Setiap chain yang pernah saya deploy, di mainnet atau testnet: ${chains.length} sejauh ini.`,
          )}
        </p>
        {chains.map(({ chain, used }) => (
          <div key={chain} className="skill-row">
            <span className="skill-name">{chain}</span>
            <span className="muted skill-count">
              {t(`${used.length} ${used.length === 1 ? 'project' : 'projects'}`, `${used.length} proyek`)}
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
        ))}
      </section>
    </div>
  )
}
