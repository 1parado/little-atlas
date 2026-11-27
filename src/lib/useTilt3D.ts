import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'
import { gyro } from './gyro'

export interface Tilt3DOptions {
  /** 最大倾角，单位度 */
  maxTilt?: number
  /** 是否显示跟随光斑 */
  glare?: boolean
  /** 基础 Y 轴旋转（用于卡片背面） */
  baseRY?: number
  /** 关闭时（例如灯箱里已经单独处理）不接管 */
  enabled?: boolean
}

/**
 * 把 3D 倾斜写到 DOM 上：
 *   --tx/--ty  位移（px）
 *   --rx/--ry  旋转（deg）
 *   --mx/--my  光斑位置（%）
 *   --glare    光斑不透明度
 *
 * 桌面用指针，移动端用陀螺仪；陀螺仪开启时指针让位（同参考项目）。
 * 只需给元素一个 `transform-style: preserve-3d` 的父级 perspective。
 */
export function useTilt3D<T extends HTMLElement>(
  opts: Tilt3DOptions = {},
): React.RefObject<T | null> {
  const { maxTilt = 9, glare = true, baseRY = 0, enabled = true } = opts
  const ref = useRef<T>(null)
  const reduce = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el || !enabled || reduce) return

    let raf = 0
    let visible = true
    let io: IntersectionObserver | null = null

    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
      io.observe(el)
    }

    const apply = (nx: number, ny: number, withGlare: boolean) => {
      el.style.setProperty('--rx', `${(-ny * maxTilt).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(baseRY + nx * maxTilt).toFixed(2)}deg`)
      el.style.setProperty('--mx', `${((nx * 0.5 + 0.5) * 100).toFixed(1)}%`)
      el.style.setProperty('--my', `${((ny * 0.5 + 0.5) * 100).toFixed(1)}%`)
      if (glare) el.style.setProperty('--glare', withGlare ? '1' : '0')
      el.style.setProperty('--lift', withGlare ? '1' : '0')
    }

    const reset = () => apply(0, 0, false)

    // ---- 指针（只在真正有鼠标的设备上） ----
    const onMove = (e: PointerEvent) => {
      if (gyro.enabled) return
      const r = el.getBoundingClientRect()
      const nx = ((e.clientX - r.left) / r.width) * 2 - 1
      const ny = ((e.clientY - r.top) / r.height) * 2 - 1
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => apply(nx, ny, true))
    }
    const onLeave = () => {
      if (!gyro.enabled) reset()
    }

    el.addEventListener('pointermove', onMove, { passive: true })
    el.addEventListener('pointerleave', onLeave)

    // ---- 陀螺仪 ----
    const offTilt = gyro.subscribe(({ x, y }) => {
      if (!gyro.enabled || !visible) return
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => apply(x, y, true))
    })
    const offStatus = gyro.onStatus((s) => {
      if (s !== 'active') reset()
    })
    if (gyro.enabled && visible) apply(gyro.tilt.x, gyro.tilt.y, true)

    return () => {
      cancelAnimationFrame(raf)
      io?.disconnect()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      offTilt()
      offStatus()
    }
  }, [enabled, maxTilt, glare, baseRY, reduce])

  return ref
}
