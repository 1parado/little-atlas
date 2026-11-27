import { useMemo } from 'react'

/** 夜穹：极光 + 噪点 + 稀疏星点。纯 CSS 动画，只动 transform/opacity。 */
export function Aurora() {
  const stars = useMemo(() => {
    const out: { x: number; y: number; d: number; s: number; o: number }[] = []
    let seed = 20241015
    const rnd = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }
    for (let i = 0; i < 46; i++) {
      out.push({
        x: rnd() * 100,
        y: rnd() * 100,
        d: 3 + rnd() * 7,
        s: 0.6 + rnd() * 1.4,
        o: 0.2 + rnd() * 0.5,
      })
    }
    return out
  }, [])

  return (
    <div className="aurora" aria-hidden="true">
      <div className="aura aura-1" />
      <div className="aura aura-2" />
      <div className="aura aura-3" />
      <div className="aura aura-4" />
      <div className="stars">
        {stars.map((s, i) => (
          <span
            key={i}
            className="star"
            style={{
              left: `${s.x}%`,
              top: `${s.y}%`,
              width: s.s,
              height: s.s,
              opacity: s.o,
              animationDelay: `${s.d}s`,
              animationDuration: `${4 + (i % 5)}s`,
            }}
          />
        ))}
      </div>
      <div className="grain" />
    </div>
  )
}
