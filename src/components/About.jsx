import { useContent, src } from '../content/store.jsx'

export default function About() {
  const { about } = useContent()
  return (
    <section id="about" className="py-16">
      <div className="wrap grid items-center gap-10 md:grid-cols-2">
        <div>
          <p className="mb-3 -rotate-2 font-script text-2xl text-caramel">{about.kicker}</p>
          <h2 className="h2">{about.heading}</h2>
          <p className="mt-5 max-w-prose leading-relaxed whitespace-pre-line">{about.body}</p>
        </div>
        <img src={src(about.image)} loading="lazy" alt={about.imageAlt}
          className="mx-auto aspect-[4/5] w-full max-w-md rotate-2 rounded-3xl border-8 border-milk object-cover object-bottom shadow-xl shadow-choc/20" />
      </div>
    </section>
  )
}
