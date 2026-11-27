import { CAREERS, CAREERS_BY_ID } from '../data/careers'
import { QUESTIONS, QUESTIONS_BY_ID } from '../data/questions'
import type { Answers, Axis, Career } from '../data/types'

export const AXES: Axis[] = ['q', 'o', 'c', 's']

export const AXIS_META: Record<Axis, { name: string; en: string }> = {
  q: { name: '好奇', en: 'Curiosity' },
  o: { name: '秩序', en: 'Order' },
  c: { name: '联结', en: 'Bond' },
  s: { name: '感官', en: 'Sense' },
}

/** 联结轴略微降权，避免「对人敏感」压过其它三个轴 */
const WEIGHT: Record<Axis, number> = { q: 1, o: 1, c: 0.9, s: 1 }

/**
 * 每个轴在「随机作答」下的均值与标准差，解析算出。
 * 用它把原始分换成 z 分数，四束光的百分位才有可读的含义。
 */
const STATS = (() => {
  const mean: Record<Axis, number> = { q: 0, o: 0, c: 0, s: 0 }
  const varr: Record<Axis, number> = { q: 0, o: 0, c: 0, s: 0 }

  for (const a of AXES) {
    for (const q of QUESTIONS) {
      const ws = q.options.map((o) => o.w[a] ?? 0)
      const m = ws.reduce((x, y) => x + y, 0) / ws.length
      const v = ws.reduce((x, y) => x + (y - m) * (y - m), 0) / ws.length
      mean[a] += m
      varr[a] += v
    }
  }

  return {
    mean,
    sd: {
      q: Math.sqrt(varr.q) || 1,
      o: Math.sqrt(varr.o) || 1,
      c: Math.sqrt(varr.c) || 1,
      s: Math.sqrt(varr.s) || 1,
    },
  }
})()

export interface ScoreResult {
  /** 0–100，在随机作答者中的百分位 */
  lights: Record<Axis, number>
  balanced: boolean
  match: number
  career: Career
  parallel: [Career, Career]
  evidence: { echo: string; question: string }[]
  serial: string
}

export function score(answers: Answers): ScoreResult {
  const raw: Record<Axis, number> = { q: 0, o: 0, c: 0, s: 0 }

  for (const q of QUESTIONS) {
    const picked = answers[q.id]
    if (!picked) continue
    const opt = q.options.find((o) => o.id === picked)
    if (!opt) continue
    for (const a of AXES) raw[a] += opt.w[a] ?? 0
  }

  const z = {} as Record<Axis, number>
  for (const a of AXES) z[a] = (raw[a] - STATS.mean[a]) / STATS.sd[a]

  // 百分位压到 12–96：极端的 2 或 98 读起来像判定，不像观察
  const lights = {} as Record<Axis, number>
  for (const a of AXES) {
    lights[a] = Math.round(12 + normalCdf(z[a]) * 84)
  }

  const ranked = CAREERS.map((c) => {
    let sum = 0
    AXES.forEach((a, i) => {
      const d = z[a] - c.center[i]
      sum += d * d * WEIGHT[a]
    })
    return { career: c, d: Math.sqrt(sum) }
  }).sort((x, y) => x.d - y.d)

  const best = ranked[0]
  const spread = Math.max(...AXES.map((a) => lights[a])) - Math.min(...AXES.map((a) => lights[a]))
  const balanced = spread < 16

  // 距离 0 是「很像」，2 以上算「勉强」；区间收在 64–94
  const closeness = Math.exp(-Math.pow(best.d / 1.3, 2))
  const match = Math.round(64 + closeness * 30)

  return {
    lights,
    balanced,
    match,
    career: best.career,
    parallel: [ranked[1].career, ranked[2].career],
    evidence: pickEvidence(answers, z),
    serial: serialFor(answers),
  }
}

function normalCdf(z: number) {
  return 0.5 * (1 + erf(z / Math.SQRT2))
}

function erf(x: number) {
  const s = Math.sign(x)
  const ax = Math.abs(x)
  const t = 1 / (1 + 0.3275911 * ax)
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t + 0.254829592) *
      t *
      Math.exp(-ax * ax)
  return s * y
}

/** 挑 3 条「和这张星图最贴合」的答案，作为结果页的引用 */
function pickEvidence(answers: Answers, z: Record<Axis, number>) {
  const scored: { score: number; echo: string; question: string }[] = []

  for (const q of QUESTIONS) {
    const picked = answers[q.id]
    if (!picked) continue
    const opt = q.options.find((o) => o.id === picked)
    if (!opt) continue

    let s = 0
    for (const a of AXES) s += (opt.w[a] ?? 0) * z[a]
    scored.push({ score: s, echo: opt.echo, question: q.text })
  }

  scored.sort((a, b) => b.score - a.score)

  const out: typeof scored = []
  const seen = new Set<string>()
  for (const item of scored) {
    if (seen.has(item.question)) continue
    seen.add(item.question)
    out.push(item)
    if (out.length === 3) break
  }
  return out.map(({ echo, question }) => ({ echo, question }))
}

/** 可复现的编号，同一份答案永远读出同一张星图 */
export function serialFor(answers: Answers): string {
  const payload = Object.keys(answers)
    .sort()
    .map((k) => `${k}:${answers[k]}`)
    .join('|')

  let h = 2166136261
  for (let i = 0; i < payload.length; i++) {
    h ^= payload.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return String(Math.abs(h) % 1000).padStart(3, '0')
}

export function careerFor(id: string): Career {
  return CAREERS_BY_ID[id] ?? CAREERS[0]
}

export function questionFor(id: string) {
  return QUESTIONS_BY_ID[id]
}

/**
 * 把 {name} / {he} 占位换成真实称呼。
 * 没填名字时用性别代词，避免一段里反复出现「宝宝」。
 */
export function fill(
  tpl: string,
  opts: { name?: string; gender?: 'boy' | 'girl' | 'none' },
): string {
  const name = (opts.name || '').trim()
  // 全程用中性称呼，避免预设性别
  return tpl.replace(/\{name\}/g, name || 'TA').replace(/\{he\}/g, 'TA')
}
