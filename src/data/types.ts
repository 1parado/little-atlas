export type Axis = 'q' | 'o' | 'c' | 's'

export type Weights = Partial<Record<Axis, number>>

export interface Option {
  id: string
  text: string
  /** 第三视角的短句，结果页会把它当作「你看见的他」引用出来 */
  echo: string
  w: Weights
}

export interface Question {
  id: string
  topic: string
  text: string
  options: Option[]
}

export type Gender = 'boy' | 'girl' | 'none'

export interface Baby {
  name: string
  gender: Gender
  year: number
  month: number
}

export type Answers = Record<string, string>

export interface ArtSpec {
  src: string
  alt: string
  caption: string
  /** 交给生图工具的一句话画面描述 */
  brief: string
}

export interface Career {
  id: string
  name: string
  en: string
  tagline: string
  /**
   * 该职业在四轴 z 空间里的原型中心 [q,o,c,s]。
   * 由「一份真的能答出来的答案」校准过，保证每个职业都可达。
   */
  center: [number, number, number, number]
  /** 用 {name} / {he} 占位 */
  lead: string
  evidenceIntro: string
  scene: string
  todos: string[]
  parallel: [string, string]
  stars: [number, number][]
  links: [number, number][]
  accent: string
  art: ArtSpec
}
