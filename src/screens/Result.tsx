import { motion, useReducedMotion } from 'framer-motion'
import { ArtFrame } from '../components/ArtFrame'
import { Constellation } from '../components/Constellation'
import type { LightboxItem } from '../components/Lightbox'
import { OrbitBar } from '../components/OrbitBar'
import { CountUp, Reveal } from '../components/Reveal'
import { TiltLayer } from '../components/TiltLayer'
import { CAREERS_BY_ID } from '../data/careers'
import type { Axis, Baby } from '../data/types'
import { ageText, termOf } from '../lib/birth'
import { fill, type ScoreResult } from '../lib/scoring'

const ease = [0.22, 1, 0.36, 1] as const
const AXES: Axis[] = ['q', 'o', 'c', 's']

export function Result({
  baby,
  result,
  onLightbox,
  onRestart,
  onAtlas,
  onPoster,
}: {
  baby: Baby
  result: ScoreResult
  onLightbox: (item: LightboxItem) => void
  onRestart: () => void
  onAtlas: () => void
  onPoster: () => void
}) {
  const reduce = useReducedMotion()
  const { career, match, parallel, lights, serial, balanced } = result
  const who = { name: baby.name, gender: baby.gender }
  const name = baby.name.trim() || '宝宝'
  const term = termOf(baby.month)

  const parallelCards = parallel.map((c) => ({
    ...c,
    node: CAREERS_BY_ID[c.id],
  }))

  return (
    <div className="screen result">
      <div className="screen-inner">
        <div className="result-head">
          <motion.div
            className="coords"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
          >
            ✦ star chart · no. {serial}
          </motion.div>

          <TiltLayer className="res-hero" strength={1.1}>
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.88, filter: 'blur(14px)' }}
              animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 1.3, ease }}
              style={{ height: '100%' }}
            >
              <Constellation
                stars={career.stars}
                links={career.links}
                accent={career.accent}
                match={match}
                size={999}
              />
            </motion.div>
          </TiltLayer>

          <motion.div
            className="res-art"
            initial={reduce ? false : { opacity: 0, y: 16, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, delay: 1.25, ease }}
          >
            <ArtFrame
              art={career.art}
              accent={career.accent}
              seed={career.id.length * 31 + baby.month}
              onOpen={onLightbox}
              prefetchPoster
            />
          </motion.div>

          <motion.div
            className="match-line"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 1.5 }}
          >
            <span className="num">
              <CountUp to={match} duration={1300} />
              <i>%</i>
            </span>
            <span>契合</span>
          </motion.div>

          <motion.h1
            className="career-name"
            initial={reduce ? false : { opacity: 0, y: 14, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1, delay: 1.15, ease }}
          >
            {career.name}
          </motion.h1>

          <motion.div
            className="career-en"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 1.4 }}
          >
            {career.en}
          </motion.div>

          <motion.p
            className="career-tag"
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 1.55 }}
          >
            {career.tagline}
          </motion.p>

          <motion.p
            className="lead-line"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1.7, ease }}
          >
            {fill(career.lead, who)}
          </motion.p>

          <motion.div
            className="meta-line"
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 1.9 }}
          >
            {name} · {ageText(baby.year, baby.month)} · 生于{term.name}之后
          </motion.div>

        </div>

        <div className="res-body">
          <Reveal className="glass block">
            <div className="block-label">四束光</div>
            {AXES.map((a, i) => (
              <OrbitBar key={a} axis={a} value={lights[a]} delay={i * 0.08} />
            ))}
            {balanced && <p className="small mt-16">TA的光谱很均衡，这不是坏事。</p>}
          </Reveal>

          <Reveal className="orbits-line">
            <span className="tiny">也许还有</span>
            <div className="orbits">
              {parallelCards.map((c) => (
                <span className="orbit-chip" key={c.id}>
                  {c.name}
                </span>
              ))}
            </div>
          </Reveal>

          <Reveal className="res-footer">
            <button className="btn btn-primary btn-wide" onClick={onPoster}>
              生成分享海报
              <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M8 1.5v8.5M4.8 7.2L8 10.4l3.2-3.2M2.5 13h11"
                  stroke="currentColor"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            <div className="foot-links">
              <button className="linkish" onClick={onRestart}>
                重新测一次
              </button>
              <button className="linkish" onClick={onAtlas}>
                图鉴
              </button>
            </div>

          </Reveal>
        </div>
      </div>
    </div>
  )
}
