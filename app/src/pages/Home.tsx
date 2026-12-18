import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import gsap from 'gsap'
import {
  ArrowRight,
  Clock,
  CreditCard,
  Flame,
  Instagram,
  MapPin,
  Menu as MenuIcon,
  Phone,
  Plus,
  ShoppingBag,
  Sparkles,
  Trees,
  Truck,
  Utensils,
  X,
} from 'lucide-react'
import Hero3D from '@/components/Hero3D'
import Burger3D from '@/components/Burger3D'
import TiltCard from '@/components/TiltCard'
import FoodIcon from '@/components/FoodIcon'
import { useReveal } from '@/hooks/useReveal'
import { OrderProvider } from '@/components/OrderDialog'
import { useOrder } from '@/hooks/useOrder'
import { ADDONS, BURGERS, COMBO_ITEM, COMBO_PRICE, CONTACT, GST_NOTE, POTATOES, type MenuItem } from '@/data/menu'

const NAV = [
  { href: '#menu', label: 'Menu' },
  { href: '#combo', label: 'Combo' },
  { href: '#visit', label: 'Visit' },
]

// Mon–Thu 6 PM–12 AM, Fri–Sun 6 PM–2 AM (Asia/Karachi)
const HOURS = [
  { day: 'Monday', idx: 1, time: '6:00 PM – 12:00 AM' },
  { day: 'Tuesday', idx: 2, time: '6:00 PM – 12:00 AM' },
  { day: 'Wednesday', idx: 3, time: '6:00 PM – 12:00 AM' },
  { day: 'Thursday', idx: 4, time: '6:00 PM – 12:00 AM' },
  { day: 'Friday', idx: 5, time: '6:00 PM – 2:00 AM' },
  { day: 'Saturday', idx: 6, time: '6:00 PM – 2:00 AM' },
  { day: 'Sunday', idx: 0, time: '6:00 PM – 2:00 AM' },
]

function karachiNow() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Karachi',
    weekday: 'short',
    hour: 'numeric',
    hourCycle: 'h23',
  }).formatToParts(new Date())
  const wd = parts.find((p) => p.type === 'weekday')?.value ?? 'Mon'
  const hour = Number(parts.find((p) => p.type === 'hour')?.value ?? 0)
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(wd)
  // Late-night spillover: after midnight Sat/Sun/Mon belongs to Fri/Sat/Sun's shift
  const open = hour >= 18 || (hour < 2 && [6, 0, 1].includes(day))
  return { day, open }
}

function useOpenStatus() {
  const [s, setS] = useState(karachiNow)
  useEffect(() => {
    const id = setInterval(() => setS(karachiNow()), 60_000)
    return () => clearInterval(id)
  }, [])
  return s
}

export default function Home() {
  useReveal()
  const status = useOpenStatus()

  return (
    <OrderProvider>
    <div className="relative min-h-screen bg-[var(--ink)] text-[var(--paper)]">
      <Nav open={status.open} />
      <Hero open={status.open} />
      <Marquee />
      <MenuSection />
      <Combo />
      <Addons />
      <Services />
      <Visit today={status.day} open={status.open} />
      <Footer />
      <OrderFab />
    </div>
    </OrderProvider>
  )
}

function OrderFab() {
  const order = useOrder()
  return (
      <button
        onClick={() => order()}
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 rounded-full bg-[var(--amber)] px-5 py-3 font-semibold text-[var(--ink)] shadow-[0_10px_30px_-8px_rgba(242,169,59,0.7)] transition hover:scale-105 md:hidden"
      >
        <ShoppingBag className="h-4 w-4" /> Order now
      </button>
  )
}

/* ------------------------------------------------------------------ */

function Logo() {
  return (
    <a href="#top" className="flex items-center gap-2" aria-label="AALU home">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-[var(--amber)] font-display text-lg text-[var(--ink)]">
        A
      </span>
      <span className="font-display text-2xl tracking-wide">AALU</span>
    </a>
  )
}

