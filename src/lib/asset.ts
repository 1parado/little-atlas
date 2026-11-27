/**
 * 图片地址统一入口。
 *
 * - 本地开发：走项目内 /art/...，改图即时生效
 * - 默认生产构建：走 jsDelivr 加速 GitHub 仓库中的 public/art/...
 * - Gitee 生产构建（设置 VITE_ASSET_BASE）：走 Gitee Pages 自身目录，国内直连更快
 *
 * jsDelivr 会根据文件路径设置长期缓存，图片更新后改文件名或改 @ref 即可刷新。
 */
const GH_OWNER = '1parado'
const GH_REPO = 'little-atlas'
const GH_REF = 'main'
const CDN_BASE = `https://cdn.jsdelivr.net/gh/${GH_OWNER}/${GH_REPO}@${GH_REF}/public`

export function assetUrl(path: string): string {
  const clean = path.replace(/^\/+/, '')
  const localBase = import.meta.env.VITE_ASSET_BASE as string | undefined

  if (import.meta.env.DEV) {
    return `${import.meta.env.BASE_URL}${clean}`
  }
  if (localBase) {
    return `${localBase.replace(/\/$/, '')}/${clean}`
  }
  return `${CDN_BASE}/${clean}`
}
