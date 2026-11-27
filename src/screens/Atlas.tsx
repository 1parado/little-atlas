import { motion } from 'framer-motion'
import { ArtFrame } from '../components/ArtFrame'
import type { LightboxItem } from '../components/Lightbox'
import { CAREERS } from '../data/careers'

const ease = [0.22, 1, 0.36, 1] as const

export function Atlas({
  onBack,
  onLightbox,
}: {
  onBack: () => void
  onLightbox: (item: LightboxItem) => void
}) {
  return (
    <div className="screen atlas-screen">
      <div className="screen-inner">
        <div className="topbar">
          <button className="iconbtn" onClick={onBack} aria-label="返回">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M11 4L6 9l5 5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <span className="counter">图鉴 · 08</span>
        </div>

        <motion.h2
          className="h2 mt-24"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          八张可能的星图
        </motion.h2>

        <div className="atlas-grid">
          {CAREERS.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.6, delay: 0.08 * i, ease }}
            >
              <div className="atlas-card">
                <ArtFrame
                  art={c.art}
                  accent={c.accent}
                  seed={c.id.length * 31 + i}
                  onOpen={onLightbox}
                />
                <div className="atlas-meta">
                  <div className="atlas-name">{c.name}</div>
                  <div className="atlas-sub">{c.tagline}</div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
