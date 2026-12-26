import { useEffect } from 'react'
import { MotionConfig } from 'framer-motion'
import { useContent, liveSections } from './content/store.jsx'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Bestsellers from './components/Bestsellers.jsx'
import Menu from './components/Menu.jsx'
import BrownieBowlFeature from './components/BrownieBowlFeature.jsx'
import About from './components/About.jsx'
import Gallery from './components/Gallery.jsx'
import Reviews from './components/Reviews.jsx'
import Location from './components/Location.jsx'
import SpinWheel from './components/SpinWheel.jsx'
import ToppingGame from './components/ToppingGame.jsx'
import Mascot from './components/Mascot.jsx'
import Footer from './components/Footer.jsx'

const parts = { hero: Hero, favourites: Bestsellers, menu: Menu, brownie: BrownieBowlFeature, about: About, gallery: Gallery, reviews: Reviews, location: Location, spin: SpinWheel, game: ToppingGame }

export default function App() {
  const content = useContent()
  const { business } = content

  // Local business details for search engines, kept in step with the admin page.
  useEffect(() => {
    const tag = document.createElement('script')
    tag.type = 'application/ld+json'
    tag.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'FoodEstablishment', name: business.name, telephone: business.phone, address: business.address.replace(/\n/g, ' ') })
    document.head.append(tag)
    return () => tag.remove()
  }, [business])

  return (
    <MotionConfig reducedMotion="user">
      <Navbar />
      <main>
        {liveSections(content).map(({ id }) => {
          const Part = parts[id]
          return Part ? <Part key={id} /> : null
        })}
      </main>
      <Footer />
      {content.fun.mascot && <Mascot />}
    </MotionConfig>
  )
}
