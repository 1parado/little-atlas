import { useEffect, useRef, useState } from 'react'
import type { Baby } from '../data/types'
import { assetUrl } from '../lib/asset'
import { drawPoster, withFonts } from '../lib/poster'
import { fill, type ScoreResult } from '../lib/scoring'

export function Poster({
  baby,
  result,
  onBack,
}: {
  baby: Baby
  result: ScoreResult
  onBack: () => void
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [url, setUrl] = useState<string | null>(null)
  const [downloading, setDownloading] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let dead = false

    withFonts(() => {
      if (dead) return
      const src = assetUrl(result.career.art.src)
      const img = new Image()
      img.crossOrigin = 'anonymous'
      img.decoding = 'async'
      const draw = (art: HTMLImageElement | null) => {
        if (dead) return
        drawPoster(canvas, {
          baby,
          career: result.career,
          match: result.match,
          serial: result.serial,
          lights: result.lights,
          lead: fill(result.career.lead, { name: baby.name, gender: baby.gender }),
          scene: fill(result.career.scene, { name: baby.name, gender: baby.gender }),
          art,
        })
        canvas.toBlob((blob) => {
          if (!blob || dead) return
          setUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev)
            return URL.createObjectURL(blob)
          })
        }, 'image/png')
      }

      img.onload = () => draw(img)
      img.onerror = () => draw(null)
      img.src = src
      if (img.complete && img.naturalWidth > 0) draw(img)
    })

    return () => {
      dead = true
    }
  }, [baby, result])

  useEffect(
    () => () => {
      if (url) URL.revokeObjectURL(url)
    },
    [url],
  )

  const fileName = `小小星图-${baby.name.trim() || '宝宝'}-${result.career.name}.png`

  const download = () => {
    if (!url) return
    setDownloading(true)
    const a = document.createElement('a')
    a.href = url
    a.download = fileName
    document.body.appendChild(a)
    a.click()
    a.remove()
    window.setTimeout(() => setDownloading(false), 900)
  }

  return (
    <div className="screen">
      <div className="screen-inner">
        <div className="topbar">
          <button className="iconbtn" onClick={onBack} aria-label="返回结果">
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
          <span className="tiny">share · 3:4</span>
        </div>

        <div className="poster-wrap">
          <div className="poster-frame">
            {url ? (
              <img src={url} alt={`${baby.name || '宝宝'}的星图海报`} />
            ) : (
              <div style={{ aspectRatio: '3 / 4', background: 'rgba(255,255,255,0.04)' }} />
            )}
          </div>

          <p className="poster-hint">
            长按图片可以直接保存
            <br />
            也可以点下面的按钮下载
          </p>

          <div style={{ width: 'min(88vw, 380px)' }}>
            <button className="btn btn-primary btn-wide" onClick={download} disabled={!url}>
              {downloading ? '已开始下载' : '保存这张星图'}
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
          </div>

          <canvas ref={canvasRef} style={{ display: 'none' }} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
