import { profile } from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'

export default function About() {
  return (
    <div className="doc">
      <div className="about-head">
        <img className="portrait" src={profile.photo} alt={`Portrait of ${profile.name}`} width={160} height={198} />
        <div>
          <h1>{profile.name}</h1>
          <p className="muted">
            {profile.role} · {profile.location}
          </p>
          <p className="lead">{profile.tagline}</p>
          <ResumeButton />
        </div>
      </div>
      {profile.about.map((p) => (
        <p key={p}>{p}</p>
      ))}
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
    </div>
  )
}
