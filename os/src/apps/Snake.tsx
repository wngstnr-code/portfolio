import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type TouchEvent } from 'react'
import { t } from '../i18n.ts'

const SIZE = 18 // cells per side
const START_SPEED = 220 // ms per step
const MIN_SPEED = 120
const BEST_KEY = 'snake-best'

type Point = { x: number; y: number }
type Dir = 'up' | 'down' | 'left' | 'right'
type State = 'ready' | 'playing' | 'paused' | 'over'
type Game = { snake: Point[]; dir: Dir; food: Point; score: number }

const VECTORS: Record<Dir, Point> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } }
const OPPOSITE: Record<Dir, Dir> = { up: 'down', down: 'up', left: 'right', right: 'left' }
const KEYS: Record<string, Dir> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  s: 'down',
  a: 'left',
  d: 'right',
}

// Storage can be unavailable (private mode, blocked site data)
const loadBest = () => {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}
const saveBest = (n: number) => {
  try {
    localStorage.setItem(BEST_KEY, String(n))
  } catch {
    // ignore
  }
}

const same = (a: Point, b: Point) => a.x === b.x && a.y === b.y

function placeFood(snake: Point[]): Point {
  const free: Point[] = []
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y })
  return free[Math.floor(Math.random() * free.length)]
}

function newGame(): Game {
  const mid = Math.floor(SIZE / 2)
  const snake = [2, 1, 0].map((i) => ({ x: mid - 4 + i, y: mid }))
  return { snake, dir: 'right', food: placeFood(snake), score: 0 }
}

/** Moves the snake one cell; returns null when it hits a wall or itself. */
function step(game: Game, dir: Dir): Game | null {
  const v = VECTORS[dir]
  const head = { x: game.snake[0].x + v.x, y: game.snake[0].y + v.y }
  if (head.x < 0 || head.y < 0 || head.x >= SIZE || head.y >= SIZE) return null
  const ate = same(head, game.food)
  // The tail moves away this step unless the snake grows, so it is not an obstacle
  const body = ate ? game.snake : game.snake.slice(0, -1)
  if (body.some((s) => same(s, head))) return null
  const snake = [head, ...body]
  return { snake, dir, food: ate ? placeFood(snake) : game.food, score: game.score + (ate ? 1 : 0) }
}

const pad3 = (n: number) => String(Math.min(999, n)).padStart(3, '0')

