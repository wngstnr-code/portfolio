// Small React pieces printed by MS-DOS Prompt commands
import { useEffect, useState, type ReactNode } from 'react'
import { eventCount, profile, projects } from '../data/profile.ts'
import { folders } from '../data/projectFolders.ts'
import { skillUsage } from '../data/skillUsage.ts'
import { totalPrize, wins } from '../data/timeline.ts'
import { visitorNumber } from '../guestbook.ts'
import { DOS_COLORS } from './fs.ts'

export function Action({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className="term-link" onClick={onClick}>
      {children}
    </button>
  )
}

export function SysInfo() {
  const [visitor, setVisitor] = useState<number | null>(null)
  useEffect(() => {
    visitorNumber().then(setVisitor)
  }, [])
  const top = Object.entries(skillUsage)
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 3)
    .map(([s]) => s)
  const logo = [
    '__        __ _   _ ',
    '\\ \\      / /| \\ | |',
    ' \\ \\ /\\ / / |  \\| |',
    '  \\ V  V /  | |\\  |',
    '   \\_/\\_/   |_| \\_|',
  ].join('\n')
  const info: [string, string][] = [
    ['OS', 'wngstnr 4.00.2026'],
    ['Host', 'Universitas Gadjah Mada'],
    ['Uptime', 'coding since mid 2024'],
    ['Shell', 'COMMAND.COM'],
    ['Projects', `${projects.length} in ${folders.length} folders`],
    ['Hackathons', `${eventCount} events, ${wins} awards`],
    ['Prizes', `$${totalPrize.toLocaleString('en-US')}`],
    ['Top skills', top.join(', ')],
    ['Location', `${profile.city} (${profile.timeZoneLabel})`],
    ['Visitor', visitor === null ? '...' : `#${String(visitor).padStart(6, '0')}`],
  ]
  return (
    <span className="sysinfo">
      <span className="term-accent">{logo}</span>
      <span>
        <b>wangsit@wngstnr</b>
        {'\n───────────────\n'}
        {info.map(([k, v]) => (
          <span key={k}>
            <span className="term-accent">{k}</span>: {v}
            {'\n'}
          </span>
        ))}
        {'\n'}
        {DOS_COLORS.map((c) => (
          <span key={c} className="swatch" style={{ background: c }}>
            {'  '}
          </span>
        ))}
      </span>
    </span>
  )
}
