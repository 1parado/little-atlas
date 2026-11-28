import { AnimatePresence, motion } from 'framer-motion'
import { useCallback, useEffect, useRef, useState } from 'react'
import { FlipCard, useFlip } from '../components/FlipCard'
import { captureImage, responsiveImgProps, ResponsiveSources } from '../components/ResponsiveArt'
import type { Baby, Gender } from '../data/types'
import { ageText, seasonOf, termOf, YEAR_RANGE } from '../lib/birth'

const ease = [0.22, 1, 0.36, 1] as const
// 手机 80vw ≈ 300px，2x 屏 600px 内——选 640 档而非 960 档
const PROFILE_SIZES = '(max-width: 720px) 80vw, 360px'
const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)
const ITEM = 44

const GENDER_ART: Record<Gender, { src: string; alt: string }> = {
  boy: { src: 'art/gender-boy.jpg', alt: '男孩侧影托着一只纸帆船，金色马赛克光环' },
  girl: { src: 'art/gender-girl.jpg', alt: '女孩侧影捧着一朵花，金色马赛克光环' },
  none: { src: 'art/gender-secret.jpg', alt: '披着斗篷的孩子触碰月亮与星星，神秘光环' },
}

/** 性别插画卡：点击翻到背面看寄语 */
function GenderArt({ gender }: { gender: Gender }) {
  const { flipped, toggle } = useFlip()
  return (
    <div className="gender-art-flip">
      <FlipCard
        flipped={flipped}
        onToggle={toggle}
        label={`${gender} 插画`}
        front={
          <picture>
            <ResponsiveSources src={GENDER_ART[gender].src} sizes={PROFILE_SIZES} />
            <motion.img
              {...responsiveImgProps(GENDER_ART[gender].src, PROFILE_SIZES)}
              alt={GENDER_ART[gender].alt}
              loading="lazy"
              decoding="async"
              onLoad={(e) => captureImage(e.currentTarget)}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, ease }}
            />
          </picture>
        }
      />
    </div>
  )
}

/** 玻璃滚轮：scroll-snap 对齐中心项，支持滚轮 / 触摸 / 键盘 / 点击 */
function Wheel({
  items,
  value,
  onChange,
  format,
  label,
}: {
  items: number[]
  value: number
  onChange: (v: number) => void
  format: (v: number) => string
  label: string
}) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const lock = useRef(false)

  // 值由外部改变时（键盘、点击）同步滚动位置
  useEffect(() => {
    const el = scrollRef.current
    if (!el || lock.current) return
    const i = items.indexOf(value)
    if (i < 0) return
    const target = i * ITEM
    if (Math.abs(el.scrollTop - target) > 2) {
      el.scrollTo({ top: target, behavior: 'smooth' })
    }
  }, [items, value])

  // 滚动停下后提交
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    let t = 0

    const settle = () => {
      const i = Math.round(el.scrollTop / ITEM)
      const next = items[Math.min(items.length - 1, Math.max(0, i))]
      if (next === undefined) return
      // 吸附到整格
      const snapped = Math.min(items.length - 1, Math.max(0, i)) * ITEM
      if (Math.abs(el.scrollTop - snapped) > 1) el.scrollTo({ top: snapped, behavior: 'smooth' })
      if (next !== value) onChange(next)
    }

    const onScroll = () => {
      lock.current = true
      window.clearTimeout(t)
      t = window.setTimeout(() => {
        lock.current = false
        settle()
      }, 130)
    }

    el.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.clearTimeout(t)
      el.removeEventListener('scroll', onScroll)
    }
  }, [items, value, onChange])

  const jump = (v: number) => {
    const i = items.indexOf(v)
    lock.current = false
    scrollRef.current?.scrollTo({ top: i * ITEM, behavior: 'smooth' })
    onChange(v)
  }

  return (
    <div className="wheel-col">
      <div className="wheel-rule" aria-hidden="true" />
      <div
        ref={scrollRef}
        className="wheel-scroll"
        tabIndex={0}
        role="listbox"
        aria-label={label}
        aria-activedescendant={`${label}-${value}`}
        onKeyDown={(e) => {
          const i = items.indexOf(value)
          if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
            e.preventDefault()
            jump(items[Math.min(items.length - 1, i + 1)])
          }
          if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
            e.preventDefault()
            jump(items[Math.max(0, i - 1)])
          }
        }}
      >
        {items.map((v) => (
          <div
            key={v}
            id={`${label}-${v}`}
            className="wheel-item"
            data-active={v === value}
            role="option"
            aria-selected={v === value}
            onClick={() => jump(v)}
          >
            {format(v)}
          </div>
        ))}
      </div>
    </div>
  )
}

