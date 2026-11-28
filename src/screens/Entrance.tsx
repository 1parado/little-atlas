import { motion } from 'framer-motion'
import { useEffect } from 'react'
import { Astrolabe } from '../components/Astrolabe'
import { prefetchImage } from '../lib/imageCache'

// 星门页空闲时预取资料页三张性别图（各约 50KB），用户点「开启星图」后即开即显
const GENDER_PREFETCH = [
  'art/gender-boy-960.avif',
  'art/gender-girl-960.avif',
  'art/gender-secret-960.avif',
] as const

const ease = [0.22, 1, 0.36, 1] as const

/** 新艺术角花：四角对称的卷草纹 */
function Corner({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 60 60" fill="none" aria-hidden="true">
      <path
        d="M2 2 H18 M2 2 V18"
        stroke="#c9a870"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M4 22 C4 11 11 4 22 4"
        stroke="#c9a870"
        strokeWidth="0.7"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M7 14 C12 9 17 9 19 12 C21 15 18 18 15 17 C13 16.4 13 14 15 13.6"
        stroke="#c9a870"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M14 7 C9 12 9 17 12 19 C15 21 18 18 17 15 C16.4 13 14 13 13.6 15"
        stroke="#c9a870"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <circle cx="6.5" cy="6.5" r="1.3" fill="#e3c895" />
    </svg>
  )
}

/** 按钮两侧的镀金卷草雕花 */
function ButtonFleur({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      className="btn-fleur"
      viewBox="0 0 40 24"
      fill="none"
      aria-hidden="true"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path
        d="M2 12 C8 12 10 6 16 6 C20 6 21 10 18 12 C21 14 20 18 16 18 C10 18 8 12 2 12 Z"
        stroke="currentColor"
        strokeWidth="0.9"
        fill="none"
      />
      <path d="M16 12 C20 12 24 12 30 9" stroke="currentColor" strokeWidth="0.8" fill="none" />
      <path d="M16 12 C20 12 24 12 30 15" stroke="currentColor" strokeWidth="0.8" fill="none" />
      <circle cx="31" cy="12" r="1.2" fill="currentColor" />
    </svg>
  )
}

export function Entrance({
  hasProgress,
  answered,
  onStart,
  onResume,
  onExample,
}: {
  hasProgress: boolean
  answered: number
  onStart: () => void
  onResume: () => void
  onExample: () => void
}) {
  useEffect(() => {
    const idle = window.requestIdleCallback ?? ((cb: IdleRequestCallback) => window.setTimeout(cb, 2000))
    const handle = idle(() => GENDER_PREFETCH.forEach(src => prefetchImage(src)))
    return () => {
      if (typeof handle === 'number') window.cancelIdleCallback?.(handle)
      else window.clearTimeout(handle)
    }
  }, [])
  return (
    <div className="screen landing">
      <div className="mucha-sheet">
        <div className="mucha-frame" aria-hidden="true">
          <span className="frame-line frame-line-outer" />
          <span className="frame-line frame-line-inner" />
          <Corner className="corner corner-tl" />
          <Corner className="corner corner-tr" />
          <Corner className="corner corner-bl" />
          <Corner className="corner corner-br" />
        </div>

        <div className="screen-inner" style={{ minHeight: 'calc(100dvh - 88px)' }}>
          <motion.div
            className="landing-top"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease }}
          >
            <div className="wordmark">
              <span className="dot" />
              小小星图
            </div>
            <span className="tiny">NO. —</span>
          </motion.div>

          <motion.div
            className="hero-astro"
            initial={{ opacity: 0, scale: 0.86, rotate: -10, filter: 'blur(12px)' }}
            animate={{ opacity: 1, scale: 1, rotate: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.5, delay: 0.2, ease }}
          >
            <div className="hero-glow" />
            <Astrolabe progress={answered / 12} size={999} />
          </motion.div>

          <div className="landing-copy">
            <motion.h1
              className="display mucha-display"
              initial={{ opacity: 0, y: 14, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, delay: 0.45, ease }}
            >
              TA正在长成
              <br />
              自己的形状
            </motion.h1>

            <div className="landing-actions">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.78, ease }}
              >
                <button className="btn btn-primary mucha-btn" onClick={hasProgress ? onResume : onStart}>
                  <ButtonFleur />
                  <span>
                    {answered >= 12
                      ? '看TA的星图'
                      : hasProgress
                        ? `接着答 · 还差 ${12 - answered} 题`
                        : '为宝宝开启星图'}
                  </span>
                  <span className="btn-arrow" aria-hidden="true">
                    →
                  </span>
                </button>

                <div className="mucha-divider" aria-hidden="true">
                  <span />
                  <i>✦</i>
                  <span />
                </div>

                <button className="linkish mucha-atlas" onClick={onExample}>
                  图鉴
                </button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
