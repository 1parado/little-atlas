import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const ART_DIR = join(ROOT, 'public', 'art')
const WIDTHS = [640, 960, 1600]
const FORMATS = [
  { ext: 'webp', quality: 80 },
  { ext: 'avif', quality: 45 },
]

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) return walk(full)
    return /\.jpe?g$/i.test(entry.name) ? [full] : []
  })
}

function makeVariant(input, width, format) {
  const stem = input.replace(/\.jpe?g$/i, '')
  const output = `${stem}-${width}.${format.ext}`
  if (existsSync(output) && statSync(output).mtimeMs >= statSync(input).mtimeMs) return output
  execFileSync('magick', [input, '-resize', `${width}x`, '-quality', String(format.quality), output], {
    stdio: 'inherit',
  })
  return output
}

if (!existsSync(ART_DIR)) {
  console.error(`找不到图片目录：${ART_DIR}`)
  process.exit(1)
}

const inputs = walk(ART_DIR)
console.log(`找到 ${inputs.length} 张原图，开始生成 ${inputs.length * WIDTHS.length * FORMATS.length} 个变体`)

let totalBefore = 0
let totalAfter = 0

for (const input of inputs) {
  totalBefore += statSync(input).size
  for (const width of WIDTHS) {
    for (const format of FORMATS) {
      totalAfter += statSync(makeVariant(input, width, format)).size
    }
  }
  console.log(`  ${relative(ART_DIR, input)} 完成`)
}

console.log(`原图合计 ${(totalBefore / 1024 / 1024).toFixed(2)} MB`)
console.log(`变体合计 ${(totalAfter / 1024 / 1024).toFixed(2)} MB（全部尺寸/格式之和，不是单次下载量）`)
