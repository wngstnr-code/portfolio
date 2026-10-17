import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react'
import { t } from '../i18n.ts'

type Level = { name: string; rows: number; cols: number; mines: number; cell: number }
const LEVELS: Level[] = [
  { name: t('Beginner', 'Pemula'), rows: 9, cols: 9, mines: 10, cell: 34 },
  { name: t('Intermediate', 'Menengah'), rows: 16, cols: 16, mines: 40, cell: 22 },
]

type Cell = { mine: boolean; open: boolean; flag: boolean; count: number }
type State = 'ready' | 'playing' | 'won' | 'lost'

const emptyBoard = ({ rows, cols }: Level): Cell[] =>
  Array.from({ length: rows * cols }, () => ({ mine: false, open: false, flag: false, count: 0 }))

function neighbors(i: number, { rows, cols }: Level) {
  const r = Math.floor(i / cols)
  const c = i % cols
  const out: number[] = []
  for (let dr = -1; dr <= 1; dr++)
    for (let dc = -1; dc <= 1; dc++) {
      const nr = r + dr
      const nc = c + dc
      if ((dr || dc) && nr >= 0 && nr < rows && nc >= 0 && nc < cols) out.push(nr * cols + nc)
    }
  return out
}

// Mines are placed after the first click, never on or next to it
function plant(board: Cell[], level: Level, safe: number) {
  const forbidden = new Set([safe, ...neighbors(safe, level)])
  let placed = 0
  while (placed < level.mines) {
    const i = Math.floor(Math.random() * board.length)
    if (board[i].mine || forbidden.has(i)) continue
    board[i].mine = true
    placed++
  }
  board.forEach((cell, i) => (cell.count = neighbors(i, level).filter((n) => board[n].mine).length))
}

// Opens a cell; empty cells flood-fill outwards
function reveal(board: Cell[], level: Level, start: number) {
  const stack = [start]
  while (stack.length) {
    const i = stack.pop()!
    const cell = board[i]
    if (cell.open || cell.flag) continue
    cell.open = true
    if (cell.count === 0 && !cell.mine) stack.push(...neighbors(i, level))
  }
}

const pad3 = (n: number) => String(Math.max(-99, Math.min(999, n))).padStart(3, '0')

export default function Minesweeper() {
  const [level, setLevel] = useState(LEVELS[0])
  const [board, setBoard] = useState(() => emptyBoard(LEVELS[0]))
  const [state, setState] = useState<State>('ready')
  const [seconds, setSeconds] = useState(0)
  const [pressing, setPressing] = useState(false)
  const [flagMode, setFlagMode] = useState(false)
  const [exploded, setExploded] = useState<number | null>(null)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (state !== 'playing') return
    timer.current = window.setInterval(() => setSeconds((s) => Math.min(999, s + 1)), 1000)
    return () => window.clearInterval(timer.current)
  }, [state])

  const reset = (next = level) => {
    setLevel(next)
    setBoard(emptyBoard(next))
    setState('ready')
    setSeconds(0)
    setExploded(null)
  }

  const finished = state === 'won' || state === 'lost'

  const open = (i: number) => {
    if (finished || board[i].flag || board[i].open) return
    const next = board.map((c) => ({ ...c }))
    if (state === 'ready') {
      plant(next, level, i)
      setState('playing')
    }
    if (next[i].mine) {
      next.forEach((c) => c.mine && (c.open = true))
      setExploded(i)
      setState('lost')
    } else {
      reveal(next, level, i)
      if (next.every((c) => c.mine || c.open)) {
        next.forEach((c) => c.mine && (c.flag = true))
        setState('won')
      }
    }
    setBoard(next)
  }

  const toggleFlag = (i: number) => {
    if (finished || board[i].open) return
    setBoard(board.map((c, j) => (j === i ? { ...c, flag: !c.flag } : c)))
  }

  const onCellClick = (i: number) => (flagMode ? toggleFlag(i) : open(i))
  const onContextMenu = (e: MouseEvent, i: number) => {
    e.preventDefault()
    toggleFlag(i)
  }

  const flags = board.filter((c) => c.flag).length
  const face = state === 'lost' ? '😵' : state === 'won' ? '😎' : pressing ? '😮' : '🙂'

  return (
    // Cells shrink on narrow windows so the whole board fits (48px: the padding around it)
    <div className="mines" style={{ '--cell': `min(${level.cell}px, (100cqw - 48px) / ${level.cols})` } as CSSProperties}>
      <div className="mines-menu">
        {LEVELS.map((l) => (
          <button key={l.name} className={`btn ${l.name === level.name ? 'pressed' : ''}`} onClick={() => reset(l)}>
            {l.name}
          </button>
        ))}
        <button
          className={`btn ${flagMode ? 'pressed' : ''}`}
          onClick={() => setFlagMode((f) => !f)}
          title={t('Tap mode for touch screens: place flags instead of digging', 'Mode ketuk untuk layar sentuh: pasang bendera, bukan menggali')}
        >
          🚩 {t('Flag mode', 'Mode bendera')}
        </button>
      </div>

      <div className="mines-frame raised">
        <div className="mines-head sunken">
          <span className="lcd" aria-label={t('Bugs left', 'Sisa bug')}>
            {pad3(level.mines - flags)}
          </span>
          <button className="face raised" onClick={() => reset()} aria-label={t('New game', 'Permainan baru')}>
            {face}
          </button>
          <span className="lcd" aria-label={t('Seconds', 'Detik')}>
            {pad3(seconds)}
          </span>
        </div>

        <div
          className="mines-grid sunken"
          style={{ gridTemplateColumns: `repeat(${level.cols}, var(--cell))` }}
          onMouseDown={() => !finished && setPressing(true)}
          onMouseUp={() => setPressing(false)}
          onMouseLeave={() => setPressing(false)}
        >
          {board.map((cell, i) => (
            <button
              key={i}
              className={`cell ${cell.open ? 'open' : 'raised'} ${i === exploded ? 'exploded' : ''} n${cell.count}`}
              onClick={() => onCellClick(i)}
              onContextMenu={(e) => onContextMenu(e, i)}
              aria-label={cell.open ? (cell.mine ? 'bug' : String(cell.count)) : cell.flag ? t('flagged', 'diberi bendera') : t('hidden', 'tertutup')}
            >
              {cell.open ? (cell.mine ? '🐛' : cell.count || '') : cell.flag ? '🚩' : ''}
            </button>
          ))}
        </div>
      </div>

      <p className="mines-status">
        {state === 'won' && t('All bugs found. Ship it! 🚀', 'Semua bug ketemu. Rilis sekarang! 🚀')}
        {state === 'lost' && t('You stepped on a bug. Click the face to try again.', 'Kamu menginjak bug. Klik wajahnya untuk mencoba lagi.')}
        {(state === 'ready' || state === 'playing') && t('Find every bug. Right-click (or Flag mode) to mark one.', 'Temukan semua bug. Klik kanan (atau Mode bendera) untuk menandai.')}
      </p>
    </div>
  )
}
