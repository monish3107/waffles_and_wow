import { useRef, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useContent } from '../content/store.jsx'
import { useHas, go } from './ui.jsx'
import { burst } from './burst.js'

const SLICES = 8
const pick = (list, n) => [...list].sort(() => Math.random() - 0.5).slice(0, n)
const point = (deg, r) => [Math.sin((deg * Math.PI) / 180) * r, -Math.cos((deg * Math.PI) / 180) * r]

export default function SpinWheel() {
  const { spin, menu, fun } = useContent()
  const has = useHas()
  const still = useReducedMotion()
  const [budget, setBudget] = useState(0)
  const [seed, setSeed] = useState(() => pick(menu.products.map((p) => p.id), menu.products.length))
  const [turn, setTurn] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const chosen = useRef(null)
  const button = useRef(null)

  const limits = [0, 80, 130].filter((limit) => !limit || menu.products.filter((p) => p.price <= limit).length > 1)
  const order = new Map(seed.map((id, i) => [id, i]))
  const items = menu.products
    .filter((p) => !budget || p.price <= budget)
    .sort((a, b) => (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0))
    .slice(0, SLICES)
  const size = 360 / items.length

  const reshuffle = (limit) => {
    setBudget(limit)
    setResult(null)
    setSeed(pick(menu.products.map((p) => p.id), menu.products.length))
  }
  const start = () => {
    const i = Math.floor(Math.random() * items.length)
    const lines = spin.verdicts.split('\n').filter(Boolean)
    chosen.current = { item: items[i], line: lines[Math.floor(Math.random() * lines.length)] }
    const stop = 360 - (i + 0.5) * size // brings slice i under the pointer
    setResult(null)
    setSpinning(true)
    setTurn((now) => now - (now % 360) + 360 * 5 + stop)
  }
  const done = () => {
    if (!chosen.current) return
    setResult(chosen.current)
    chosen.current = null
    setSpinning(false)
    const box = button.current?.getBoundingClientRect()
    if (box && fun.sprinkles) burst(box.x + box.width / 2, box.y)
  }

  return (
    <section id="spin" className="overflow-x-clip bg-yolk/25 py-16">
      <div className="wrap grid items-center gap-8 md:grid-cols-2">
        <div className="text-center md:text-left">
          <h2 className="h2">{spin.heading}</h2>
          <p className="mt-3">{spin.subheading}</p>
          <div role="group" aria-label="Budget" className="mt-6 flex flex-wrap justify-center gap-2 md:justify-start">
            {limits.map((limit) => (
              <button key={limit} disabled={spinning} aria-pressed={budget === limit} onClick={() => reshuffle(limit)}
                className={`min-h-11 rounded-full px-4 text-sm font-semibold ${budget === limit ? 'bg-choc text-milk' : 'bg-milk ring-1 ring-choc/20'}`}>
                {limit ? `Up to ₹${limit}` : 'Anything goes'}
              </button>
            ))}
          </div>
          <button ref={button} onClick={start} disabled={spinning} className="btn btn-choc mt-6 disabled:opacity-60">
            {spinning ? 'Spinning…' : spin.buttonLabel}
          </button>
          <div role="status" className="mt-6 min-h-36">
            {result && (
              <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-2xl bg-milk p-5 ring-2 ring-choc">
                <p className="text-sm">{menu.categories.find((c) => c.id === result.item.category)?.name}</p>
                <p className="font-display text-3xl font-extrabold">{result.item.name} <span className="tag text-xl">₹{result.item.price}</span></p>
                <p className="mt-1 font-script text-lg">{result.line}</p>
                {has('menu') && <a href="#menu" onClick={(e) => go(e, 'menu')} className="mt-2 inline-block text-sm font-semibold underline">See it on the menu</a>}
              </motion.div>
            )}
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md">
          <div aria-hidden="true" className="absolute top-0 left-1/2 z-10 h-9 w-7 -translate-x-1/2 -translate-y-2 bg-dark [clip-path:polygon(0_0,100%_0,50%_100%)]" />
          <motion.svg viewBox="-102 -102 204 204" className="w-full drop-shadow-xl" role="img" aria-label={`Wheel with ${items.map((p) => p.name).join(', ')}`}
            animate={{ rotate: turn }} transition={{ duration: still ? 0 : 4.5, ease: [0.15, 0.8, 0.15, 1] }} onAnimationComplete={done}>
            <circle r="101" className="fill-choc" />
            {items.map((p, i) => {
              const [x1, y1] = point(i * size, 96)
              const [x2, y2] = point((i + 1) * size, 96)
              const fill = ['fill-milk', 'fill-yolk', 'fill-cream', 'fill-caramel'][i % 4]
              return (
                <g key={p.id}>
                  <path d={`M0 0L${x1} ${y1}A96 96 0 ${size > 180 ? 1 : 0} 1 ${x2} ${y2}Z`} className={fill} />
                  <text transform={`rotate(${(i + 0.5) * size - 90})`} x="90" y="2" textAnchor="end" className="fill-dark text-[6.2px] font-semibold">
                    {p.name.length > 19 ? `${p.name.slice(0, 18)}…` : p.name}
                  </text>
                </g>
              )
            })}
            <circle r="17" className="fill-choc" />
            <circle r="9" className="fill-yolk" />
          </motion.svg>
        </div>
      </div>
    </section>
  )
}
