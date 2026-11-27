import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { gyro } from '../lib/gyro'

type Tilt = { x: number; y: number }


/**
 * 视差层：手机倾斜 / 桌面移动鼠标时，整块内容做极轻微的 3D 位移。
 * 只动 transform，且永远是「围绕中心的小幅偏移」，不做跟随式乱动。
 */
export function TiltLayer({
  children,
  strength = 1,
  className,
  style,
}: {
  children: React.ReactNode
  strength?: number
  className?: string
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const raf = useRef(0)

  useEffect(() => {
    if (reduce) return

    const write = (t: Tilt) => {
      const el = ref.current
      if (!el) return
      // 直接写 CSS 变量，绕开 React 渲染
      el.style.setProperty('--tx', `${(t.x * 10 * strength).toFixed(2)}px`)
      el.style.setProperty('--ty', `${(t.y * 10 * strength).toFixed(2)}px`)
      el.style.setProperty('--rx', `${(-t.y * 3.5 * strength).toFixed(2)}deg`)
      el.style.setProperty('--ry', `${(t.x * 3.5 * strength).toFixed(2)}deg`)
    }

    const onGyro = (t: Tilt) => {
      if (!gyro.enabled) return
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => write(t))
    }

    const off = gyro.subscribe(onGyro)
    const offStatus = gyro.onStatus((s) => {
      if (s !== 'active') write({ x: 0, y: 0 })
    })

    const onPointer = (e: PointerEvent) => {
      if (gyro.enabled || e.pointerType !== 'mouse') return
      cancelAnimationFrame(raf.current)
      raf.current = requestAnimationFrame(() => {
        write({
          x: (e.clientX / window.innerWidth) * 2 - 1,
          y: (e.clientY / window.innerHeight) * 2 - 1,
        })
      })
    }

    window.addEventListener('pointermove', onPointer, { passive: true })
    if (gyro.enabled) write(gyro.tilt)

    return () => {
      off()
      offStatus()
      cancelAnimationFrame(raf.current)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [reduce, strength])

  return (
    <div ref={ref} className={`tilt ${className ?? ''}`} style={style}>
      {children}
    </div>
  )
}

/**
 * 一次性请求陀螺仪权限的按钮。
 * iOS 13+ 必须在点击的同步栈里调用，所以按钮自己处理。
 */
export function GyroPrompt() {
  const [status, setStatus] = useState(gyro.status)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => gyro.onStatus(setStatus) as unknown as () => void, [])

  const isTouch =
    typeof window !== 'undefined' &&
    window.matchMedia('(hover: none) and (pointer: coarse)').matches

  if (!isTouch || dismissed || !gyro.supported) return null
  if (status === 'active' || status === 'no-sensor' || status === 'unsupported') return null

  return (
    <motion.button
      className="gyro-prompt"
      onClick={async () => {
        const res = await gyro.enable()
        if (!res.ok) setDismissed(true)
      }}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 1.2, duration: 0.6 }}
    >
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none" aria-hidden="true">
        <rect x="4.2" y="1" width="5.6" height="12" rx="1.6" stroke="currentColor" strokeWidth="1" />
        <circle cx="7" cy="10.6" r="0.8" fill="currentColor" />
        <path d="M1 5.2c.9-.9 2-.9 2.9 0M12.1 5.2c-.9-.9-2-.9-2.9 0" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
      倾斜手机，让星图跟着你
    </motion.button>
  )
}
