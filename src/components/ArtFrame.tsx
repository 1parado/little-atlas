import { useState } from 'react'
import type { ArtSpec } from '../data/types'
import { assetUrl } from '../lib/asset'
import { useTilt3D } from '../lib/useTilt3D'
import { PlaceholderArt, type LightboxItem } from './Lightbox'

/**
 * 图片卡：点击放大查看（灯箱内可再点击翻到背面看寄语）。
 * 正面是职业插画，带倾斜视差。
 */
export function ArtFrame({
  art,
  accent,
  seed,
  onOpen,
  className = '',
  tilt = true,
}: {
  art: ArtSpec
  accent: string
  seed: number
  onOpen: (item: LightboxItem) => void
  className?: string
  tilt?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const src = assetUrl(art.src)
  const ref = useTilt3D<HTMLDivElement>({ maxTilt: 7, enabled: tilt })

  const open = () => {
    onOpen({ src: failed ? undefined : src, alt: art.alt, caption: art.caption, accent, seed })
  }

  return (
    <button
      type="button"
      className={`art-flip ${className}`}
      onClick={open}
      aria-label={`放大查看：${art.caption}`}
    >
      <div ref={ref} className="art" style={{ padding: 0, display: 'block' }}>
        <span className="art-stage">
          <span className="art-plane">
            {failed ? (
              <PlaceholderArt item={{ alt: art.alt, accent, seed }} />
            ) : (
              <img
                src={src}
                alt={art.alt}
                loading="lazy"
                decoding="async"
                onError={() => setFailed(true)}
              />
            )}
          </span>
        </span>
        <span className="art-glare" aria-hidden="true" />
      </div>
    </button>
  )
}