export default function Snake() {
  const [game, setGame] = useState(newGame)
  const [state, setState] = useState<State>('ready')
  const [best, setBest] = useState(loadBest)
  const board = useRef<HTMLDivElement>(null)
  // Turns typed faster than one step are queued so quick double turns are not lost
  const queue = useRef<Dir[]>([])
  const touchStart = useRef<Point | null>(null)

  const speed = Math.max(MIN_SPEED, START_SPEED - game.score * 3)

  useEffect(() => {
    if (state !== 'playing') return
    const timer = window.setInterval(() => {
      setGame((g) => {
        const dir = queue.current.shift() ?? g.dir
        const next = step(g, dir)
        if (next) return next
        setState('over')
        return g
      })
    }, speed)
    return () => window.clearInterval(timer)
  }, [state, speed])

  useEffect(() => {
    if (state === 'over' && game.score > best) {
      setBest(game.score)
      saveBest(game.score)
    }
  }, [state, game.score, best])

  const start = useCallback(() => {
    queue.current = []
    setGame(newGame())
    setState('playing')
    board.current?.focus()
  }, [])

  const turn = useCallback(
    (dir: Dir) => {
      if (state === 'ready' || state === 'over') start()
      else if (state === 'paused') setState('playing')
      const last = queue.current[queue.current.length - 1] ?? game.dir
      if (dir !== last && dir !== OPPOSITE[last] && queue.current.length < 2) queue.current.push(dir)
    },
    [state, game.dir, start],
  )

  const togglePause = () => {
    if (state === 'playing') setState('paused')
    else if (state === 'paused') setState('playing')
    else start()
  }

  const onKeyDown = (e: KeyboardEvent) => {
    const dir = KEYS[e.key] ?? KEYS[e.key.toLowerCase()]
    if (dir) {
      e.preventDefault()
      turn(dir)
    } else if (e.key === ' ' || e.key === 'p' || e.key === 'Enter') {
      e.preventDefault()
      togglePause()
    }
  }

  // Swipe on touch screens
  const onTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0]
    touchStart.current = { x: touch.clientX, y: touch.clientY }
  }
  const onTouchEnd = (e: TouchEvent) => {
    const from = touchStart.current
    touchStart.current = null
    if (!from) return
    const touch = e.changedTouches[0]
    const dx = touch.clientX - from.x
    const dy = touch.clientY - from.y
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return togglePause()
    turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up')
  }

  return (
    <div className="snake">
      <div className="mines-frame raised">
        <div className="mines-head sunken">
          <span className="lcd" aria-label={t('Score', 'Skor')}>
            {pad3(game.score)}
          </span>
          <button className="face raised" onClick={start} aria-label={t('New game', 'Permainan baru')}>
            {state === 'over' ? '😵' : state === 'paused' ? '😴' : '🐍'}
          </button>
          <span className="lcd" aria-label={t('Best score', 'Skor terbaik')} title={t('Your best', 'Terbaikmu')}>
            {pad3(best)}
          </span>
        </div>

        <div
          ref={board}
          className="snake-board sunken"
          tabIndex={0}
          autoFocus
          onKeyDown={onKeyDown}
          onBlur={() => state === 'playing' && setState('paused')}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          style={{ gridTemplateColumns: `repeat(${SIZE}, 1fr)` }}
          aria-label={t('Snake board. Use the arrow keys or WASD to move, space to pause.', 'Papan Snake. Gunakan tombol panah atau WASD untuk bergerak, spasi untuk jeda.')}
        >
          {game.snake.map((s, i) => (
            <span
              key={i}
              className={`snake-cell ${i === 0 ? `head ${game.dir}` : ''}`}
              style={{ gridColumn: s.x + 1, gridRow: s.y + 1 }}
            />
          ))}
          <span className="snake-food" style={{ gridColumn: game.food.x + 1, gridRow: game.food.y + 1 }} aria-hidden />

          {state !== 'playing' && (
            <div className="snake-overlay">
              {state === 'ready' && (
                <>
                  <b>SNAKE.EXE</b>
                  <span>{t('Eat the bugs before they ship.', 'Makan bug sebelum dirilis.')}</span>
                  <span className="muted">{t('Arrows / WASD to move · Space to pause', 'Panah / WASD untuk bergerak · Spasi untuk jeda')}</span>
                </>
              )}
              {state === 'paused' && <b>{t('PAUSED', 'JEDA')}</b>}
              {state === 'over' && (
                <>
                  <b>{t('GAME OVER', 'PERMAINAN SELESAI')}</b>
                  <span>
                    {t(`${game.score} bug${game.score === 1 ? '' : 's'} squashed`, `${game.score} bug terlindas`)}
                    {game.score > 0 && game.score >= best ? t(' · new best! 🏆', ' · rekor baru! 🏆') : ''}
                  </span>
                </>
              )}
              <button className="btn" onClick={state === 'paused' ? togglePause : start}>
                {state === 'paused' ? t('Resume', 'Lanjut') : state === 'over' ? t('Play again', 'Main lagi') : t('Start', 'Mulai')}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="snake-pad" aria-label={t('Direction buttons', 'Tombol arah')}>
        <button className="btn up" onClick={() => turn('up')} aria-label={t('Up', 'Atas')}>
          ▲
        </button>
        <button className="btn left" onClick={() => turn('left')} aria-label={t('Left', 'Kiri')}>
          ◀
        </button>
        <button className="btn mid" onClick={togglePause} aria-label={t('Pause', 'Jeda')}>
          ❚❚
        </button>
        <button className="btn right" onClick={() => turn('right')} aria-label={t('Right', 'Kanan')}>
          ▶
        </button>
        <button className="btn down" onClick={() => turn('down')} aria-label={t('Down', 'Bawah')}>
          ▼
        </button>
      </div>
    </div>
  )
}
