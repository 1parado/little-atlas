/**
 * 带 CORS 的图片缓存。
 * Canvas 海报需要 crossOrigin='anonymous' 的图才不会被污染；
 * 这里统一缓存已加载的图片，避免海报页对同一张图重复发请求。
 */

type CacheEntry = {
  img: HTMLImageElement
  promise: Promise<HTMLImageElement | null>
}

const cache = new Map<string, CacheEntry>()

export function loadCorsImage(src: string): Promise<HTMLImageElement | null> {
  const hit = cache.get(src)
  if (hit) return hit.promise

  const img = new Image()
  img.crossOrigin = 'anonymous'
  img.decoding = 'async'

  let resolveOnce: (value: HTMLImageElement | null) => void = () => {}
  const promise = new Promise<HTMLImageElement | null>((resolve) => {
    let settled = false
    resolveOnce = (value) => {
      if (settled) return
      settled = true
      resolve(value)
    }
    img.onload = () => resolveOnce(img)
    img.onerror = () => resolveOnce(null)
  })

  cache.set(src, { img, promise })
  img.src = src

  if (img.complete && img.naturalWidth > 0) resolveOnce(img)
  return promise
}

export function getCachedImage(src: string): HTMLImageElement | null {
  const hit = cache.get(src)
  return hit && hit.img.naturalWidth > 0 ? hit.img : null
}

/** 把页面上已经加载好的 <img> 登记进缓存 */
export function rememberImage(src: string | undefined, img: HTMLImageElement): void {
  if (!src || img.naturalWidth === 0) return
  const hit = cache.get(src)
  if (hit?.img === img) return
  cache.set(src, { img, promise: Promise.resolve(img) })
}

export function prefetchImage(src: string): void {
  void loadCorsImage(src)
}
