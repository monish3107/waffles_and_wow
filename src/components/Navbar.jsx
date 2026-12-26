import { useState, useEffect } from 'react'
import { Menu as Burger, X } from 'lucide-react'
import { useLogo, useNavLinks, go } from './ui.jsx'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const logo = useLogo()
  const links = useNavLinks()
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [])
  const click = (e, id) => { setOpen(false); go(e, id) }
  return (
    <header className="sticky top-0 z-40 border-b border-choc/15 bg-cream/95 shadow-sm backdrop-blur">
      <nav className="wrap flex h-16 items-center justify-between" aria-label="Main">
        <a href="#home" onClick={(e) => click(e, 'home')} className="shrink-0">
          <img src={logo} alt="Waffles & Wow home" className="h-14 w-auto" />
        </a>
        <ul className="hidden gap-8 font-semibold md:flex">
          {links.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} onClick={(e) => click(e, id)} className="border-b-3 border-transparent py-1 hover:border-yolk">{label}</a></li>
          ))}
        </ul>
        <button className="grid size-11 place-items-center md:hidden" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="mobile-nav" aria-label={open ? 'Close menu' : 'Open menu'}>
          {open ? <X /> : <Burger />}
        </button>
      </nav>
      {open && (
        <ul id="mobile-nav" className="absolute inset-x-0 top-full border-y border-choc/15 bg-cream px-5 py-2 font-semibold shadow-lg md:hidden">
          {links.map(([id, label]) => (
            <li key={id}><a href={`#${id}`} onClick={(e) => click(e, id)} className="block py-3">{label}</a></li>
          ))}
        </ul>
      )}
    </header>
  )
}
