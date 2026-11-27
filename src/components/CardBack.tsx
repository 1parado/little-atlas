import type { ReactNode } from 'react'
import { assetUrl } from '../lib/asset'

const CARD_BACK_SRC = assetUrl('art/card-back.jpg')

/**
 * 卡片背面：统一的穆夏风装饰图 + 中央文案。
 * 文字用 DOM 叠加而非画进图片，保证任意屏幕都清晰。
 */
export function CardBack({ children }: { children?: ReactNode }) {
  return (
    <div className="card-back">
      <img
        src={CARD_BACK_SRC}
        alt=""
        aria-hidden="true"
        draggable={false}
        loading="lazy"
        decoding="async"
      />
      <div className="card-back-text">
        <span className="card-back-star" aria-hidden="true">
          ✦
        </span>
        <span>每一个成功的宝宝背后，</span>
        <span>都有一对负责的父母。</span>
      </div>
      {children}
    </div>
  )
}
