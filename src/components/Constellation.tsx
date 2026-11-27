import { motion } from 'framer-motion'
import { useId } from 'react'

/**
 * 星座：星点先亮，连线后生长。
 * stars / links 都在 0–100 的坐标空间里。
 */
export function Constellation({
  stars,
  links,
  accent,
  match,
  size = 320,
  animate = true,
  showRing = true,
}: {
  stars: [number, number][]
  links: [number, number][]
  accent: string
  match?: number
  size?: number
  animate?: boolean
  showRing?: boolean
}) {
  const id = useId().replace(/:/g, '')
  const R = 40

  // 把 0–100 的星点压进半径 34 的圆内，保证不出框
  const pts = stars.map(([x, y]) => {
    const dx = (x - 50) / 50
    const dy = (y - 50) / 50
    return [50 + dx * R * 0.86, 50 + dy * R * 0.86] as [number, number]
  })

  // r=46 的圆周长，用 viewBox 单位
  const ringC = 2 * Math.PI * 46
  const arc = match !== undefined ? (match / 100) * ringC : 0

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="img" aria-label="星座图">
      <defs>
        <radialGradient id={`halo${id}`}>
          <stop offset="0%" stopColor={accent} stopOpacity="0.28" />
          <stop offset="60%" stopColor={accent} stopOpacity="0.06" />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`ln${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={accent} stopOpacity="0.9" />
          <stop offset="100%" stopColor="#f3d7a6" stopOpacity="0.85" />
        </linearGradient>
        <filter id={`blur${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
      </defs>

      <circle cx="50" cy="50" r="38" fill={`url(#halo${id})`} />

      {showRing && (
        <>
          <circle cx="50" cy="50" r="46" fill="none" stroke="rgba(245,241,234,0.10)" strokeWidth="0.3" />
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={accent}
            strokeOpacity="0.5"
            strokeWidth="0.3"
            strokeDasharray="1 3.4"
          />
          {match !== undefined && (
            <motion.circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke="url(#goldGradientRing)"
              strokeWidth="0.9"
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              initial={animate ? { strokeDasharray: `0 ${ringC}`, opacity: 0 } : false}
              animate={{ strokeDasharray: `${arc.toFixed(1)} ${ringC}`, opacity: 1 }}
              transition={{ duration: 1.4, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            />
          )}
          <defs>
            <linearGradient id="goldGradientRing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={accent} />
              <stop offset="100%" stopColor="#f3d7a6" />
            </linearGradient>
          </defs>
        </>
      )}

      {/* 连线 */}
      {links.map(([a, b], i) => {
        const A = pts[a]
        const B = pts[b]
        if (!A || !B) return null
        return (
          <motion.line
            key={i}
            x1={A[0]}
            y1={A[1]}
            x2={B[0]}
            y2={B[1]}
            stroke={`url(#ln${id})`}
            strokeWidth="0.45"
            strokeLinecap="round"
            initial={animate ? { pathLength: 0, opacity: 0 } : false}
            animate={{ pathLength: 1, opacity: 0.9 }}
            transition={{ duration: 0.75, delay: 0.7 + i * 0.075, ease: [0.22, 1, 0.36, 1] }}
          />
        )
      })}

      {/* 星点：半径从 0 长出来 */}
      {pts.map(([x, y], i) => (
        <g key={i}>
          <motion.circle
            cx={x}
            cy={y}
            fill={accent}
            opacity={0.4}
            filter={`url(#blur${id})`}
            initial={animate ? { r: 0 } : false}
            animate={{ r: 2.8 }}
            transition={{ duration: 0.9, delay: 0.15 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
          />
          <motion.circle
            cx={x}
            cy={y}
            fill="#fff"
            initial={animate ? { r: 0, opacity: 0 } : false}
            animate={{ r: i % 3 === 0 ? 1.5 : 1, opacity: 0.95 }}
            transition={{ duration: 0.55, delay: 0.2 + i * 0.09 }}
          />
        </g>
      ))}

      {/* 环上的刻度点，用于呼应星盘 */}
      {Array.from({ length: 36 }, (_, i) => {
        const a = (i / 36) * Math.PI * 2
        const rr = 43
        return (
          <circle
            key={i}
            cx={50 + Math.cos(a) * rr}
            cy={50 + Math.sin(a) * rr}
            r={i % 9 === 0 ? 0.55 : 0.3}
            fill="rgba(245,241,234,0.22)"
          />
        )
      })}
    </svg>
  )
}
