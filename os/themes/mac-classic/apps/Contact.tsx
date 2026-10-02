import { useState } from 'react'
import { profile } from '../data/profile.ts'
import ResumeButton from '../components/ResumeButton.tsx'

export default function Contact() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      window.location.href = `mailto:${profile.email}`
    }
  }

  return (
    <div className="doc">
      <h1>Say hello</h1>
      <p>The fastest way to reach me is email.</p>
      <p className="row">
        <a className="btn" href={`mailto:${profile.email}`}>
          {profile.email}
        </a>
        <button className="btn" onClick={copy}>
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </p>
      <h2>Elsewhere</h2>
      <ul>
        {profile.links.map((l) => (
          <li key={l.url}>
            <a href={l.url} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          </li>
        ))}
      </ul>
      <h2>Résumé</h2>
      <ResumeButton />
    </div>
  )
}
