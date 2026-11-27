import { useState, type ReactNode } from 'react'
import { CardBack } from './CardBack'

/**
 * 翻转卡片：正面是图片，背面是统一的寄语。
 * 点击整张卡片翻转；背面额外动作（如放大）需 stopPropagation。
 */
export function FlipCard({
  front,
  flipped,
  onToggle,
  backExtra,
  className = '',
  label = '翻转卡片',
}: {
  front: ReactNode
  flipped: boolean
  onToggle: () => void
  backExtra?: ReactNode
  className?: string
  label?: string
}) {
  return (
    <div
      className={`flip-card ${className}`}
      data-flipped={flipped}
      role="button"
      tabIndex={0}
      aria-label={flipped ? `${label}，已翻到背面，点击翻回` : `${label}，点击翻到背面`}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onToggle()
        }
      }}
    >
      <div className="flip-inner">
        <div className="flip-face flip-front" aria-hidden={flipped}>
          {front}
        </div>
        <div className="flip-face flip-back" aria-hidden={!flipped}>
          <CardBack>{backExtra}</CardBack>
        </div>
      </div>
    </div>
  )
}

/** 供卡片自己管理翻转状态的封装 */
export function useFlip() {
  const [flipped, setFlipped] = useState(false)
  return { flipped, toggle: () => setFlipped((f) => !f), setFlipped }
}
