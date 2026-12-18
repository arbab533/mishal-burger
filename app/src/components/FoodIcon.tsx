import type { MenuItem } from '@/data/menu'

/** Small hand-drawn style illustrations for each menu item. */
export default function FoodIcon({ kind, className = '' }: { kind: MenuItem['icon']; className?: string }) {
  const common = { className, viewBox: '0 0 120 120', 'aria-hidden': true } as const
  switch (kind) {
    case 'burger':
    case 'double':
      return (
        <svg {...common}>
          <path d="M18 56c0-22 19-36 42-36s42 14 42 36z" fill="#d98e3b" />
          {[30, 44, 58, 72, 86, 50, 66].map((x, i) => (
            <ellipse key={i} cx={x} cy={i < 5 ? 40 + (i % 2) * 6 : 30} rx="3" ry="1.6" fill="#fff2d2" />
          ))}
          <path d="M14 60c8 6 14-4 22 2s14-4 22 2 14-4 22 2 14-4 26 0v4H14z" fill="#74c043" />
          <path d="M16 64h88l-6 10H22z" fill="#ffb21e" />
          <rect x="16" y="68" width="88" height="12" rx="6" fill="#4b2614" />
          {kind === 'double' && (
            <>
              <path d="M16 80h88l-6 8H22z" fill="#ffb21e" />
              <rect x="16" y="84" width="88" height="12" rx="6" fill="#4b2614" />
            </>
          )}
          <rect x="20" y={kind === 'double' ? 96 : 82} width="80" height="12" rx="6" fill="#c9772c" />
        </svg>
      )
    case 'melt':
      return (
        <svg {...common}>
          <rect x="16" y="28" width="88" height="22" rx="8" fill="#e0a55a" />
          <rect x="16" y="28" width="88" height="6" rx="3" fill="#8a4f1f" opacity=".5" />
          <path d="M14 50h92v8c-6 0-6 10-12 10s-6-8-12-8-6 14-12 14-6-14-12-14-6 8-12 8-6-10-12-10-6 8-10 8z" fill="#ffb21e" />
          <rect x="16" y="58" width="88" height="14" rx="6" fill="#4b2614" />
          <circle cx="40" cy="56" r="5" fill="#8b6a4a" />
          <circle cx="70" cy="55" r="6" fill="#8b6a4a" />
          <rect x="16" y="74" width="88" height="22" rx="8" fill="#e0a55a" />
        </svg>
      )
    case 'fries':
    case 'skin':
    case 'belgian': {
      const w = kind === 'belgian' ? 11 : 7
      const fill = kind === 'skin' ? '#e0a050' : '#f6c453'
      return (
        <svg {...common}>
          {[34, 44, 54, 64, 74, 84].map((x, i) => (
            <g key={x} transform={`rotate(${(i - 2.5) * 6} ${x} 90)`}>
              <rect x={x - w / 2} y={18 + (i % 3) * 7} width={w} height="60" rx="2" fill={fill} />
              {kind === 'skin' && <rect x={x - w / 2} y={18 + (i % 3) * 7} width="2.5" height="60" fill="#8a5a2b" />}
            </g>
          ))}
          <path d="M26 58h68l-8 50H34z" fill="#e2572b" />
          <path d="M26 58h68l-2 10H28z" fill="#b8401c" />
          <text x="60" y="92" textAnchor="middle" fontFamily="Anton, sans-serif" fontSize="16" fill="#f4ead9">
            AALU
          </text>
        </svg>
      )
    }
    case 'baked':
      return (
        <svg {...common}>
          <ellipse cx="60" cy="96" rx="46" ry="8" fill="#000" opacity=".25" />
          <path d="M60 30c30 0 46 18 46 38s-18 30-46 30-46-10-46-30 16-38 46-38z" fill="#9a6331" />
          <path d="M32 62c8-16 48-16 56 0-4 14-52 14-56 0z" fill="#f6e2a8" />
          <rect x="50" y="52" width="20" height="14" rx="3" fill="#ffe38a" />
          {[42, 56, 70, 78].map((x, i) => (
            <circle key={x} cx={x} cy={60 + (i % 2) * 6} r="3" fill="#74c043" />
          ))}
          {[48, 64, 74].map((x) => (
            <rect key={x} x={x} y="64" width="6" height="4" rx="1" fill="#c43c2a" />
          ))}
        </svg>
      )
    default:
      return null
  }
}
