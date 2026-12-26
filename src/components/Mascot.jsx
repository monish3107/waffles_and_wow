import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'
import { useContent, src } from '../content/store.jsx'
import { burst } from './burst.js'

export default function Mascot() {
  const { fun } = useContent()
  const lines = fun.lines.split('\n').filter((l) => l.trim())
  const [line, setLine] = useState(-1)
  const [taps, setTaps] = useState(0)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    if (line < 0) return
    const timer = setTimeout(() => setLine(-1), 5000)
    return () => clearTimeout(timer)
  }, [line, taps])

  if (gone) return null
  const tap = (e) => {
    setTaps(taps + 1)
    setLine(lines.length ? taps % lines.length : -1)
    if (fun.sprinkles && (taps + 1) % 5 === 0) burst(e.clientX, e.clientY)
  }
  return (
    <div className="fixed right-2 bottom-2 z-30 flex flex-col items-end sm:right-4 sm:bottom-4">
      <div role="status">
        <AnimatePresence>
          {line >= 0 && (
            <motion.p key={line} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
              className="mb-1 max-w-56 origin-bottom-right rounded-2xl rounded-br-sm border-2 border-choc bg-milk px-4 py-2 text-sm font-semibold text-dark shadow-lg">
              {lines[line]}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="relative">
        <button onClick={() => setGone(true)} aria-label="Hide the waffle" className="absolute -top-1 -left-3 z-10 grid size-6 place-items-center rounded-full bg-choc text-milk"><X size={13} /></button>
        <motion.button onClick={tap} aria-label="Talk to the waffle" whileHover={{ rotate: -8, scale: 1.08 }} whileTap={{ scale: 0.85, rotate: 12 }}
          animate={{ y: [0, -7, 0] }} transition={{ y: { duration: 2.4, repeat: Infinity, ease: 'easeInOut' } }} className="block w-16 sm:w-24">
          <img src={src(taps % 6 > 2 ? 'asset:mascot-cool' : 'asset:mascot-happy')} alt="" className="w-full drop-shadow-lg" />
        </motion.button>
      </div>
    </div>
  )
}
