import { Fragment, type ReactNode } from 'react'
import { achievements, eventCount, profile, projects } from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'
import { t } from '../i18n.ts'
import type { AppContext, AppId } from './registry.tsx'

const awards = achievements.filter((a) => a.prizeUsd).length
// The hobby photo comes after every story photo
const hobbyFigure = profile.storyPhotos.length + 1

export default function About({ ctx }: { ctx: AppContext }) {
  // An inline link that opens another window instead of leaving the page
  const open = (id: AppId, label: ReactNode) => (
    <button type="button" className="link-btn" onClick={() => ctx.launch(id)}>
      {label}
    </button>
  )
  const email = <a href={`mailto:${profile.email}`}>{profile.email}</a>

  return (
    <div className="doc about story">
      <h1>{t('Welcome', 'Selamat Datang')}</h1>
      <p className="subtitle">{t(`I'm ${profile.name}`, `Saya ${profile.name}`)}</p>
      <p className="muted">{profile.tagline}</p>

      {profile.intro.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <p>
        {t(
          <>
            Thanks for stopping by! I hope you enjoy poking around this little OS as much as I enjoyed building it. If
            you want to talk, use the {open('contact', 'contact page')} or email me at {email}.
          </>,
          <>
            Terima kasih sudah mampir! Semoga kamu senang menjelajahi OS mungil ini seperti saya senang membuatnya. Kalau
            mau ngobrol, pakai {open('contact', 'halaman kontak')} atau kirim email ke {email}.
          </>,
        )}
      </p>

      <div className="resume-box">
        <p>{t('Looking for my résumé?', 'Mencari CV saya?')}</p>
        <ResumeButton />
      </div>

      <h2>{t('About Me', 'Tentang Saya')}</h2>
      {profile.about.map((p, i) => (
        <Fragment key={p}>
          <p>{p}</p>
          {profile.storyPhotos.map(
            (photo, n) =>
              photo.after === i && (
                <figure key={photo.src} className={photo.height > photo.width ? 'figure tall' : 'figure'}>
                  <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
                  <figcaption>
                    <b>{t('Figure', 'Gambar')} {n + 1}:</b> {photo.caption}
                  </figcaption>
                </figure>
              ),
          )}
        </Fragment>
      ))}
      <ul className="stats">
        <li>{open('projects', <><b>{projects.length}</b> {t('projects', 'proyek')}</>)}</li>
        <li>{open('experience', <><b>{eventCount}</b> {t('hackathons', 'hackathon')}</>)}</li>
        <li>{open('experience', <><b>{awards}</b> {t('awards', 'penghargaan')}</>)}</li>
      </ul>

      <h2>{t('How I Work', 'Cara Saya Bekerja')}</h2>
      {profile.howIWork.map((p) => (
        <p key={p}>{p}</p>
      ))}

      <h2>{t('Outside of Code', 'Di Luar Kode')}</h2>
      <div className={profile.hobbyPhoto ? 'hobbies with-photo' : 'hobbies'}>
        <div>
          {profile.hobbies.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {profile.hobbyPhoto && (
          <figure className="figure">
            <img src={profile.hobbyPhoto} alt={t(`${profile.name} doing sports`, `${profile.name} sedang berolahraga`)} />
            <figcaption>
              <b>{t('Figure', 'Gambar')} {hobbyFigure}:</b> {t('Getting unstuck.', 'Cara saya keluar dari kebuntuan.')}
            </figcaption>
          </figure>
        )}
      </div>

      <h2>{t('About This Site', 'Tentang Situs Ini')}</h2>
      {profile.site.map((p) => (
        <p key={p}>{p}</p>
      ))}

      <h2>{t('Thanks for Reading', 'Terima Kasih Sudah Membaca')}</h2>
      <p>
        {t(
          <>
            Thanks for making it all the way down here! There is more hiding in this OS than these windows. Type{' '}
            <code>help</code> in the {open('terminal', 'MS-DOS Prompt')}, take a break with {open('snake', 'Snake')} and{' '}
            {open('minesweeper', 'Minesweeper')}, or shut the computer down from the Start menu and watch what happens.
            If you find something fun, sign the {open('guestbook', 'Guestbook')}.
          </>,
          <>
            Terima kasih sudah membaca sampai sini! Masih banyak yang tersembunyi di OS ini selain jendela-jendela ini.
            Ketik <code>help</code> di {open('terminal', 'MS-DOS Prompt')}, istirahat sebentar dengan{' '}
            {open('snake', 'Snake')} dan {open('minesweeper', 'Minesweeper')}, atau matikan komputer dari menu Start
            dan lihat apa yang terjadi. Kalau menemukan sesuatu yang seru, tanda tangani {open('guestbook', 'Guestbook')}.
          </>,
        )}
      </p>
      <p>
        {t(
          <>
            Questions, ideas or a team that needs another builder? Reach me through the{' '}
            {open('contact', 'contact page')} or at {email}.
          </>,
          <>
            Punya pertanyaan, ide, atau tim yang butuh builder tambahan? Hubungi saya lewat{' '}
            {open('contact', 'halaman kontak')} atau di {email}.
          </>,
        )}
      </p>
    </div>
  )
}
