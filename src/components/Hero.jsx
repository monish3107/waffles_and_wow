import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useReducedMotion } from 'framer-motion'
import { useContent, src } from '../content/store.jsx'
import { burst } from './burst.js'
import { useLogo, useHas, go } from './ui.jsx'

export default function Hero() {
  const { hero, fun } = useContent()
  const logo = useLogo()
  const has = useHas()
  const reduced = useReducedMotion()
  const still = reduced || !hero.animate
  const x = useSpring(useMotionValue(0), { stiffness: 60, damping: 15 })
  const y = useSpring(useMotionValue(0), { stiffness: 60, damping: 15 })
  const area = useRef(null)
  const move = (e) => {
    if (still || e.pointerType !== 'mouse') return
    const r = area.current.getBoundingClientRect()
    x.set(((e.clientX - r.left) / r.width - 0.5) * 24)
    y.set(((e.clientY - r.top) / r.height - 0.5) * 16)
  }
  return (
    <section id="home" className="relative">
      <div className="wrap grid items-center gap-8 pt-8 pb-10 md:grid-cols-2 md:pt-14 md:pb-16">
        <div className="text-center md:text-left">
          {hero.showLogo && <img src={logo} alt="" className="mx-auto mb-5 hidden h-32 w-auto md:mx-0 md:block" />}
          <h1 className="text-5xl font-extrabold sm:text-6xl lg:text-7xl">
            {hero.heading} <span className="relative inline-block"><span className="absolute inset-x-0 bottom-1 -z-0 h-1/3 -rotate-1 rounded-full bg-yolk" /><span className="relative">{hero.highlight}</span></span>
          </h1>
          <p className="mt-5 text-lg">{hero.subheading}</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:justify-center md:justify-start">
            {has('menu') && <a href="#menu" onClick={(e) => go(e, 'menu')} className="btn btn-choc">{hero.primaryLabel}</a>}
            {has('location') && <a href="#find-us" onClick={(e) => go(e, 'find-us')} className="btn btn-line">{hero.secondaryLabel}</a>}
          </div>
        </div>
        <div ref={area} onPointerMove={move} onPointerLeave={() => { x.set(0); y.set(0) }} className="relative mx-auto aspect-square w-full max-w-xl">
          <div aria-hidden="true" className="absolute inset-[3%] rounded-[46%_54%_50%_50%/55%_48%_52%_45%] bg-yolk" />
          <motion.div style={{ x, y }} className={`absolute inset-[7%] ${fun.sprinkles ? 'cursor-pointer select-none' : ''}`}
            whileTap={fun.sprinkles && !reduced ? { scale: 0.93, rotate: -4 } : undefined}
            onClick={(e) => fun.sprinkles && burst(e.clientX, e.clientY)}>
            <motion.img src={src(hero.image)} fetchPriority="high"
              alt={hero.imageAlt}
              className="size-full object-contain drop-shadow-[0_28px_22px_rgba(53,18,7,0.35)]"
              animate={still ? undefined : { y: [0, -12, 0], rotate: [-1.5, 1.5, -1.5] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }} />
          </motion.div>
          {fun.sprinkles && <p aria-hidden="true" className="pointer-events-none absolute -bottom-1 left-1/2 -translate-x-1/2 rotate-[-3deg] font-script text-lg whitespace-nowrap">Go on, tap it</p>}
        </div>
      </div>
    </section>
  )
}
