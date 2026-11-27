import { motion } from 'framer-motion'
import { useEffect, useRef } from 'react'

const ease = [0.22, 1, 0.36, 1] as const

export function Breathing({
  line,
  sub,
  onDone,
}: {
  line: string
  sub: string
  onDone: () => void
}) {
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  // 2.1s 后自动继续，点任意位置也可以
  useEffect(() => {
    const t = window.setTimeout(() => doneRef.current(), 2100)
    return () => window.clearTimeout(t)
  }, [])

  return (
    <div
      className="screen breath"
      onClick={onDone}
      role="button"
      tabIndex={0}
      aria-label="继续答题"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onDone()
        }
      }}
    >
      <div className="screen-inner" style={{ justifyContent: 'center' }}>
        <div className="breath-inner">
          <motion.div
            className="breath-orb"
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.2, ease }}
          />

          <motion.p
            className="display"
            initial={{ opacity: 0, y: 12, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, delay: 0.15, ease }}
          >
            {line}
          </motion.p>

          <motion.p
            className="small"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.7 }}
            style={{ letterSpacing: '0.06em' }}
          >
            {sub}
          </motion.p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.6 }}
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 'calc(env(safe-area-inset-bottom, 0px) + 32px)',
          textAlign: 'center',
          fontSize: 11,
          letterSpacing: '0.2em',
          color: 'var(--dim)',
        }}
      >
        轻触继续
      </motion.div>
    </div>
  )
}
