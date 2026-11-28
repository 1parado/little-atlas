import type { ReactNode } from 'react'
import { captureImage, responsiveImgProps, ResponsiveSources } from './ResponsiveArt'

const CARD_BACK_SRC = 'art/card-back.jpg'
const CARD_BACK_SIZES = '(max-width: 720px) 80vw, 420px'

/**
 * 卡片背面：统一的穆夏风装饰图 + 中央文案。
 * 文字用 DOM 叠加而非画进图片，保证任意屏幕都清晰。
 */
export function CardBack({ children }: { children?: ReactNode }) {
  return (
    <div className="card-back">
      <picture>
        <ResponsiveSources src={CARD_BACK_SRC} sizes={CARD_BACK_SIZES} />
        <img
          {...responsiveImgProps(CARD_BACK_SRC, CARD_BACK_SIZES)}
          className="art-fade"
          alt=""
          aria-hidden="true"
          draggable={false}
          loading="lazy"
          decoding="async"
          data-loaded="false"
          onLoad={(e) => {
            e.currentTarget.dataset.loaded = 'true'
            captureImage(e.currentTarget)
          }}
        />
      </picture>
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