export function Profile({
  initial,
  onBack,
  onSubmit,
}: {
  initial: Baby | null
  onBack: () => void
  onSubmit: (b: Baby) => void
}) {
  const now = new Date()
  const [name, setName] = useState(initial?.name ?? '')
  const [gender, setGender] = useState<Gender>(initial?.gender ?? 'none')
  const [picked, setPicked] = useState(Boolean(initial))
  const [year, setYear] = useState(initial?.year ?? now.getFullYear())
  const [month, setMonth] = useState(initial?.month ?? now.getMonth() + 1)

  const term = termOf(month)
  const age = ageText(year, month)
  const season = seasonOf(month)
  const future = year === now.getFullYear() && month > now.getMonth() + 1

  const submit = useCallback(() => {
    onSubmit({ name: name.trim(), gender, year, month })
  }, [onSubmit, name, gender, year, month])

  return (
    <div className="screen profile-screen">
      <div className="screen-inner">
        <div className="topbar">
          <button className="iconbtn" onClick={onBack} aria-label="返回">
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
          <span className="counter">01 / 03</span>
        </div>

        <motion.h2
          className="h2 mt-24"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          先给我一点坐标
        </motion.h2>

        <motion.div
          className="glass field-group"
          initial={{ opacity: 0, y: 16, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.8, delay: 0.1, ease }}
        >
          <div className="field">
            <label className="field-label" htmlFor="baby-name">
              小名（可以留空）
            </label>
            <input
              id="baby-name"
              className="input"
              value={name}
              maxLength={12}
              placeholder="比如：小满"
              autoComplete="off"
              enterKeyHint="next"
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="field">
            <span className="field-label">性别</span>
            <div className="chips" role="group" aria-label="性别">
              {(
                [
                  ['boy', '男孩'],
                  ['girl', '女孩'],
                  ['none', '保密'],
                ] as [Gender, string][]
              ).map(([g, label]) => (
                <motion.button
                  key={g}
                  className="chip"
                  data-tone={g === 'none' ? 'neutral' : g}
                  aria-pressed={gender === g}
                  onClick={() => {
                    setGender(g)
                    setPicked(true)
                  }}
                  whileTap={{ scale: 0.93 }}
                  animate={{ scale: gender === g ? 1.02 : 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 18, mass: 0.6 }}
                >
                  {gender === g && (
                    <motion.span
                      className="chip-glow"
                      layoutId="gender-glow"
                      transition={{ type: 'spring', stiffness: 420, damping: 26, mass: 0.7 }}
                    />
                  )}
                  <span className="chip-label">{label}</span>
                </motion.button>
              ))}
            </div>

            <AnimatePresence initial={false}>
              {picked && (
                <motion.div
                  className="gender-art"
                  initial={{ height: 0, opacity: 0, marginTop: 0 }}
                  animate={{ height: 'auto', opacity: 1, marginTop: 16 }}
                  exit={{ height: 0, opacity: 0, marginTop: 0 }}
                  transition={{ height: { duration: 0.55, ease }, opacity: { duration: 0.4 } }}
                >
                  <GenderArt gender={gender} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="field">
            <span className="field-label">出生年月</span>
            <div className="wheel-wrap">
              <Wheel
                items={YEAR_RANGE}
                value={year}
                onChange={setYear}
                format={(v) => `${v}`}
                label="出生年份"
              />
              <Wheel
                items={MONTHS}
                value={month}
                onChange={setMonth}
                format={(v) => `${v} 月`}
                label="出生月份"
              />
            </div>

            <div className="birth-note" aria-live="polite">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M9.6 7.4A4.4 4.4 0 014.6 2.4a4.4 4.4 0 109.4 7.4 4.6 4.6 0 01-4.4-2.4z"
                  stroke="currentColor"
                  strokeWidth="0.9"
                  strokeLinejoin="round"
                />
              </svg>
              {future ? '这个日子还没到呢' : `生于${term.name}之后 · ${age} · ${season}`}
            </div>
          </div>
        </motion.div>

        <motion.div
          className="cta-block"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3, ease }}
          style={{ marginTop: 'auto', paddingTop: 28 }}
        >
          <button className="btn btn-primary btn-wide" disabled={future} onClick={submit}>
            继续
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
        </motion.div>
      </div>
    </div>
  )
}
