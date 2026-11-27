import { motion, useInView, useReducedMotion } from 'framer-motion'
import { useRef } from 'react'
import type { Axis } from '../data/types'
import { AXIS_META } from '../lib/scoring'
import { CountUp } from './Reveal'

/** 四束光：一条 3px 的细条，从 0 长到目标值 */
export function OrbitBar({ axis, value, delay = 0 }: { axis: Axis; value: number; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '-30px' })
  const reduce = useReducedMotion()

  return (
    <div className="bar" ref={ref}>
      <div className="bar-top">
        <span className="bar-name">
          {AXIS_META[axis].name}
          <span>{AXIS_META[axis].en}</span>
        </span>
        <span className="bar-val">
          <CountUp to={value} duration={1200} />
        </span>
      </div>
      <div
        className="bar-track"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={AXIS_META[axis].name}
      >
        <motion.div
          className="bar-fill"
          initial={reduce ? false : { width: 0 }}
          animate={inView || reduce ? { width: `${value}%` } : undefined}
          transition={{ duration: 1.1, delay, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}