function Nav({ open }: { open: boolean }) {
  const [scrolled, setScrolled] = useState(false)
  const [mobile, setMobile] = useState(false)
  const order = useOrder()
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 30)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? 'border-b border-white/5 bg-[var(--ink)]/80 py-3 backdrop-blur-lg' : 'py-5'
      }`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 md:px-8">
        <Logo />
        <div className="hidden items-center gap-8 md:flex">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} className="group relative text-sm font-medium text-[var(--paper-dim)] hover:text-[var(--paper)]">
              {n.label}
              <span className="absolute -bottom-1 left-0 h-0.5 w-0 bg-[var(--amber)] transition-all group-hover:w-full" />
            </a>
          ))}
          <StatusPill open={open} />
          <button
            onClick={() => order()}
            className="flex items-center gap-2 rounded-full border border-white/15 px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--amber)] hover:text-[var(--amber)]"
          >
            <ShoppingBag className="h-4 w-4" /> Order
          </button>
          <a
            href={CONTACT.phoneHref}
            className="flex items-center gap-2 rounded-full bg-[var(--amber)] px-5 py-2.5 text-sm font-semibold text-[var(--ink)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_25px_-8px_rgba(242,169,59,0.8)]"
          >
            <Phone className="h-4 w-4" /> {CONTACT.phoneDisplay}
          </a>
        </div>
        <button
          className="rounded-md p-2 md:hidden"
          aria-label={mobile ? 'Close menu' : 'Open menu'}
          onClick={() => setMobile((m) => !m)}
        >
          {mobile ? <X /> : <MenuIcon />}
        </button>
      </nav>
      {mobile && (
        <div className="mx-5 mt-3 flex flex-col gap-1 rounded-2xl border border-white/10 bg-[var(--ink-2)] p-3 md:hidden">
          {NAV.map((n) => (
            <a key={n.href} href={n.href} onClick={() => setMobile(false)} className="rounded-lg px-3 py-3 font-medium hover:bg-white/5">
              {n.label}
            </a>
          ))}
          <div className="px-3 py-2">
            <StatusPill open={open} />
          </div>
        </div>
      )}
    </header>
  )
}

function StatusPill({ open }: { open: boolean }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium">
      <span className={`h-2 w-2 rounded-full ${open ? 'pulse-dot bg-[#74c043]' : 'bg-[var(--ember)]'}`} />
      {open ? 'Open now' : 'Opens 6 PM'}
    </span>
  )
}

/* ------------------------------------------------------------------ */

function Hero({ open }: { open: boolean }) {
  const root = useRef<HTMLElement>(null)
  const order = useOrder()

  useLayoutEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const ctx = gsap.context(() => {
      gsap.from('.hero-line', { yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.12, delay: 0.15 })
      gsap.from('.hero-fade', { y: 20, opacity: 0, duration: 0.8, ease: 'power2.out', stagger: 0.1, delay: 0.7 })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="top" ref={root} className="grain relative isolate flex min-h-[100svh] items-center overflow-hidden pt-24">
      <Hero3D />
      <div className="relative z-10 mx-auto grid w-full max-w-7xl items-center gap-6 px-5 md:px-8 lg:grid-cols-[1.05fr_1fr]">
        <div>
          <p className="hero-fade mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--amber)]/30 bg-[var(--amber)]/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--amber)]">
            <Flame className="h-3.5 w-3.5" /> DHA Phase 8 · Karachi
          </p>
          <h1 className="font-display text-[clamp(3.6rem,11vw,9.5rem)] uppercase leading-[0.88]">
            <span className="block overflow-hidden">
              <span className="hero-line block">Potatoes</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-line block text-[var(--amber)]">first.</span>
            </span>
            <span className="block overflow-hidden">
              <span className="hero-line block text-stroke-amber text-[0.5em] leading-[1.1]">We make burgers too.</span>
            </span>
          </h1>
          <p className="hero-fade mt-6 max-w-md text-lg text-[var(--paper-dim)]">
            Mashal Khan’s AALU — smash-style beef burgers and every potato cut you crave. House fries, skin-on,
            Belgian thick-cut and loaded baked potatoes.
          </p>
          <div className="hero-fade mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#menu"
              className="group inline-flex items-center gap-2 rounded-full bg-[var(--amber)] px-7 py-3.5 font-semibold text-[var(--ink)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(242,169,59,0.9)]"
            >
              See the menu <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </a>
            <button
              onClick={() => order()}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-7 py-3.5 font-semibold transition hover:border-[var(--amber)] hover:text-[var(--amber)]"
            >
              <ShoppingBag className="h-4 w-4" /> Order online
            </button>
          </div>
          <div className="hero-fade mt-10 flex flex-wrap gap-8 text-sm">
            <div>
              <div className="font-display text-3xl text-[var(--amber)]">{COMBO_PRICE}</div>
              <div className="text-[var(--paper-dim)]">Combo meal {GST_NOTE}</div>
            </div>
            <div>
              <div className="font-display text-3xl">6 PM</div>
              <div className="text-[var(--paper-dim)]">{open ? 'Serving right now' : 'Doors open daily'}</div>
            </div>
            <div>
              <div className="font-display text-3xl">4+4</div>
              <div className="text-[var(--paper-dim)]">Burgers & potato cuts</div>
            </div>
          </div>
        </div>

        <div className="relative h-[52vh] min-h-[380px] lg:h-[78vh]">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 h-[70%] w-[70%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(242,169,59,0.35),transparent_65%)] blur-2xl"
          />
          <Burger3D className="absolute inset-0" />
          <div
            aria-hidden="true"
            className="absolute bottom-[12%] left-1/2 h-8 w-[45%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-xl"
          />
          <span className="hero-fade pointer-events-none absolute bottom-2 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.25em] text-[var(--paper-dim)]">
            Drag to spin · scroll to stack
          </span>
          <div className="float-slow hero-fade absolute bottom-[18%] left-0 hidden sm:block -rotate-6 rounded-2xl border border-white/10 bg-[var(--ink-2)]/80 px-4 py-3 backdrop-blur">
            <div className="text-[10px] uppercase tracking-widest text-[var(--paper-dim)]">Crowd favourite</div>
            <div className="font-display text-xl">Oklahoma Smash</div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function Marquee() {
  const words = ['Smash burgers', 'House fries', 'Skin-on', 'Belgian cut', 'Baked potato', 'Patty melt', 'Late nights']
  const row = (
    <div className="flex shrink-0 items-center">
      {words.map((w) => (
        <span key={w} className="flex items-center font-display text-3xl uppercase md:text-5xl">
          <span className="px-6">{w}</span>
          <Sparkles className="h-6 w-6 text-[var(--ink)]/60" />
        </span>
      ))}
    </div>
  )
  return (
    <div className="relative z-10 -rotate-2 overflow-hidden bg-[var(--amber)] py-4 text-[var(--ink)] shadow-2xl">
      <div className="marquee-track flex w-max">
        {row}
        {row}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */

function MenuSection() {
  const [tab, setTab] = useState<'burgers' | 'potatoes'>('burgers')
  const items = tab === 'burgers' ? BURGERS : POTATOES
  const grid = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!grid.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = gsap.fromTo(
      grid.current.children,
      { y: 40, opacity: 0, rotateX: -25 },
      { y: 0, opacity: 1, rotateX: 0, duration: 0.6, stagger: 0.08, ease: 'power3.out' },
    )
    return () => {
      t.kill()
    }
  }, [tab])

  return (
    <section id="menu" className="relative mx-auto max-w-7xl scroll-mt-20 px-5 py-28 md:px-8">
      <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div data-reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--amber)]">The menu</p>
          <h2 className="font-display text-5xl uppercase leading-none md:text-7xl">
            Smashed. Fried. <span className="text-stroke-paper">Loaded.</span>
          </h2>
        </div>
        <div data-reveal role="tablist" aria-label="Menu category" className="flex rounded-full border border-white/10 bg-white/5 p-1">
          {(
            [
              ['burgers', 'Beef Burgers'],
              ['potatoes', 'Potatoes & Fries'],
            ] as const
          ).map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                tab === k ? 'bg-[var(--amber)] text-[var(--ink)]' : 'text-[var(--paper-dim)] hover:text-[var(--paper)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div ref={grid} className="grid gap-6 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <MenuCard key={item.name} item={item} />
        ))}
      </div>

      <p className="mt-10 max-w-2xl text-sm text-[var(--paper-dim)]">
        Prices are approximate, based on launch coverage — the official rate card is coming soon. Follow{' '}
        <a href={CONTACT.instagram} target="_blank" rel="noreferrer" className="text-[var(--amber)] underline-offset-4 hover:underline">
          @aalu_co
        </a>{' '}
        for the full price sheet.
      </p>
    </section>
  )
}

function MenuCard({ item }: { item: MenuItem }) {
  const order = useOrder()
  return (
    <TiltCard className="group/card flex h-full cursor-pointer flex-col rounded-3xl border border-white/10 bg-gradient-to-b from-[var(--ink-2)] to-[#140d07] p-6">
      <div className="relative mb-6 grid h-44 place-items-center rounded-2xl bg-[radial-gradient(circle_at_50%_60%,rgba(242,169,59,0.22),transparent_70%)]">
        {item.tag && (
          <span className="absolute left-0 top-0 rounded-full bg-[var(--ember)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">
            {item.tag}
          </span>
        )}
        <FoodIcon kind={item.icon} className="pop h-36 w-36 drop-shadow-[0_18px_20px_rgba(0,0,0,0.5)]" />
      </div>
      <h3 className="font-display text-2xl uppercase">{item.name}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--paper-dim)]">{item.desc}</p>
      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-sm">
        <span className="font-semibold text-[var(--amber)]">{item.price ?? 'Price on request'}</span>
        <button
          type="button"
          onClick={() => order(item.name)}
          aria-label={`Order ${item.name}`}
          className="flex items-center gap-1.5 rounded-full bg-white/10 px-4 py-2 font-semibold transition after:absolute after:inset-0 after:rounded-3xl after:content-[''] group-hover/card:bg-[var(--amber)] group-hover/card:text-[var(--ink)]"
        >
          <Plus className="h-3.5 w-3.5" /> Order
        </button>
      </div>
    </TiltCard>
  )
}

/* ------------------------------------------------------------------ */

function Combo() {
  const order = useOrder()
  const priceRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = priceRef.current
    if (!el) return
    const obj = { v: 0 }
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        gsap.to(obj, {
          v: 1000,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => (el.textContent = Math.round(obj.v).toLocaleString('en-US')),
        })
      },
      { threshold: 0.5 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const parts = [
    { kind: 'burger' as const, label: 'A smash burger' },
    { kind: 'fries' as const, label: 'Signature fries' },
  ]

  return (
    <section id="combo" className="relative scroll-mt-20 overflow-hidden py-28">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <div
          data-reveal
          className="grain relative overflow-hidden rounded-[2.5rem] border border-[var(--amber)]/25 bg-[radial-gradient(ellipse_at_top_right,rgba(226,87,43,0.35),transparent_60%),linear-gradient(135deg,#2a1a0d,#140d07)] p-8 md:p-14"
        >
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--amber)]">The AALU combo</p>
              <h2 className="font-display text-5xl uppercase leading-[0.95] md:text-7xl">
                Burger + fries
                <br />
                <span className="text-[var(--amber)]">+ a drink.</span>
              </h2>
              <p className="mt-6 max-w-md text-[var(--paper-dim)]">
                The launch combo everyone is talking about — a smash burger, a cone of fries and a drink, for around a
                thousand rupees.
              </p>
              <div className="mt-8 flex items-end gap-3">
                <span className="font-display text-2xl text-[var(--paper-dim)]">Rs.</span>
                <span ref={priceRef} className="font-display text-7xl leading-none text-[var(--amber)] md:text-8xl">
                  1,000
                </span>
                <span className="mb-2 text-sm text-[var(--paper-dim)]">approx. {GST_NOTE}</span>
              </div>
              <button
                type="button"
                onClick={() => order(COMBO_ITEM.name)}
                className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--paper)] px-7 py-3.5 font-semibold text-[var(--ink)] transition hover:-translate-y-0.5 hover:bg-[var(--amber)]"
              >
                <ShoppingBag className="h-4 w-4" /> Grab the combo
              </button>
            </div>

            <div className="relative flex items-center justify-center gap-4 [perspective:900px]">
              {parts.map((p, i) => (
                <div key={p.label} className="float-slow text-center" style={{ animationDelay: `${i * -2.3}s` }}>
                  <div className="steam relative mx-auto mb-1 flex h-8 w-16 justify-center gap-2" aria-hidden="true">
                    {[0, 1, 2].map((s) => (
                      <span key={s} className="block h-6 w-1.5 rounded-full bg-white/30 blur-[2px]" style={{ animationDelay: `${s * 0.6}s` }} />
                    ))}
                  </div>
                  <FoodIcon kind={p.kind} className="h-36 w-36 drop-shadow-[0_25px_25px_rgba(0,0,0,0.55)] md:h-48 md:w-48" />
                  <div className="mt-2 text-sm text-[var(--paper-dim)]">{p.label}</div>
                </div>
              ))}
              <div className="absolute -right-2 -top-6 h-28 w-28 md:right-0 md:h-32 md:w-32" aria-hidden="true">
                <div className="coin relative h-full w-full">
                  <div className="coin-face grid place-items-center bg-[var(--ember)] text-center shadow-xl">
                    <span className="font-display text-xl leading-tight text-white">
                      COMBO
                      <br />
                      DEAL
                    </span>
                  </div>
                  <div className="coin-face coin-back grid place-items-center bg-[var(--amber)] text-center">
                    <span className="font-display text-xl leading-tight text-[var(--ink)]">
                      ~1000
                      <br />
                      RS
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function Addons() {
  return (
    <section className="mx-auto max-w-7xl px-5 pb-10 md:px-8">
      <div data-reveal className="flex flex-col gap-8 md:flex-row md:items-center">
        <h2 className="shrink-0 font-display text-4xl uppercase md:text-5xl">
          Add-ons <span className="text-[var(--amber)]">&</span> sips
        </h2>
        <div className="flex flex-wrap gap-3">
          {ADDONS.map((a) => (
            <span
              key={a}
              className="rounded-full border border-white/10 bg-white/[0.04] px-5 py-2.5 text-sm transition hover:-translate-y-1 hover:rotate-[-2deg] hover:border-[var(--amber)] hover:bg-[var(--amber)] hover:text-[var(--ink)]"
            >
              + {a}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}

function Services() {
  const list = [
    { icon: Utensils, label: 'Dine-in' },
    { icon: ShoppingBag, label: 'Takeaway' },
    { icon: Truck, label: 'Delivery' },
    { icon: Trees, label: 'Outdoor seating' },
    { icon: CreditCard, label: 'Cards & cashless' },
  ]
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
      <div data-reveal className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {list.map(({ icon: Icon, label }) => (
          <div
            key={label}
            className="group flex flex-col items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-7 text-center transition hover:-translate-y-1 hover:border-[var(--amber)]/50"
          >
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[var(--amber)]/10 text-[var(--amber)] transition group-hover:rotate-12 group-hover:scale-110">
              <Icon className="h-5 w-5" />
            </span>
            <span className="text-sm font-medium">{label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */

function Visit({ today, open }: { today: number; open: boolean }) {
  const mapSrc = useMemo(
    () =>
      `https://maps.google.com/maps?q=${encodeURIComponent(
        'Zulfiqar Commercial Area, DHA Phase 8, Karachi',
      )}&z=15&output=embed`,
    [],
  )
  return (
    <section id="visit" className="relative scroll-mt-20 border-t border-white/5 bg-[var(--ink-2)] py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-2">
        <div data-reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-[var(--amber)]">Find us</p>
          <h2 className="font-display text-5xl uppercase leading-none md:text-7xl">Pull up.</h2>

          <div className="mt-10 space-y-6">
            <div className="flex gap-4">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[var(--amber)]" />
              <div>
                <p className="leading-relaxed">{CONTACT.address}</p>
                <a href={CONTACT.mapsUrl} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-sm text-[var(--amber)] hover:underline">
                  Get directions <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
            <div className="flex gap-4">
              <Phone className="mt-1 h-5 w-5 shrink-0 text-[var(--amber)]" />
              <a href={CONTACT.phoneHref} className="font-display text-3xl tracking-wide hover:text-[var(--amber)]">
                {CONTACT.phoneDisplay}
              </a>
            </div>
            <div className="flex gap-4">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-[var(--amber)]" />
              <div className="w-full max-w-sm">
                <div className="mb-3">
                  <StatusPill open={open} />
                </div>
                <ul className="divide-y divide-white/5 text-sm">
                  {HOURS.map((h) => (
                    <li
                      key={h.day}
                      className={`flex justify-between py-2 ${h.idx === today ? 'font-semibold text-[var(--amber)]' : 'text-[var(--paper-dim)]'}`}
                    >
                      <span>
                        {h.day}
                        {h.idx === today && ' · today'}
                      </span>
                      <span>{h.time}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        <div data-reveal className="relative min-h-[420px] overflow-hidden rounded-3xl border border-white/10">
          <iframe
            title="AALU location map"
            src={mapSrc}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            className="absolute inset-0 h-full w-full grayscale invert-[0.9] hue-rotate-180 contrast-[0.9]"
          />
          <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[var(--amber)]/20" />
        </div>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/5 pb-10 pt-20">
      <div
        aria-hidden="true"
        className="pointer-events-none select-none text-center font-display text-[28vw] uppercase leading-[0.8] text-stroke-paper"
      >
        AALU
      </div>
      <div className="mx-auto mt-10 flex max-w-7xl flex-col items-center justify-between gap-6 px-5 text-sm text-[var(--paper-dim)] md:flex-row md:px-8">
        <Logo />
        <p>Mashal Khan’s AALU · DHA Phase 8, Karachi</p>
        <div className="flex items-center gap-4">
          <a href={CONTACT.instagram} target="_blank" rel="noreferrer" aria-label="Instagram @aalu_co" className="hover:text-[var(--amber)]">
            <Instagram className="h-5 w-5" />
          </a>
          <a href={CONTACT.phoneHref} aria-label="Call AALU" className="hover:text-[var(--amber)]">
            <Phone className="h-5 w-5" />
          </a>
        </div>
      </div>
      <p className="mt-8 text-center text-xs text-white/30">© {new Date().getFullYear()} AALU. Prices approximate, subject to change.</p>
    </footer>
  )
}
