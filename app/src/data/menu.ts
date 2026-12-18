export type MenuItem = {
  name: string
  desc: string
  price?: string
  tag?: string
  icon: 'burger' | 'melt' | 'double' | 'fries' | 'skin' | 'belgian' | 'baked' | 'addon'
}

export const BURGERS: MenuItem[] = [
  {
    name: 'Oklahoma Burger',
    desc: 'Smashed beef patty with lettuce, cheese & sautéed onions — the one early reviews raved about.',
    price: 'from ~Rs. 650',
    tag: 'Crowd favourite',
    icon: 'burger',
  },
  {
    name: 'Patty Melt',
    desc: 'Beef patty griddled into melted cheese on toasted bread. Crispy edges, gooey middle.',
    icon: 'melt',
  },
  {
    name: 'Mushroom Melt',
    desc: 'Single-patty build loaded with sautéed mushrooms and molten cheese. Extra patties optional.',
    icon: 'melt',
  },
  {
    name: 'The Special One',
    desc: 'Double-patty signature. The heavyweight of the menu — bring an appetite.',
    tag: 'Signature',
    icon: 'double',
  },
]

export const POTATOES: MenuItem[] = [
  {
    name: 'House Special Fries',
    desc: 'The cut that started it all — AALU’s signature seasoning on golden fries.',
    tag: 'House pick',
    icon: 'fries',
  },
  {
    name: 'Skin-on Fries',
    desc: 'Rustic-cut, skin left on for extra crunch and that real potato flavour.',
    icon: 'skin',
  },
  {
    name: 'Belgian Thick-cut',
    desc: 'Chunky double-fried batons, fluffy inside, shattering crisp outside.',
    icon: 'belgian',
  },
  {
    name: 'Baked Potato',
    desc: 'Fully loaded and customizable with toppings. Worth the extra prep time.',
    icon: 'baked',
  },
]

export const ADDONS = [
  'Extra beef patties',
  'Extra cheese',
  'Signature sauces',
  'Loaded toppings',
  'Chai',
  'Soft drinks & meal pairings',
  'Select chicken items',
]

export const COMBO_PRICE = '~Rs. 1,000'
export const GST_NOTE = '+ 13% GST'

export const COMBO_ITEM: MenuItem = {
  name: 'AALU Combo',
  desc: 'Smash burger + fries + drink',
  price: COMBO_PRICE,
  icon: 'burger',
}

export const CONTACT = {
  phoneDisplay: '0339 1225822',
  phoneHref: 'tel:+923391225822',
  // Assumed to be the WhatsApp number too — change here if orders go elsewhere
  whatsapp: '923391225822',
  address:
    'Shop No. 1, Plot C-23 C/II, Lane 1, Zulfiqar & Al Murtaza Commercial Area, DHA Phase 8, Karachi',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Shop+No.+1+Plot+C-23+Lane+1+Zulfiqar+%26+Al+Murtaza+Commercial+Area+DHA+Phase+8+Karachi',
  facebook: 'https://www.facebook.com/aalu_co',
  instagram: 'https://www.instagram.com/aalu_co',
}
