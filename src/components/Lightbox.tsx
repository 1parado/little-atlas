import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTilt3D } from '../lib/useTilt3D'
import { FlipCard, useFlip } from './FlipCard'

export interface LightboxItem {
  src?: string
  alt: string
  caption: string
  /** 无图时用来画占位的色 */
  accent: string
  /** 占位图的随机种子，保证同一张图每次长得一样 */
  seed: number
}

/**
 * 灯箱：点击图片放大查看。
 * 打开后图片卡本身也能跟随陀螺仪 / 指针做 3D 倾斜。
 * 支持 Esc / 点背景 / 关闭按钮；打开时锁滚动、还原焦点。
 */
export function Lightbox({ item, onClose }: { item: LightboxItem | null; onClose: () => void }) {
  const closeRef = useRef<HTMLButtonElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)
  const stageRef = useTilt3D<HTMLDivElement>({ maxTilt: 5, enabled: !!item })
  const { flipped, toggle, setFlipped } = useFlip()
  const [showHint, setShowHint] = useState(true)

  // 每次打开新图回到正面
  useEffect(() => {
    if (item) setFlipped(false)
  }, [item, setFlipped])

  // 翻面提示只短暂出现，避免遮住图片；切换图片或翻面时重新提示
  useEffect(() => {
    if (!item) return
    setShowHint(true)
    const t = window.setTimeout(() => setShowHint(false), 2600)
    return () => window.clearTimeout(t)
  }, [item, flipped])

  const close = useCallback(() => onClose(), [onClose])

  useEffect(() => {
    if (!item) return
    lastFocus.current = document.activeElement as HTMLElement
    const t = window.setTimeout(() => closeRef.current?.focus(), 60)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        close()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearTimeout(t)
      document.removeEventListener('keydown', onKey)
      lastFocus.current?.focus?.()
    }
  }, [item, close])

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="lb"
          role="dialog"
          aria-modal="true"
          aria-label={item.alt}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) close()
          }}
        >
          <motion.figure
            ref={stageRef}
            className="lb-figure lb-card"
            initial={{ scale: 0.94, y: 14, opacity: 0, filter: 'blur(10px)' }}
            animate={{ scale: 1, y: 0, opacity: 1, filter: 'blur(0px)' }}
            exit={{ scale: 0.96, y: 8, opacity: 0 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            <FlipCard
              className={`lb-flip${showHint ? '' : ' hint-hidden'}`}
              flipped={flipped}
              onToggle={toggle}
              label={item.alt}
              front={
                <span className="art-stage">
                  <span className="art-plane">
                    {item.src ? (
                      <img src={item.src} alt={item.alt} crossOrigin="anonymous" />
                    ) : (
                      <span className="lb-ph">
                        <PlaceholderArt item={item} large />
                      </span>
                    )}
                    <span className="art-glare" aria-hidden="true" />
                  </span>
                </span>
              }
            />

            <div className="lb-cap">
              <div className="lb-cap-main">
                <span className="lb-cap-title">{item.caption.split(' · ')[0]}</span>
                <span className="lb-cap-desc">{item.alt}</span>
              </div>
              <span className="lb-cap-no">LITTLE ATLAS</span>
            </div>

            <button ref={closeRef} className="lb-close" onClick={close} aria-label="关闭">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.5 3.5l9 9M12.5 3.5l-9 9"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** 没有图时的占位：一张「等待生成」的星图，而不是灰块 */
export function PlaceholderArt({
  item,
  large = false,
}: {
  item: Pick<LightboxItem, 'alt' | 'accent' | 'seed'>
  large?: boolean
}) {
  let seed = item.seed + 7
  const rnd = () => {
    seed = (seed * 16807) % 2147483647
    return (seed % 1000) / 1000
  }
  const pts = Array.from({ length: 7 }, () => [8 + rnd() * 84, 14 + rnd() * 72])

  return (
    <div className="art-ph" aria-hidden="true">
      <svg viewBox="0 0 100 62" preserveAspectRatio="xMidYMid slice">
        <defs>
          <radialGradient id={`ph${item.seed}`}>
            <stop offset="0%" stopColor={item.accent} stopOpacity="0.34" />
            <stop offset="70%" stopColor={item.accent} stopOpacity="0.04" />
            <stop offset="100%" stopColor={item.accent} stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse cx="50" cy="46" rx="62" ry="40" fill={`url(#ph${item.seed})`} />
        {pts.map(([x, y], i) => {
          const next = pts[(i + 1) % pts.length]
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={next[0]}
              y2={next[1]}
              stroke={item.accent}
              strokeOpacity="0.28"
              strokeWidth="0.3"
            />
          )
        })}
        {pts.map(([x, y], i) => (
          <circle key={`p${i}`} cx={x} cy={y} r={i % 3 === 0 ? 0.9 : 0.55} fill="#fff" opacity="0.6" />
        ))}
      </svg>
      {!large && <span className="art-ph-label">待生成 · image pending</span>}
    </div>
  )
}
