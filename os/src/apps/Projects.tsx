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
              <span className="list-name">
                <img src={proj.logo} alt="" width={20} height={20} />
                {proj.name}
                {proj.awards && <span aria-label="Award winner"> 🏆</span>}
              </span>
              <span className="muted">{proj.date}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="doc">
        <div className="project-head">
          <img src={p.logo} alt={`${p.name} logo`} width={56} height={56} />
          <h1>{p.name}</h1>
        </div>
        <p className="muted">
          {p.date}
          {p.event && ` · ${p.event}`}
        </p>
        {p.awards && (
          <ul className="awards">
            {p.awards.map((a) => (
              <li key={a}>🏆 {a}</li>
            ))}
          </ul>
        )}
        {p.team && <p className="muted">👥 {p.team}</p>}
        <p>{p.summary}</p>
        <ul className="tags">
          {p.stack.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ul>
        <p className="row">
          {p.url && (
            <a className="btn" href={p.url} target="_blank" rel="noreferrer">
              Live site
            </a>
          )}
          {p.repo && (
            <a className="btn" href={p.repo} target="_blank" rel="noreferrer">
              Source code
            </a>
          )}
        </p>
      </div>
    </div>
  )
}
