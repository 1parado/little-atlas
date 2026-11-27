import type { Axis, Baby, Career } from '../data/types'
import { AXIS_META } from './scoring'
import { ageText, seasonOf, termOf } from './birth'

const W = 1080
const H = 1440
const PAD = 92

const SERIF = '"Songti SC", "Source Han Serif SC", "Noto Serif CJK SC", "SimSun", serif'
const SANS = '"PingFang SC", "Microsoft YaHei", "HarmonyOS Sans SC", sans-serif'
const NUM = '"Space Grotesk", "Segoe UI", sans-serif'

const PORCELAIN = '#F7F3EC'
const INK = '#1A1B22'
const INK_SOFT = 'rgba(26,27,34,0.56)'
const INK_DIM = 'rgba(26,27,34,0.32)'
const RULE = 'rgba(26,27,34,0.12)'

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function spacedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  spacing: number,
  align: 'left' | 'center' | 'right' = 'left',
) {
  const chars = Array.from(text)
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cx, y)
    cx += widths[i] + spacing
  }
  return total
}

function wrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const lines: string[] = []
  let line = ''
  for (const ch of Array.from(text)) {
    const test = line + ch
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = ch
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

export interface PosterInput {
  baby: Baby
  career: Career
  match: number
  serial: string
  lights: Record<Axis, number>
  lead: string
  scene: string
  /** 当前职业的插画，加载失败时为 null，海报仍可正常生成 */
  art?: HTMLImageElement | null
}

/** 在 1080×1440 上绘制海报：瓷白纸面 + 细刻度 + 星座 + 宋体书名 */
export function drawPoster(canvas: HTMLCanvasElement, data: PosterInput) {
  const dpr = 1
  canvas.width = W * dpr
  canvas.height = H * dpr
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(dpr, dpr)

  const { baby, career, match, serial, lights, lead, art } = data
  const name = baby.name.trim() || '宝宝'

  // ---- 纸面 ----
  ctx.fillStyle = PORCELAIN
  ctx.fillRect(0, 0, W, H)

  // 极淡的暖光
  const glow = ctx.createRadialGradient(W * 0.5, 300, 0, W * 0.5, 300, 720)
  glow.addColorStop(0, hexA(career.accent, 0.14))
  glow.addColorStop(1, hexA(career.accent, 0))
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, 860)

  // 四角的坐标刻度
  ctx.strokeStyle = RULE
  ctx.lineWidth = 2
  for (const [cx, cy] of [
    [PAD, PAD],
    [W - PAD, PAD],
    [PAD, H - PAD],
    [W - PAD, H - PAD],
  ]) {
    ctx.beginPath()
    ctx.moveTo(cx - 14, cy)
    ctx.lineTo(cx + 14, cy)
    ctx.moveTo(cx, cy - 14)
    ctx.lineTo(cx, cy + 14)
    ctx.stroke()
  }

  // ---- 页眉 ----
  ctx.fillStyle = INK_DIM
  ctx.font = `500 22px ${NUM}`
  ctx.textBaseline = 'alphabetic'
  spacedText(ctx, 'LITTLE ATLAS', PAD, PAD + 8, 5)
  ctx.textAlign = 'right'
  ctx.fillText(`No. ${serial}`, W - PAD, PAD + 8)
  ctx.textAlign = 'left'

  // ---- 星座 ----
  drawConstellation(ctx, career, W / 2, 232, 175, match)

  // ---- 职业插画 ----
  const artW = 624
  const artH = 390
  const artX = (W - artW) / 2
  const artY = 350
  if (art) {
    ctx.save()
    roundRect(ctx, artX, artY, artW, artH, 14)
    ctx.clip()
    const ar = art.width / art.height
    const target = artW / artH
    let sx = 0
    let sy = 0
    let sw = art.width
    let sh = art.height
    if (ar > target) {
      sw = art.height * target
      sx = (art.width - sw) / 2
    } else {
      sh = art.width / target
      sy = (art.height - sh) / 2
    }
    ctx.drawImage(art, sx, sy, sw, sh, artX, artY, artW, artH)
    ctx.restore()
  } else {
    ctx.fillStyle = hexA(career.accent, 0.08)
    roundRect(ctx, artX, artY, artW, artH, 14)
    ctx.fill()
  }

  // ---- 职业名 ----
  ctx.fillStyle = INK
  ctx.font = `600 84px ${SERIF}`
  ctx.textAlign = 'center'
  const nameWidth = spacedText(ctx, career.name, W / 2, 846, 16, 'center')
  void nameWidth

  ctx.fillStyle = hexA(career.accent, 0.95)
  ctx.font = `500 24px ${NUM}`
  spacedText(ctx, career.en.toUpperCase(), W / 2, 890, 8, 'center')

  ctx.fillStyle = INK_SOFT
  ctx.font = `300 32px ${SERIF}`
  ctx.fillText(career.tagline, W / 2, 936)

  // ---- 一句话 ----
  ctx.fillStyle = 'rgba(26,27,34,0.72)'
  ctx.font = `400 29px ${SANS}`
  const body = wrap(ctx, lead.replace(/\n/g, ''), W - PAD * 2 - 40)
  let y = 980
  for (const line of body.slice(0, 2)) {
    ctx.fillText(line, W / 2, y)
    y += 44
  }

  // ---- 四束光 ----
  const lightsTop = 1120
  ctx.strokeStyle = RULE
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.moveTo(PAD, lightsTop - 26)
  ctx.lineTo(W - PAD, lightsTop - 26)
  ctx.stroke()

  const cols: Axis[] = ['q', 'o', 'c', 's']
  const colW = (W - PAD * 2) / 4
  cols.forEach((a, i) => {
    const cx = PAD + colW * i
    ctx.textAlign = 'left'
    ctx.fillStyle = INK_DIM
    ctx.font = `500 20px ${SANS}`
    spacedText(ctx, AXIS_META[a].name, cx, lightsTop + 8, 3)

    ctx.fillStyle = INK
    ctx.font = `500 34px ${NUM}`
    ctx.fillText(String(lights[a]), cx, lightsTop + 52)

    // 细条
    const barW = colW - 34
    ctx.fillStyle = 'rgba(26,27,34,0.1)'
    roundRect(ctx, cx, lightsTop + 70, barW, 4, 2)
    ctx.fill()
    ctx.fillStyle = hexA(career.accent, 0.85)
    roundRect(ctx, cx, lightsTop + 70, (barW * lights[a]) / 100, 4, 2)
    ctx.fill()
  })

  // ---- 页脚 ----
  ctx.textAlign = 'left'
  ctx.strokeStyle = RULE
  ctx.beginPath()
  ctx.moveTo(PAD, H - 240)
  ctx.lineTo(W - PAD, H - 240)
  ctx.stroke()

  ctx.fillStyle = INK
  ctx.font = `400 28px ${SERIF}`
  const term = termOf(baby.month)
  spacedText(
    ctx,
    `${name} · ${ageText(baby.year, baby.month)} · 生于${term.name}之后`,
    PAD,
    H - 186,
    2,
  )

  ctx.fillStyle = INK_DIM
  ctx.font = `400 22px ${SANS}`
  spacedText(ctx, `契合 ${match}%  ·  ${seasonOf(baby.month)}`, PAD, H - 146, 1.5)

  // 伪二维码位（真实上线时替换为小程序码）
  const qr = 96
  const qx = W - PAD - qr
  const qy = H - 200
  ctx.strokeStyle = 'rgba(26,27,34,0.2)'
  ctx.lineWidth = 2
  roundRect(ctx, qx, qy, qr, qr, 10)
  ctx.stroke()
  ctx.fillStyle = 'rgba(26,27,34,0.18)'
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if ((r * 4 + c) % 3 === 0) {
        ctx.fillRect(qx + 16 + c * 17, qy + 16 + r * 17, 11, 11)
      }
    }
  }
}

