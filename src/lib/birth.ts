/** 节气（近似，公历固定日期，足够用于文案） */
const TERMS: { name: string; m: number; d: number; poem: string }[] = [
  { name: '小寒', m: 1, d: 5, poem: '冬天最冷的时候' },
  { name: '大寒', m: 1, d: 20, poem: '一年里最后的冷' },
  { name: '立春', m: 2, d: 4, poem: '春天刚刚开始' },
  { name: '雨水', m: 2, d: 19, poem: '雨开始变多' },
  { name: '惊蛰', m: 3, d: 5, poem: '虫子醒了，春天真的来了' },
  { name: '春分', m: 3, d: 20, poem: '白天和黑夜一样长' },
  { name: '清明', m: 4, d: 4, poem: '天清地明，草木最绿' },
  { name: '谷雨', m: 4, d: 20, poem: '春雨把种子叫醒' },
  { name: '立夏', m: 5, d: 5, poem: '夏天开始的这一天' },
  { name: '小满', m: 5, d: 21, poem: '麦子微微鼓起来' },
  { name: '芒种', m: 6, d: 5, poem: '有芒的麦子要收了' },
  { name: '夏至', m: 6, d: 21, poem: '一年里白天最长' },
  { name: '小暑', m: 7, d: 7, poem: '热开始了' },
  { name: '大暑', m: 7, d: 22, poem: '一年里最热' },
  { name: '立秋', m: 8, d: 7, poem: '秋天刚露头' },
  { name: '处暑', m: 8, d: 23, poem: '暑气要过去了' },
  { name: '白露', m: 9, d: 7, poem: '早上开始有露水' },
  { name: '秋分', m: 9, d: 23, poem: '白天和黑夜又一样长' },
  { name: '寒露', m: 10, d: 8, poem: '露水开始发凉' },
  { name: '霜降', m: 10, d: 23, poem: '第一场霜要来了' },
  { name: '立冬', m: 11, d: 7, poem: '冬天从这天开始' },
  { name: '小雪', m: 11, d: 22, poem: '天要下第一场雪' },
  { name: '大雪', m: 12, d: 7, poem: '雪开始落下来了' },
  { name: '冬至', m: 12, d: 22, poem: '一年里夜最长' },
]

export function termOf(month: number, day = 15): { name: string; poem: string } {
  let found = TERMS[0]
  for (const t of TERMS) {
    if (t.m < month || (t.m === month && t.d <= day)) found = t
    else break
  }
  if (month === 1 && day < 5) found = TERMS[23]
  return { name: found.name, poem: found.poem }
}

export function monthsBetween(year: number, month: number, now = new Date()): number {
  return Math.max(0, (now.getFullYear() - year) * 12 + (now.getMonth() + 1 - month))
}

export function ageText(year: number, month: number, now = new Date()): string {
  const total = monthsBetween(year, month, now)
  if (total < 1) return '刚出生不久'
  if (total < 24) return `${total} 个月大`
  const y = Math.floor(total / 12)
  const m = total % 12
  if (m === 0) return `${y} 岁`
  return `${y} 岁 ${m} 个月`
}

/** 以节气为界：立春 / 立夏 / 立秋 / 立冬 */
export function seasonOf(month: number): string {
  if (month >= 2 && month <= 4) return '春天出生'
  if (month >= 5 && month <= 7) return '夏天出生'
  if (month >= 8 && month <= 10) return '秋天出生'
  return '冬天出生'
}

export const YEAR_RANGE = (() => {
  const out: number[] = []
  for (let y = 2030; y >= 2010; y--) out.push(y)
  return out
})()
