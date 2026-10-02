import { useState } from 'react'
import { projects } from '../data/profile.ts'

export default function Projects() {
  const [selected, setSelected] = useState(0)
  const p = projects[selected]

  return (
    <div className="split">
      <ul className="list" role="listbox" aria-label="Projects">
        {projects.map((proj, i) => (
          <li key={proj.name}>
            <button
              className={i === selected ? 'active' : ''}
              onClick={() => setSelected(i)}
              role="option"
              aria-selected={i === selected}
            >
              <span>{proj.name}</span>
              <span className="muted">{proj.year}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="doc">
        <h1>{p.name}</h1>
        <p className="muted">{p.year}</p>
        <p>{p.summary}</p>
        <ul className="tags">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="row">
          {p.url && (
            <a href={p.url} target="_blank" rel="noreferrer">
              Live site ↗
            </a>
          )}
          {p.repo && (
            <a href={p.repo} target="_blank" rel="noreferrer">
              Source ↗
            </a>
          )}
        </p>
      </div>
    </div>
  )
}
