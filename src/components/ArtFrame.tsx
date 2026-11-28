import { useEffect, useState } from 'react'
import type { ArtSpec } from '../data/types'
import { artOriginal, artVariant } from '../lib/asset'
import { prefetchImage } from '../lib/imageCache'
import { useTilt3D } from '../lib/useTilt3D'
import { captureImage, responsiveImgProps, ResponsiveSources } from './ResponsiveArt'
import { PlaceholderArt, type LightboxItem } from './Lightbox'

const ART_SIZES = '(max-width: 720px) 92vw, 620px'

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
  prefetchPoster = false,
}: {
  art: ArtSpec
  accent: string
  seed: number
  onOpen: (item: LightboxItem) => void
  className?: string
  tilt?: boolean
  /** 结果页提前加载 1600 图，海报页直接复用缓存 */
  prefetchPoster?: boolean
}) {
  const [failed, setFailed] = useState(false)
  const lightboxSrc = artVariant(art.src, 960, 'webp')
  const ref = useTilt3D<HTMLDivElement>({ maxTilt: 7, enabled: tilt })

  useEffect(() => {
    // 空闲时再预取 1600 海报图，避免和首屏/结果页内容抢带宽
    if (!prefetchPoster || failed) return
    const idle = window.requestIdleCallback ?? ((cb: IdleRequestCallback) => window.setTimeout(cb, 3000))
    const handle = idle(() => prefetchImage(artOriginal(art.src)))
    return () => {
      if (typeof handle === 'number') window.cancelIdleCallback?.(handle)
      else window.clearTimeout(handle)
    }
  }, [art.src, prefetchPoster, failed])

  const open = () => {
    onOpen({
      src: failed ? undefined : lightboxSrc,
      alt: art.alt,
      caption: art.caption,
      accent,
      seed,
    })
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
              <picture>
                <ResponsiveSources src={art.src} sizes={ART_SIZES} />
                <img
                  {...responsiveImgProps(art.src, ART_SIZES)}
                  className="art-fade"
                  alt={art.alt}
                  loading="lazy"
                  decoding="async"
                  data-loaded="false"
                  onLoad={(e) => {
                    e.currentTarget.dataset.loaded = 'true'
                    captureImage(e.currentTarget)
                  }}
                  onError={() => setFailed(true)}
                />
              </picture>
            )}
          </span>
        </span>
        <span className="art-glare" aria-hidden="true" />
      </div>
    </button>
  )
}
