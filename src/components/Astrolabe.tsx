import { motion } from 'framer-motion'
import { useId } from 'react'

/**
 * 星盘（设计稿版）：双线同心圆环 + 细腻刻度 + 卷草纹花叶 + 暖金光晕 + 发光指针。
 * 外环/中环反向自转，指针随答题进度转动。
 */
export function Astrolabe({
  progress = 0,
  size = 340,
  spin = true,
}: {
  progress?: number
  size?: number
  spin?: boolean
}) {
  const id = useId().replace(/:/g, '')
  const c = 50
  const rOuter = 45.5
  const rMid = 38.5
  const rInner = 31.5

  const GOLD = '#d9b888'
  const GOLD_SOFT = 'rgba(233, 205, 158, 0.55)'
  const SAGE = '#9fb09a'
  const ROSE = '#d79a9a'

  // 细腻辐射刻度
  const ticks = (count: number, rIn: number, rOut: number, key: string, lit: number) =>
    Array.from({ length: count }, (_, i) => {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2
      const isLit = i / count <= lit
      const long = i % (count / 12) === 0
      const x1 = c + Math.cos(a) * rIn
      const y1 = c + Math.sin(a) * rIn
      const x2 = c + Math.cos(a) * (long ? rOut : rOut - 1.5)
      const y2 = c + Math.sin(a) * (long ? rOut : rOut - 1.5)
      return (
        <line
          key={`${key}${i}`}
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke={isLit ? '#f0d3a0' : GOLD_SOFT}
          strokeWidth={long ? 0.5 : 0.3}
          strokeLinecap="round"
          style={{ transition: 'stroke 600ms linear' }}
        />
      )
    })

  // 卷草叶：一枚对称的尖叶 + 中脉，绕圆心旋转摆放成花环
  const leaf = (angle: number, r: number, s: number, fill: string, key: string) => (
    <g key={key} transform={`rotate(${angle} ${c} ${c})`}>
      <path
        d={`M ${c + r + s} ${c} Q ${c + r} ${c - s * 0.75}, ${c + r - s} ${c} Q ${c + r} ${c + s * 0.75}, ${c + r + s} ${c} Z`}
        fill={fill}
        fillOpacity="0.9"
        stroke={GOLD}
        strokeWidth="0.28"
      />
      <line x1={c + r + s - 0.5} y1={c} x2={c + r - s + 0.5} y2={c} stroke={GOLD} strokeWidth="0.2" opacity="0.7" />
    </g>
  )

  // 四芒星
  const star = (x: number, y: number, r: number, fill: string, key: string) => (
    <path
      key={key}
      d={`M ${x} ${y - r} Q ${x + r * 0.18} ${y - r * 0.18}, ${x + r} ${y} Q ${x + r * 0.18} ${y + r * 0.18}, ${x} ${y + r} Q ${x - r * 0.18} ${y + r * 0.18}, ${x - r} ${y} Q ${x - r * 0.18} ${y - r * 0.18}, ${x} ${y - r} Z`}
      fill={fill}
    />
  )

  const vines = Array.from({ length: 8 }, (_, i) => {
    const a = i * 45
    const palette = [SAGE, ROSE, GOLD]
    return (
      <g key={`vine${i}`}>
        {leaf(a - 9, 44, 4.2, palette[i % 3], `l1${i}`)}
        {leaf(a, 47.4, 5.4, palette[(i + 1) % 3], `l2${i}`)}
        {leaf(a + 9, 44, 4.2, palette[(i + 2) % 3], `l3${i}`)}
        {/* 卷须 */}
        <path
          d={`M ${c + Math.cos(((a - 16) * Math.PI) / 180) * 43} ${c + Math.sin(((a - 16) * Math.PI) / 180) * 43}`}
          fill="none"
        />
      </g>
    )
  })

  return (
    <svg viewBox="0 0 100 100" width={size} height={size} role="presentation">
      <defs>
        <linearGradient id={`gold${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f3d7a6" />
          <stop offset="50%" stopColor="#e6c284" />
          <stop offset="100%" stopColor="#b98f5b" />
        </linearGradient>
        <radialGradient id={`halo${id}`}>
          <stop offset="0%" stopColor="#f7dda8" stopOpacity="0.95" />
          <stop offset="42%" stopColor="#e3b66f" stopOpacity="0.42" />
          <stop offset="100%" stopColor="#0e1330" stopOpacity="0" />
        </radialGradient>
        <filter id={`soft${id}`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.8" />
        </filter>
      </defs>

      {/* 暖金光晕 */}
      <circle cx={c} cy={c} r="30" fill={`url(#halo${id})`} filter={`url(#soft${id})`} className="astro-halo" />

      {/* 散落星点 */}
      <g opacity="0.8">
        {star(14, 30, 1.5, GOLD, 's1')}
        {star(86, 24, 1.2, GOLD_SOFT, 's2')}
        {star(20, 76, 1.1, GOLD_SOFT, 's3')}
        {star(82, 80, 1.6, GOLD, 's4')}
        {star(50, 6, 1.3, GOLD, 's5')}
        {star(50, 94, 1.3, GOLD, 's6')}
      </g>

      {/* 外环 + 卷草纹，缓慢自转 */}
      <g className={spin ? 'rotate-slow' : undefined}>
        <circle cx={c} cy={c} r={rOuter} fill="none" stroke={`url(#gold${id})`} strokeWidth="0.5" opacity="0.9" />
        <circle cx={c} cy={c} r={rOuter - 1.5} fill="none" stroke={GOLD_SOFT} strokeWidth="0.28" />
        {vines}
        {ticks(72, rOuter - 4.5, rOuter - 2.6, 't1', progress)}
      </g>

      {/* 中环，反向自转 */}
      <g className={spin ? 'rotate-rev' : undefined}>
        <circle cx={c} cy={c} r={rMid} fill="none" stroke={`url(#gold${id})`} strokeWidth="0.45" opacity="0.85" />
        <circle cx={c} cy={c} r={rMid - 1.4} fill="none" stroke={GOLD_SOFT} strokeWidth="0.25" />
        {ticks(36, rMid - 3.4, rMid - 1.9, 't2', progress)}
      </g>

      {/* 内环：十二等分 */}
      <circle cx={c} cy={c} r={rInner} fill="none" stroke={GOLD_SOFT} strokeWidth="0.3" />
      {Array.from({ length: 12 }, (_, i) => {
        const a0 = (i / 12) * Math.PI * 2 - Math.PI / 2 + 0.05
        const a1 = ((i + 1) / 12) * Math.PI * 2 - Math.PI / 2 - 0.05
        const lit = i < Math.round(progress * 12)
        const rr = rInner - 1.5
        return (
          <path
            key={`seg${i}`}
            d={`M ${c + Math.cos(a0) * rr} ${c + Math.sin(a0) * rr} A ${rr} ${rr} 0 0 1 ${
              c + Math.cos(a1) * rr
            } ${c + Math.sin(a1) * rr}`}
            fill="none"
            stroke={lit ? '#f3d7a6' : 'rgba(233,205,158,0.22)'}
            strokeWidth={lit ? 1.4 : 0.7}
            strokeLinecap="round"
            style={{ transition: 'stroke 700ms var(--ease-liquid), stroke-width 700ms' }}
          />
        )
      })}

      {/* 发光指针 + 金星 */}
      <motion.g
        animate={{ rotate: progress * 360 }}
        transition={{ type: 'spring', stiffness: 160, damping: 22, mass: 1 }}
        style={{ transformBox: 'view-box', transformOrigin: '50% 50%' }}
      >
        <line x1={c} y1={c} x2={c} y2={c - rInner + 3} stroke="#f3d7a6" strokeWidth="0.55" strokeLinecap="round" />
        {star(c, c - rInner + 3, 2.4, '#f7dda8', 'tip')}
      </motion.g>

      {/* 中心金星 */}
      {star(c, c, 3.2, '#f7dda8', 'core')}
      <circle cx={c} cy={c} r="5.6" fill="none" stroke={GOLD_SOFT} strokeWidth="0.3" />
    </svg>
  )
}
