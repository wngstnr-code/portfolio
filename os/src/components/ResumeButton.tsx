import { profile } from '../data/profile.ts'

export default function ResumeButton() {
  if (!profile.resumeUrl) {
    return (
      <button className="btn" disabled title="Coming soon">
        Résumé (coming soon)
      </button>
    )
  }
  return (
    <a className="btn" href={profile.resumeUrl} target="_blank" rel="noreferrer">
      Download Résumé
    </a>
  )
}
