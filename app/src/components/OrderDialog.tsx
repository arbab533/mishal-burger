import { useCallback, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import * as DialogPrimitive from '@radix-ui/react-dialog'
import { Bike, Check, Minus, Phone, Plus, ShoppingBag, Utensils, X } from 'lucide-react'
import FoodIcon from '@/components/FoodIcon'
import { OrderCtx } from '@/hooks/useOrder'
import { ADDONS, BURGERS, COMBO_ITEM, CONTACT, GST_NOTE, POTATOES, type MenuItem } from '@/data/menu'


const GROUPS: { title: string; items: MenuItem[] }[] = [
  { title: 'Combo', items: [COMBO_ITEM] },
  { title: 'Beef burgers', items: BURGERS },
  { title: 'Potatoes & fries', items: POTATOES },
]

type OrderType = 'Delivery' | 'Takeaway' | 'Dine-in'
const ORDER_TYPES: { value: OrderType; icon: typeof Bike }[] = [
  { value: 'Delivery', icon: Bike },
  { value: 'Takeaway', icon: ShoppingBag },
  { value: 'Dine-in', icon: Utensils },
]


export function OrderProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const [initial, setInitial] = useState<string | undefined>()
  const [key, setKey] = useState(0)

  const openOrder = useCallback((itemName?: string) => {
    setInitial(itemName)
    setKey((k) => k + 1) // fresh form each time
    setOpen(true)
  }, [])

  return (
    <OrderCtx.Provider value={openOrder}>
      {children}
      <DialogPrimitive.Root open={open} onOpenChange={setOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
          <DialogPrimitive.Content
            aria-describedby={undefined}
            className="order-sheet fixed inset-x-0 bottom-0 z-[60] flex max-h-[94svh] flex-col overflow-hidden rounded-t-[2rem] border border-white/10 bg-[var(--ink-2)] text-[var(--paper)] shadow-2xl outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(760px,calc(100%-2rem))] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-[2rem]"
          >
            <OrderForm key={key} initial={initial} onClose={() => setOpen(false)} />
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </OrderCtx.Provider>
  )
}

/* ------------------------------------------------------------------ */

const PHONE_RE = /^(\+?92|0)3\d{2}[-\s]?\d{7}$/

function OrderForm({ initial, onClose }: { initial?: string; onClose: () => void }) {
  const [qty, setQty] = useState<Record<string, number>>(() => (initial ? { [initial]: 1 } : {}))
  const [extras, setExtras] = useState<string[]>([])
  const [type, setType] = useState<OrderType>('Delivery')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [address, setAddress] = useState('')
  const [notes, setNotes] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [sent, setSent] = useState<string | null>(null)

  const lines = useMemo(() => Object.entries(qty).filter(([, n]) => n > 0), [qty])
  const count = lines.reduce((a, [, n]) => a + n, 0)

  const bump = (item: string, d: number) =>
    setQty((q) => ({ ...q, [item]: Math.max(0, Math.min(20, (q[item] ?? 0) + d)) }))

  const toggleExtra = (x: string) => setExtras((e) => (e.includes(x) ? e.filter((y) => y !== x) : [...e, x]))

  const buildMessage = () =>
    [
      '*New order — AALU website*',
      '',
      ...lines.map(([item, n]) => `• ${n} × ${item}`),
      extras.length ? `Add-ons: ${extras.join(', ')}` : null,
      '',
      `Order type: ${type}`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      type === 'Delivery' ? `Address: ${address.trim()}` : null,
      notes.trim() ? `Notes: ${notes.trim()}` : null,
    ]
      .filter((l) => l !== null)
      .join('\n')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const err: Record<string, string> = {}
    if (count === 0) err.items = 'Pick at least one item.'
    if (name.trim().length < 2) err.name = 'Please enter your name.'
    if (!PHONE_RE.test(phone.trim().replace(/\s+/g, ''))) err.phone = 'Enter a valid mobile number, e.g. 0300 1234567.'
    if (type === 'Delivery' && address.trim().length < 8) err.address = 'Add your full delivery address.'
    setErrors(err)
    if (Object.keys(err).length) {
      document.getElementById(`order-${Object.keys(err)[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const msg = buildMessage()
    window.open(`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
    setSent(msg)
  }

  if (sent) {
    return (
      <div className="flex flex-col items-center gap-5 overflow-y-auto p-8 text-center sm:p-12">
        <span className="pop-in grid h-20 w-20 place-items-center rounded-full bg-[#74c043] text-[var(--ink)]">
          <Check className="h-10 w-10" strokeWidth={3} />
        </span>
        <DialogPrimitive.Title className="font-display text-4xl uppercase">Almost there!</DialogPrimitive.Title>
        <p className="max-w-md text-[var(--paper-dim)]">
          WhatsApp has opened with your order ready to go — just hit <b className="text-[var(--paper)]">send</b>. We’ll
          confirm the total and time on WhatsApp.
        </p>
        <pre className="w-full max-w-md whitespace-pre-wrap rounded-2xl border border-white/10 bg-black/30 p-4 text-left font-sans text-sm text-[var(--paper-dim)]">
          {sent.replace(/\*/g, '')}
        </pre>
        <div className="flex flex-wrap justify-center gap-3">
          <a
            href={`https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(sent)}`}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-[#25d366] px-6 py-3 font-semibold text-[#06260f] transition hover:-translate-y-0.5"
          >
            Open WhatsApp again
          </a>
          <a href={CONTACT.phoneHref} className="flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 font-semibold hover:border-[var(--amber)]">
            <Phone className="h-4 w-4" /> Call instead
          </a>
        </div>
        <button onClick={onClose} className="text-sm text-[var(--paper-dim)] underline-offset-4 hover:underline">
          Back to the menu
        </button>
      </div>
    )
  }

  const field =
    'w-full rounded-xl border border-white/10 bg-black/25 px-4 py-3 text-[var(--paper)] placeholder:text-white/30 outline-none transition focus:border-[var(--amber)] focus:ring-2 focus:ring-[var(--amber)]/25'

  return (
    <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
      {/* Header */}
      <div className="relative flex items-center gap-4 border-b border-white/10 bg-[radial-gradient(ellipse_at_top_left,rgba(242,169,59,0.25),transparent_60%)] px-6 py-5 sm:px-8">
        <div className="mx-auto mb-1 h-1.5 w-12 rounded-full bg-white/20 sm:hidden absolute left-1/2 top-2 -translate-x-1/2" />
        <div className="flex-1">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[var(--amber)]">Place an order</p>
          <DialogPrimitive.Title className="font-display text-3xl uppercase sm:text-4xl">Build your order</DialogPrimitive.Title>
        </div>
        <DialogPrimitive.Close
          type="button"
          aria-label="Close"
          className="grid h-10 w-10 place-items-center rounded-full border border-white/10 transition hover:rotate-90 hover:border-[var(--amber)]"
        >
          <X className="h-5 w-5" />
        </DialogPrimitive.Close>
      </div>

      <div className="min-h-0 flex-1 space-y-8 overflow-y-auto px-6 py-6 sm:px-8">
        {/* Items */}
        <section id="order-items">
          <StepTitle n={1} title="Choose your food" />
          {errors.items && <ErrorText>{errors.items}</ErrorText>}
          <div className="space-y-5">
            {GROUPS.map((g) => (
              <div key={g.title}>
                <p className="mb-2 text-xs uppercase tracking-widest text-[var(--paper-dim)]">{g.title}</p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {g.items.map((it) => {
                    const n = qty[it.name] ?? 0
                    return (
                      <div
                        key={it.name}
                        className={`flex items-center gap-3 rounded-2xl border p-2.5 pr-3 transition ${
                          n > 0 ? 'border-[var(--amber)] bg-[var(--amber)]/10' : 'border-white/10 bg-white/[0.03] hover:border-white/25'
                        }`}
                      >
                        <FoodIcon kind={it.icon} className="h-12 w-12 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold leading-tight">{it.name}</p>
                          <p className="truncate text-xs text-[var(--paper-dim)]">{it.price ?? 'Price on request'}</p>
                        </div>
                        {n === 0 ? (
                          <button
                            type="button"
                            onClick={() => bump(it.name, 1)}
                            aria-label={`Add ${it.name}`}
                            className="grid h-9 w-9 place-items-center rounded-full bg-white/10 transition hover:bg-[var(--amber)] hover:text-[var(--ink)]"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        ) : (
                          <div className="flex items-center gap-1 rounded-full bg-[var(--amber)] p-1 text-[var(--ink)]">
                            <button type="button" onClick={() => bump(it.name, -1)} aria-label={`Remove one ${it.name}`} className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/10">
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span key={n} className="pop-in w-5 text-center text-sm font-bold" aria-live="polite">
                              {n}
                            </span>
                            <button type="button" onClick={() => bump(it.name, 1)} aria-label={`Add one more ${it.name}`} className="grid h-7 w-7 place-items-center rounded-full hover:bg-black/10">
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Extras */}
        <section>
          <StepTitle n={2} title="Add-ons & drinks" hint="optional" />
          <div className="flex flex-wrap gap-2">
            {ADDONS.map((a) => {
              const on = extras.includes(a)
              return (
                <button
                  key={a}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleExtra(a)}
                  className={`flex items-center gap-1.5 rounded-full border px-4 py-2 text-sm transition ${
                    on ? 'border-[var(--amber)] bg-[var(--amber)] text-[var(--ink)]' : 'border-white/10 hover:border-white/30'
                  }`}
                >
                  {on ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />} {a}
                </button>
              )
            })}
          </div>
        </section>

        {/* Type */}
        <section>
          <StepTitle n={3} title="How do you want it?" />
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Order type">
            {ORDER_TYPES.map(({ value, icon: Icon }) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={type === value}
                onClick={() => setType(value)}
                className={`flex flex-col items-center gap-2 rounded-2xl border py-4 text-sm font-semibold transition ${
                  type === value ? 'border-[var(--amber)] bg-[var(--amber)]/10 text-[var(--amber)]' : 'border-white/10 text-[var(--paper-dim)] hover:border-white/25'
                }`}
              >
                <Icon className="h-6 w-6" /> {value}
              </button>
            ))}
          </div>
        </section>

        {/* Details */}
        <section>
          <StepTitle n={4} title="Your details" />
          <div className="grid gap-4 sm:grid-cols-2">
            <label id="order-name" className="block">
              <span className="mb-1.5 block text-sm font-medium">Name</span>
              <input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" />
              {errors.name && <ErrorText>{errors.name}</ErrorText>}
            </label>
            <label id="order-phone" className="block">
              <span className="mb-1.5 block text-sm font-medium">Mobile number</span>
              <input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300 1234567" inputMode="tel" autoComplete="tel" />
              {errors.phone && <ErrorText>{errors.phone}</ErrorText>}
            </label>
            {type === 'Delivery' && (
              <label id="order-address" className="block sm:col-span-2">
                <span className="mb-1.5 block text-sm font-medium">Delivery address</span>
                <textarea
                  className={`${field} min-h-[80px] resize-y`}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House / flat, street, phase, area"
                  autoComplete="street-address"
                />
                {errors.address && <ErrorText>{errors.address}</ErrorText>}
              </label>
            )}
            <label className="block sm:col-span-2">
              <span className="mb-1.5 block text-sm font-medium">
                Notes <span className="text-[var(--paper-dim)]">(optional)</span>
              </span>
              <input className={field} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="No onions, extra sauce, ring the bell…" />
            </label>
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="flex flex-col gap-3 border-t border-white/10 bg-[var(--ink)]/60 px-6 py-4 sm:flex-row sm:items-center sm:px-8">
        <div className="flex-1 text-sm">
          <p className="font-semibold">
            {count === 0 ? 'No items yet' : `${count} item${count > 1 ? 's' : ''} selected`}
            {extras.length > 0 && ` · ${extras.length} add-on${extras.length > 1 ? 's' : ''}`}
          </p>
          <p className="text-xs text-[var(--paper-dim)]">Final total confirmed on WhatsApp ({GST_NOTE})</p>
        </div>
        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-full bg-[var(--amber)] px-7 py-3.5 font-semibold text-[var(--ink)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-10px_rgba(242,169,59,0.9)]"
        >
          <WhatsAppIcon /> Send order on WhatsApp
        </button>
      </div>
    </form>
  )
}

function StepTitle({ n, title, hint }: { n: number; title: string; hint?: string }) {
  return (
    <h3 className="mb-3 flex items-center gap-3 font-semibold">
      <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--amber)] font-display text-sm text-[var(--ink)]">{n}</span>
      {title}
      {hint && <span className="text-sm font-normal text-[var(--paper-dim)]">({hint})</span>}
    </h3>
  )
}

function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-1.5 text-sm text-[#ff7b5c]">
      {children}
    </p>
  )
}

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
      <path d="M17.5 14.4c-.3-.1-1.7-.8-2-.9-.3-.1-.5-.1-.7.1-.2.3-.8.9-.9 1.1-.2.2-.3.2-.6.1-.3-.1-1.2-.5-2.3-1.4-.9-.8-1.4-1.7-1.6-2-.2-.3 0-.5.1-.6l.4-.5c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.1.2 2.1 3.2 5.1 4.5.7.3 1.3.5 1.7.6.7.2 1.4.2 1.9.1.6-.1 1.7-.7 2-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4C2.7 15.6 2.2 13.8 2.2 12 2.2 6.6 6.6 2.2 12 2.2S21.8 6.6 21.8 12 17.4 21.8 12 21.8zM12 0C5.4 0 0 5.4 0 12c0 2.1.6 4.2 1.6 6L0 24l6.2-1.6c1.8 1 3.8 1.5 5.8 1.5 6.6 0 12-5.4 12-12S18.6 0 12 0z" />
    </svg>
  )
}
