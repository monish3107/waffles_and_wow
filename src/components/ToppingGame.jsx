import { useEffect, useRef, useState } from 'react'
import { useContent, src } from '../content/store.jsx'

const W = 400
const H = 460
const SECONDS = 20
const good = ['🍓', '🍫', '🍪', '🍌', '🍒']
const readBest = () => { try { return Number(localStorage.getItem('ww-best')) || 0 } catch { return 0 } }
const verdict = (n) => (n >= 25 ? 'Waffle legend. We bow.' : n >= 15 ? 'Certified topping ninja.' : n >= 7 ? 'Not bad! Your waffle is respectable.' : 'That waffle looks a bit lonely.')

export default function ToppingGame() {
  const { game } = useContent()
  const canvas = useRef(null)
  const x = useRef(W / 2)
  const [state, setState] = useState('ready') // ready | playing | over
  const [score, setScore] = useState(0)
  const [time, setTime] = useState(SECONDS)
  const [best, setBest] = useState(readBest)

  useEffect(() => {
    const hero = new Image()
    hero.src = src('asset:mascot-happy')
    const ctx = canvas.current.getContext('2d')
    const draw = (drops = []) => {
      ctx.clearRect(0, 0, W, H)
      ctx.font = '36px system-ui'
      ctx.textAlign = 'center'
      for (const d of drops) ctx.fillText(d.icon, d.x, d.y)
      if (hero.complete && hero.naturalWidth) {
        const h = (90 * hero.naturalHeight) / hero.naturalWidth
        ctx.drawImage(hero, x.current - 45, H - h - 4, 90, h)
      }
    }
    if (state !== 'playing') {
      hero.onload = () => draw()
      draw()
      return
    }
    let drops = []
    let points = 0
    let frame
    let last = performance.now()
    let spawn = 0
    let elapsed = 0
    const keys = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      e.preventDefault()
      x.current = Math.max(45, Math.min(W - 45, x.current + (e.key === 'ArrowLeft' ? -34 : 34)))
    }
    addEventListener('keydown', keys)
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000) // a hidden tab must not skip the game ahead
      last = now
      elapsed += dt
      spawn -= dt
      if (spawn <= 0) {
        const bad = Math.random() < 0.22
        drops.push({ icon: bad ? '🥦' : good[Math.floor(Math.random() * good.length)], bad, x: 30 + Math.random() * (W - 60), y: -10 })
        spawn = 0.55 - elapsed * 0.012
      }
      drops = drops.filter((d) => {
        d.y += (170 + elapsed * 7) * dt
        if (d.y > H - 80 && d.y < H - 20 && Math.abs(d.x - x.current) < 48) {
          points = Math.max(0, points + (d.bad ? -3 : 1))
          setScore(points)
          return false
        }
        return d.y < H + 30
      })
      draw(drops)
      setTime(Math.max(0, Math.ceil(SECONDS - elapsed)))
      if (elapsed < SECONDS) frame = requestAnimationFrame(tick)
      else {
        setState('over')
        if (points > readBest()) {
          setBest(points)
          try { localStorage.setItem('ww-best', points) } catch { /* storage off */ }
        }
      }
    }
    frame = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(frame); removeEventListener('keydown', keys) }
  }, [state])

  const move = (e) => {
    const box = canvas.current.getBoundingClientRect()
    x.current = Math.max(45, Math.min(W - 45, ((e.clientX - box.left) / box.width) * W))
  }
  const start = () => {
    setScore(0)
    setTime(SECONDS)
    x.current = W / 2
    setState('playing')
  }

  return (
    <section id="play" className="py-16">
      <div className="wrap text-center">
        <h2 className="h2">{game.heading}</h2>
        <p className="mt-3">{game.subheading}</p>
        <p className="mt-5 font-semibold tabular-nums">Score {score} · Time {time}s · Best {best}</p>
        <div className="relative mx-auto mt-3 w-full max-w-sm overflow-hidden rounded-3xl border-4 border-choc bg-milk">
          {/* While playing, a sideways drag steers and an up-down swipe still scrolls the page. */}
          <canvas ref={canvas} width={W} height={H} onPointerMove={move} onPointerDown={move} className={`block w-full ${state === 'playing' ? 'cursor-none touch-pan-y' : ''}`}
            role="img" aria-label="Topping catching game. Move with the mouse, a finger or the arrow keys." />
          {state !== 'playing' && (
            <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6">
              {state === 'over' && <p role="status" className="rounded-2xl bg-yolk px-5 py-3 font-display text-2xl font-bold text-dark">{score} points. {verdict(score)}</p>}
              <button onClick={start} className="btn btn-choc">{state === 'over' ? 'Play again' : game.buttonLabel}</button>
              <p className="text-sm">Drag, or use the arrow keys.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