function drawConstellation(
  ctx: CanvasRenderingContext2D,
  career: Career,
  cx: number,
  cy: number,
  size: number,
  match: number,
) {
  const pts = career.stars.map(([x, y]) => {
    const dx = (x - 50) / 50
    const dy = (y - 50) / 50
    return [cx + dx * size * 0.44, cy + dy * size * 0.44] as [number, number]
  })

  // 外环
  ctx.strokeStyle = 'rgba(26,27,34,0.12)'
  ctx.lineWidth = 1.5
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2)
  ctx.stroke()

  // 匹配度弧
  ctx.strokeStyle = career.accent
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.5, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * match) / 100)
  ctx.stroke()
  ctx.lineCap = 'butt'

  // 刻度
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2
    const r1 = size * 0.5 + 14
    const r2 = size * 0.5 + (i % 5 === 0 ? 26 : 20)
    ctx.strokeStyle = i % 5 === 0 ? 'rgba(26,27,34,0.22)' : 'rgba(26,27,34,0.1)'
    ctx.lineWidth = i % 5 === 0 ? 2 : 1
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2)
    ctx.stroke()
  }

  // 光晕
  const halo = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * 0.5)
  halo.addColorStop(0, hexA(career.accent, 0.3))
  halo.addColorStop(0.6, hexA(career.accent, 0.06))
  halo.addColorStop(1, hexA(career.accent, 0))
  ctx.fillStyle = halo
  ctx.beginPath()
  ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2)
  ctx.fill()

  // 连线
  ctx.strokeStyle = hexA(career.accent, 0.75)
  ctx.lineWidth = 2
  for (const [a, b] of career.links) {
    const A = pts[a]
    const B = pts[b]
    if (!A || !B) return
    ctx.beginPath()
    ctx.moveTo(A[0], A[1])
    ctx.lineTo(B[0], B[1])
    ctx.stroke()
  }

  // 星点
  pts.forEach(([x, y], i) => {
    ctx.fillStyle = hexA(career.accent, 0.25)
    ctx.beginPath()
    ctx.arc(x, y, 14, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = INK
    ctx.beginPath()
    ctx.arc(x, y, i % 3 === 0 ? 6 : 4, 0, Math.PI * 2)
    ctx.fill()
  })
}

function hexA(hex: string, a: number) {
  const h = hex.replace('#', '')
  const v = h.length === 3 ? h.split('').map((c) => c + c).join('') : h
  const r = parseInt(v.slice(0, 2), 16)
  const g = parseInt(v.slice(2, 4), 16)
  const b = parseInt(v.slice(4, 6), 16)
  return `rgba(${r},${g},${b},${a})`
}

/** 等字体就绪再画，避免宋体回退成黑体 */
export async function withFonts(fn: () => void) {
  try {
    await document.fonts.ready
  } catch {
    /* 字体 API 不可用时直接画 */
  }
  fn()
}
