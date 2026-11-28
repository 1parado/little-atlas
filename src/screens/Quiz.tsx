import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { PrefetchArt, captureImage, responsiveImgProps, ResponsiveSources } from '../components/ResponsiveArt'
import { QUESTIONS } from '../data/questions'
import type { Answers } from '../data/types'

const ease = [0.22, 1, 0.36, 1] as const
// 手机 92vw ≈ 345px，2x 屏 690px 内——选 640 档而非 960 档，单图 40KB→18KB
const QUIZ_SIZES = '(max-width: 720px) 92vw, 400px'

export function Quiz({
  index,
  total,
  answers,
  onPick,
  onNext,
  onBack,
  canNext,
}: {
  index: number
  total: number
  answers: Answers
  onPick: (qid: string, oid: string) => void
  onNext: () => void
  onBack: () => void
  canNext: boolean
}) {
  const q = QUESTIONS[index]
  const nextQ = QUESTIONS[index + 1]
  const picked = answers[q.id]
  const touch = useRef<{ x: number; y: number } | null>(null)
  const cardRef = useRef<HTMLDivElement>(null)
  const timer = useRef(0)

  // 换题 / 离开时清掉自动前进的计时器
  useEffect(() => () => window.clearTimeout(timer.current), [index])

  // 键盘：1–3 选择，Enter 继续，← 返回
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return
      const n = Number(e.key)
      if (n >= 1 && n <= q.options.length) {
        pickAndAdvance(q.options[n - 1].id)
        return
      }
      if (e.key === 'Enter' && canNext) {
        e.preventDefault()
        onNext()
      }
      if (e.key === 'ArrowLeft') onBack()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, onNext, onBack, canNext])

  // 新题出现时把焦点交给卡片，读屏会播报题号
  useEffect(() => {
    cardRef.current?.focus({ preventScroll: true })
  }, [index])

  function pickAndAdvance(oid: string) {
    onPick(q.id, oid)
    window.clearTimeout(timer.current)
    // 留出「看见自己的选择」的时间，再走
    timer.current = window.setTimeout(() => onNext(), 460)
  }

  return (
    <div
      className="screen quiz"
      onTouchStart={(e) => {
        touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
      }}
      onTouchEnd={(e) => {
        if (!touch.current) return
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = Math.abs(e.changedTouches[0].clientY - touch.current.y)
        if (dx > 90 && dy < 70) {
          window.clearTimeout(timer.current)
          onBack()
        }
        touch.current = null
      }}
    >
      <div className="screen-inner">
        <div className="topbar" style={{ marginBottom: 0 }}>
          <button className="iconbtn" onClick={onBack} aria-label="上一题">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M11 4L6 9l5 5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <span className="counter">
            {String(index + 1).padStart(2, '0')} / {total}
          </span>
        </div>

        <div
          className="progress"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={index + (picked ? 1 : 0)}
        >
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className="tick" data-done={i < index} data-current={i === index} />
          ))}
        </div>

        <div className="q-mid">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={q.id}
            className="q-card glass"
            ref={cardRef}
            tabIndex={-1}
            role="group"
            aria-live="polite"
            aria-label={`第 ${index + 1} 题，共 ${total} 题`}
            initial={{ opacity: 0, y: 26, rotate: 1.4, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, rotate: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, x: -56, rotate: -3, filter: 'blur(6px)', transition: { duration: 0.28 } }}
            transition={{ duration: 0.55, ease }}
            style={{ outline: 'none' }}
          >
            <div className="q-art">
              <picture>
                <ResponsiveSources src={`art/quiz/${q.id}.jpg`} sizes={QUIZ_SIZES} />
                <img
                  {...responsiveImgProps(`art/quiz/${q.id}.jpg`, QUIZ_SIZES)}
                  className="art-fade"
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  data-loaded="false"
                  onLoad={(e) => {
                    e.currentTarget.dataset.loaded = 'true'
                    captureImage(e.currentTarget)
                  }}
                />
              </picture>
            </div>

            <div className="q-topic">
              <span style={{ opacity: 0.55 }}>✦</span>
              {q.topic}
            </div>

            <h2 className="q-text">{q.text}</h2>

            <div className="opts" role="radiogroup" aria-label={q.text}>
              {q.options.map((o, i) => (
                <button
                  key={o.id}
                  className="opt"
                  role="radio"
                  aria-checked={picked === o.id}
                  data-picked={picked === o.id}
                  onClick={() => pickAndAdvance(o.id)}
                >
                  <span className="opt-key" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{o.text}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
        </div>

        <div style={{ marginTop: 'auto', paddingTop: 20 }}>
          <button
            className="btn btn-primary btn-wide"
            disabled={!canNext}
            onClick={() => {
              window.clearTimeout(timer.current)
              onNext()
            }}
          >
            下一题
            <svg width="16" height="10" viewBox="0 0 16 10" fill="none" aria-hidden="true">
              <path
                d="M1 5h13M10.5 1.5L14 5l-3.5 3.5"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </div>

      {nextQ && (
        <PrefetchArt key={nextQ.id} src={`art/quiz/${nextQ.id}.jpg`} sizes={QUIZ_SIZES} />
      )}
    </div>
  )
}
