import { useContent, webUrl } from '../content/store.jsx'
import { useLogo, useNavLinks, telHref, go, Drip } from './ui.jsx'

export default function Footer() {
  const { business, footer } = useContent()
  const logo = useLogo()
  const links = useNavLinks()
  return (
    <footer className="bg-dark text-cream">
      <Drip className="text-cream" />
      <div className="wrap grid gap-8 py-12 text-center md:grid-cols-3 md:text-left">
        <div>
          <img src={logo} alt={business.name} loading="lazy" className="mx-auto h-28 w-auto md:mx-0" />
          <p className="mt-3 font-script text-xl text-yolk">{footer.tagline}</p>
        </div>
        <ul aria-label="Quick links" className="space-y-2">
          {links.map(([id, label]) => <li key={id}><a href={`#${id}`} onClick={(e) => go(e, id)} className="hover:text-yolk">{label}</a></li>)}
          {webUrl(business.instagram) && <li><a href={business.instagram} className="hover:text-yolk">Instagram</a></li>}
        </ul>
        <address className="text-sm leading-relaxed not-italic">
          <span className="whitespace-pre-line">{business.address}</span>
          <a href={telHref(business.phone)} className="mt-2 block text-yolk underline">{business.phone}</a>
        </address>
      </div>
      <p className="border-t border-cream/15 pt-4 pb-24 text-center text-xs">© {new Date().getFullYear()} {business.name}</p>
    </footer>
  )
}
