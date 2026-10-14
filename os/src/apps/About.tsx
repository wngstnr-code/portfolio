import { Fragment, type ReactNode } from 'react'
import { achievements, eventCount, profile, projects } from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'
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
      <h1>Welcome</h1>
      <p className="subtitle">I'm {profile.name}</p>
      <p className="muted">{profile.tagline}</p>

      {profile.intro.map((p) => (
        <p key={p}>{p}</p>
      ))}
      <p>
        Thanks for stopping by! I hope you enjoy poking around this little OS as much as I enjoyed building it. If you
        want to talk, use the {open('contact', 'contact page')} or email me at {email}.
      </p>

      <div className="resume-box">
        <p>Looking for my résumé?</p>
        <ResumeButton />
      </div>

      <h2>About Me</h2>
      {profile.about.map((p, i) => (
        <Fragment key={p}>
          <p>{p}</p>
          {profile.storyPhotos.map(
            (photo, n) =>
              photo.after === i && (
                <figure key={photo.src} className={photo.height > photo.width ? 'figure tall' : 'figure'}>
                  <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} />
                  <figcaption>
                    <b>Figure {n + 1}:</b> {photo.caption}
                  </figcaption>
                </figure>
              ),
          )}
        </Fragment>
      ))}
      <ul className="stats">
        <li>{open('projects', <><b>{projects.length}</b> projects</>)}</li>
        <li>{open('experience', <><b>{eventCount}</b> hackathons</>)}</li>
        <li>{open('experience', <><b>{awards}</b> awards</>)}</li>
      </ul>

      <h2>How I Work</h2>
      {profile.howIWork.map((p) => (
        <p key={p}>{p}</p>
      ))}

      <h2>Outside of Code</h2>
      <div className={profile.hobbyPhoto ? 'hobbies with-photo' : 'hobbies'}>
        <div>
          {profile.hobbies.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        {profile.hobbyPhoto && (
          <figure className="figure">
            <img src={profile.hobbyPhoto} alt={`${profile.name} doing sports`} />
            <figcaption>
              <b>Figure {hobbyFigure}:</b> Getting unstuck.
            </figcaption>
          </figure>
        )}
      </div>

      <h2>About This Site</h2>
      {profile.site.map((p) => (
        <p key={p}>{p}</p>
      ))}

      <h2>Thanks for Reading</h2>
      <p>
        Thanks for making it all the way down here! There is more hiding in this OS than these windows. Type{' '}
        <code>help</code> in the {open('terminal', 'MS-DOS Prompt')}, take a break with {open('snake', 'Snake')} and{' '}
        {open('minesweeper', 'Minesweeper')}, or shut the computer down from the Start menu and watch what happens. If
        you find something fun, sign the {open('guestbook', 'Guestbook')}.
      </p>
      <p>
        Questions, ideas or a team that needs another builder? Reach me through the {open('contact', 'contact page')}{' '}
        or at {email}.
      </p>
    </div>
  )
}
