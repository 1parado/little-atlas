import { motion } from 'framer-motion'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Astrolabe } from '../components/Astrolabe'

const ease = [0.22, 1, 0.36, 1] as const

const STAGES = ['正在对齐刻度', '正在连接观测点', '正在写下名字']

/**
 * 解读：三段式叙事（对齐 → 连线 → 书写），共 2.6s。
 * 计算本身是瞬时的，这三秒是节奏，不是假加载；随时可跳过。
 */
export function Analyzing({ name, onDone }: { name: string; onDone: () => void }) {
  const [stage, setStage] = useState(0)
  const [progress, setProgress] = useState(0)
  const chars = useMemo(() => Array.from(name || '宝宝'), [name])
  // 回调放 ref 里，避免父组件重渲染时把计时器重置掉
  const doneRef = useRef(onDone)
  doneRef.current = onDone

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setProgress(1), 120),
      window.setTimeout(() => {
        setStage(1)
        setProgress(0.55)
      }, 900),
      window.setTimeout(() => {
        setStage(2)
        setProgress(1)
      }, 1800),
      window.setTimeout(() => doneRef.current(), 3000),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [])

  return (
    <div className="screen analyzing" onClick={onDone} role="button" tabIndex={0} aria-label="跳过解读动画">
      <div className="screen-inner" style={{ justifyContent: 'center', alignItems: 'center' }}>
        <div className="analyzing-stage">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease }}
            style={{ height: '100%' }}
          >
            <Astrolabe
              progress={progress}
              size={999}
              spin
            />
          </motion.div>

          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'grid',
              placeItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: stage >= 2 ? 1 : 0 }}
              transition={{ duration: 0.8, ease }}
              style={{ textAlign: 'center' }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'center',
                  gap: '0.08em',
                  fontFamily: 'var(--font-serif)',
                  fontSize: 'clamp(22px, 6.4vw, 30px)',
                  letterSpacing: '0.16em',
                  color: 'var(--text)',
                }}
              >
                {chars.map((c, i) => (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, y: -10, filter: 'blur(6px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    transition={{ duration: 0.5, delay: 1.9 + i * 0.06, ease }}
                  >
                    {c}
                  </motion.span>
                ))}
              </div>
            </motion.div>
          </div>
        </div>

        <motion.p
          className="analyzing-label"
          key={stage}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {STAGES[stage]}
        </motion.p>
      </div>

      <button className="skip" onClick={onDone} aria-label="跳过动画">
        跳过
      </button>
    </div>
  )
}
