/**
 * 图片地址统一入口。
 *
 * - 本地开发：走项目内 /art/...，改图即时生效
 * - 生产构建：默认走站点自身目录（同域加载最快）
 * - 如需切换到 jsDelivr：设置 VITE_ASSET_BASE=https://cdn.jsdelivr.net/gh/1parado/little-atlas@art-v1/public
 *
 * 每张 jpg 都有 640/960/1600 三种宽度的 WebP 与 AVIF；
 * 运行 `npm run art:build` 可重新生成。更新图片后请升级 GH_REF 并推送对应 tag。
 */

const GH_OWNER = '1parado'
const GH_REPO = 'little-atlas'
/** 图片版本 tag，仅在通过 VITE_ASSET_BASE 引用 jsDelivr 时使用。改图后升 tag，避免 @main 分支缓存漂移。 */
const GH_REF = 'art-v1'
/** 部署在 GitHub Pages 时可用：jsDelivr 加速地址（VITE_ASSET_BASE 手动引用） */
export const CDN_BASE = `https://cdn.jsdelivr.net/gh/${GH_OWNER}/${GH_REPO}@${GH_REF}/public`

export const ART_WIDTHS = [640, 960, 1600] as const
export type ArtWidth = (typeof ART_WIDTHS)[number]
export type ResponsiveFormat = 'avif' | 'webp'

function baseUrl(): string {
  const localBase = import.meta.env.VITE_ASSET_BASE as string | undefined
  if (import.meta.env.DEV) return import.meta.env.BASE_URL.replace(/\/$/, '')
  if (localBase) return localBase.replace(/\/$/, '')
  // 默认生产环境走站点自身目录（全站部署在 EdgeOne 等国内可达托管时图片同域加载最快）；
  // 仅部署到 GitHub Pages 时设置 VITE_ASSET_BASE 指向 jsDelivr 以获得加速
  return import.meta.env.BASE_URL.replace(/\/$/, '')
}

function cleanPath(path: string): string {
  return path.replace(/^\/+/, '')
}

/** 原始 jpg 地址，保留给需要兜底的地方 */
export function assetUrl(path: string): string {
  return `${baseUrl()}/${cleanPath(path)}`
}

function variantName(path: string, width: ArtWidth, format: ResponsiveFormat): string {
  const stem = cleanPath(path).replace(/\.(jpe?g|png|webp|avif)$/i, '')
  return `${stem}-${width}.${format}`
}

/** 指定尺寸/格式的图片地址 */
export function artVariant(path: string, width: ArtWidth, format: ResponsiveFormat): string {
  return `${baseUrl()}/${variantName(path, width, format)}`
}

/** 给 <source> 或 <img> 用的 srcset */
export function artSrcSet(path: string, format: ResponsiveFormat): string {
  return ART_WIDTHS.map((w) => `${artVariant(path, w, format)} ${w}w`).join(', ')
}

/** <img> 的兜底 src：浏览器不支持 <picture> 时至少拿到 WebP */
export function artFallbackSrc(path: string): string {
  return artVariant(path, 960, 'webp')
}

/** 海报 / Canvas 用的 1600 原图，WebP 兼顾体积与解码兼容性 */
export function artOriginal(path: string): string {
  return artVariant(path, 1600, 'webp')
}
