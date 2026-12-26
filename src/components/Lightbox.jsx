import { useEffect, useRef, useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'

export default function Lightbox({ items, index, onClose }) {
  const [i, setI] = useState(index)
  const ref = useRef(null)
  const many = items.length > 1
  const step = (d) => setI((n) => (n + d + items.length) % items.length)
  useEffect(() => {
    const d = ref.current
    d.showModal() // native dialog: traps focus, Esc closes, focus returns
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = ''; d.close() }
  }, [])
  const key = (e) => {
    if (many && e.key === 'ArrowLeft') step(-1)
    if (many && e.key === 'ArrowRight') step(1)
  }
  const btn = 'absolute grid size-11 place-items-center rounded-full bg-milk text-dark'
  return (
    <dialog ref={ref} onClose={() => !ref.current?.open && onClose()} onKeyDown={key} aria-label="Image viewer"
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-dark/95 p-0 backdrop:bg-dark">
      <div className="grid size-full place-items-center p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
        <img src={items[i].src} alt={items[i].alt} className="max-h-[82dvh] max-w-full rounded-xl object-contain" />
        <button className={`${btn} top-3 right-3`} onClick={onClose} aria-label="Close"><X /></button>
        {many && <>
          <button className={`${btn} bottom-4 left-4`} onClick={() => step(-1)} aria-label="Previous photo"><ChevronLeft /></button>
          <button className={`${btn} right-4 bottom-4`} onClick={() => step(1)} aria-label="Next photo"><ChevronRight /></button>
        </>}
      </div>
    </dialog>
  )
}
