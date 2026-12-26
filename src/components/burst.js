// A quick shower of sprinkles from a point on screen.
const colours = ['#ffd32a', '#ff5c8a', '#36b3ff', '#6bd35f', '#54200f', '#ff8a2a']

export function burst(x, y, count = 36) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  for (let i = 0; i < count; i++) {
    const bit = document.createElement('span')
    bit.setAttribute('aria-hidden', 'true')
    bit.style.cssText = `position:fixed;left:${x}px;top:${y}px;width:5px;height:14px;border-radius:9px;pointer-events:none;z-index:60;background:${colours[i % colours.length]}`
    document.body.append(bit)
    const angle = Math.random() * Math.PI * 2
    const reach = 60 + Math.random() * 130
    bit.animate(
      [
        { transform: 'translate(-50%,-50%) rotate(0deg)', opacity: 1 },
        { transform: `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach + 110}px) rotate(${Math.random() * 540}deg)`, opacity: 0 },
      ],
      { duration: 700 + Math.random() * 600, easing: 'cubic-bezier(.15,.7,.4,1)' },
    ).onfinish = () => bit.remove()
  }
}
