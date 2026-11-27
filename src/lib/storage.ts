import type { Answers, Baby } from '../data/types'

const KEY = 'little-atlas:v1'

export interface Saved {
  baby: Baby | null
  answers: Answers
  step?: string
}

export function load(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Saved
    if (!parsed || typeof parsed !== 'object') return null
    return { baby: parsed.baby ?? null, answers: parsed.answers ?? {}, step: parsed.step }
  } catch {
    return null
  }
}

export function save(data: Saved) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data))
  } catch {
    /* 隐私模式下不可写，静默降级为不续玩 */
  }
}

export function clear() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* noop */
  }
}
