// Menu data. To change a price, edit the number. To add a photo, import it and set `image`.
// Prices are transcribed from the printed menu: confirm with the owner before publishing.
import tripleChocolate from '../assets/triple-chocolate.webp'
import dinoGems from '../assets/dino-gems.webp'
import kitkatBowl from '../assets/kitkat-bowl.webp'
import fruitBowl from '../assets/fruit-bowl.webp'

export const categories = [
  { id: 'classic', name: 'Classic Popsicle Waffle' },
  { id: 'royal', name: 'Royal Popsicle Waffle' },
  { id: 'double', name: 'Double Wow Waff-wich' },
  { id: 'icecream', name: 'Ice-Cream Waff-wich' },
  { id: 'sundae', name: 'Sundae' },
  { id: 'fountain', name: 'Fountain Bites' },
  { id: 'brownie', name: 'Brownie Bowl' },
]

const item = (category, name, price, extra = {}) => ({
  id: `${category}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  category, name, price, image: null, description: '', featured: false, ...extra,
})

export const products = [
  item('classic', 'Triple Chocolate', 51, { image: tripleChocolate, featured: true }),
  item('classic', 'Black & White Delight', 51),
  item('classic', 'Chocochip', 51),
  item('classic', 'Rainbow Sprinkles', 51),
  item('classic', 'Dino Gems', 51, { image: dinoGems, featured: true }),
  item('royal', 'Triple Hunter', 71),
  item('royal', 'Kit-Kat', 71),
  item('royal', 'Ultimate Oreo', 71),
  item('royal', 'Cookies & Cream', 71),
  item('royal', 'Nutella Delight', 75),
  item('royal', 'Almond Crunch', 75),
  item('royal', 'Nutty Kunafa', 75),
  item('double', 'Triple Creme', 121),
  item('double', 'Chocolate Overload', 121),
  item('double', 'Kit-Kat', 131),
  item('double', 'Ultimate Oreo', 131),
  item('double', 'Cookies & Cream', 131),
  item('double', 'Nutella Delight', 141),
  item('double', 'Almond Crunch', 141),
  item('double', 'Nutty Kunafa', 141),
  item('icecream', 'Ice-Triple Creme', 151),
  item('icecream', 'Ice-Chocolate Overload', 151),
  item('icecream', 'Ice-Kit-Kat', 161),
  item('icecream', 'Ice-Ultimate Oreo', 161),
  item('icecream', 'Ice-Nutella Delight', 161),
  item('icecream', 'Ice-Almond Crunch', 161),
  item('sundae', 'Chocolate Wow Sundae', 111),
  item('sundae', 'Kit-Kat Wow Sundae', 111),
  item('fountain', 'Chocolate Wow Bites', 121),
  item('brownie', 'Kitkat Brownie Bowl', 121, { image: kitkatBowl, featured: true }),
  item('brownie', 'Oreo Brownie Bowl', 121),
  item('brownie', 'Fruit Brownie Bowl', 121, { image: fruitBowl, featured: true }),
]

export const addOns = [{ name: 'Ice Cream on Brownie', price: 30 }]
