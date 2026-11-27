import { artSrcSet, assetUrl } from '../lib/asset'
import { rememberImage } from '../lib/imageCache'

/** <picture> 里的 AVIF / WebP / JPG 源，按浏览器支持顺序排列 */
export function ResponsiveSources({ src, sizes }: { src: string; sizes?: string }) {
  return (
    <>
      <source type="image/avif" srcSet={artSrcSet(src, 'avif')} sizes={sizes} />
      <source type="image/webp" srcSet={artSrcSet(src, 'webp')} sizes={sizes} />
      <source type="image/jpeg" srcSet={assetUrl(src)} />
    </>
  )
}

/** <img> 上的属性：WebP srcset + JPG 兜底 + CORS，保证海报能复用缓存 */
export function responsiveImgProps(src: string, sizes?: string) {
  return {
    src: assetUrl(src),
    srcSet: artSrcSet(src, 'webp'),
    sizes,
    crossOrigin: 'anonymous' as const,
  }
}

/** 把已经显示的图片登记进共享缓存，海报 / 灯箱可以直接复用 */
export function captureImage(img: HTMLImageElement): void {
  rememberImage(img.currentSrc || img.src, img)
}

/** 隐藏预取：和真实图片用同一组 source，浏览器会选相同变体 */
export function PrefetchArt({ src, sizes }: { src: string; sizes?: string }) {
  return (
    <picture
      aria-hidden="true"
      style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', opacity: 0, pointerEvents: 'none' }}
    >
      <ResponsiveSources src={src} sizes={sizes} />
      <img {...responsiveImgProps(src, sizes)} alt="" loading="eager" decoding="async" />
    </picture>
  )
}
