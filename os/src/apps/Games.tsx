import { useState } from 'react'
import { apps, type AppContext, type AppId } from './registry.tsx'
import { t } from '../i18n.ts'
import { isTouch, useCompact } from '../useCompact.ts'

// The Games folder: one place for every game, like Programs > Accessories > Games in Windows 95
export default function Games({ ctx }: { ctx: AppContext }) {
  const games = apps.filter((a) => a.inGames)
  const [selected, setSelected] = useState<AppId | null>(null)
  const compact = useCompact()
  const current = games.find((g) => g.id === selected)

  return (
    <div className="games">
      <ul className="games-icons" role="listbox" aria-label={t('Games', 'Permainan')}>
        {games.map((g) => (
          <li key={g.id} role="none">
            <button
              type="button"
              role="option"
              aria-selected={selected === g.id}
              className={`icon ${selected === g.id ? 'selected' : ''}`}
              onClick={() => (compact || isTouch ? ctx.launch(g.id) : setSelected(g.id))}
              onDoubleClick={() => ctx.launch(g.id)}
              onKeyDown={(e) => e.key === 'Enter' && ctx.launch(g.id)}
            >
              <span className="glyph">
                <g.Icon size={40} />
              </span>
              <span className="label">{g.title}</span>
            </button>
          </li>
        ))}
      </ul>
      <div className="statusbar">{current ? t(`${current.title} · double-click to play`, `${current.title} · klik dua kali untuk bermain`) : t(`${games.length} object(s)`, `${games.length} objek`)}</div>
    </div>
  )
}
