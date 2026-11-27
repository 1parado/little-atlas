/**
 * 陀螺仪 → 归一化倾斜量 { x, y } ∈ [-1, 1]
 *
 * - 单例监听 deviceorientation，所有组件共享一份数据
 * - iOS 13+ 必须在用户手势里 requestPermission()
 * - 启用瞬间锁定当前姿态为基准，之后只响应「相对变化」
 * - 每帧合并一次（rAF），避免每个传感器事件都驱动一次重绘
 * - 2.2s 拿不到数据就判定为无传感器，安静降级
 */

const MAX_DEG = 8
const EMA = 0.28
const CURVE = 0.75
const SENSOR_TIMEOUT = 2200

type Tilt = { x: number; y: number }
type Status = 'idle' | 'pending' | 'active' | 'denied' | 'unsupported' | 'no-sensor'

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const shape = (v: number) => {
  const a = Math.min(1, Math.abs(v))
  return Math.sign(v) * Math.pow(a, CURVE)
}

const tiltSubs = new Set<(t: Tilt) => void>()
const statusSubs = new Set<(s: Status) => void>()

const st = {
  listening: false,
  enabled: false,
  status: 'idle' as Status,
  baseline: null as { beta: number; gamma: number } | null,
  smooth: { beta: 0, gamma: 0 },
  gotData: false,
}

let sensorTimer = 0
let rafId = 0
let raw: { beta: number; gamma: number } | null = null

function emitStatus() {
  for (const fn of statusSubs) {
    try {
      fn(st.status)
    } catch {
      /* 单个订阅者出错不影响其它 */
    }
  }
}

function emitTilt(t: Tilt) {
  for (const fn of tiltSubs) {
    try {
      fn(t)
    } catch {
      /* 同上 */
    }
  }
}

function flush() {
  rafId = 0
  if (!st.enabled || !raw || !st.baseline) return
  const db = raw.beta - st.baseline.beta
  const dg = raw.gamma - st.baseline.gamma
  st.smooth.beta += (db - st.smooth.beta) * EMA
  st.smooth.gamma += (dg - st.smooth.gamma) * EMA
  emitTilt({
    x: shape(clamp(st.smooth.gamma / MAX_DEG, -1, 1)),
    y: shape(clamp(st.smooth.beta / MAX_DEG, -1, 1)),
  })
}

function onOrient(e: DeviceOrientationEvent) {
  if (!st.enabled) return
  if (typeof e.beta !== 'number' || typeof e.gamma !== 'number') return

  // 基准必须同步锁定，否则首帧差值会被抹成 0
  if (!st.baseline) st.baseline = { beta: e.beta, gamma: e.gamma }
  st.gotData = true

  if (st.status !== 'active') {
    st.status = 'active'
    window.clearTimeout(sensorTimer)
    emitStatus()
  }

  raw = { beta: e.beta, gamma: e.gamma }
  if (!rafId) rafId = requestAnimationFrame(flush)
}

async function enable(): Promise<{ ok: boolean; reason?: string }> {
  if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
    st.status = 'unsupported'
    emitStatus()
    return { ok: false, reason: 'unsupported' }
  }

  type PermFn = () => Promise<PermissionState | 'granted' | 'denied'>
  const req = (DeviceOrientationEvent as unknown as { requestPermission?: PermFn })
    .requestPermission
  if (typeof req === 'function') {
    let res: string
    try {
      res = await req.call(DeviceOrientationEvent)
    } catch {
      res = 'denied'
    }
    if (res !== 'granted') {
      st.status = 'denied'
      emitStatus()
      return { ok: false, reason: res || 'denied' }
    }
  }

  if (!st.listening) {
    window.addEventListener('deviceorientation', onOrient, true)
    st.listening = true
  }

  st.enabled = true
  st.baseline = null
  st.smooth.beta = 0
  st.smooth.gamma = 0
  st.gotData = false
  st.status = 'pending'
  emitStatus()

  window.clearTimeout(sensorTimer)
  sensorTimer = window.setTimeout(() => {
    if (st.enabled && !st.gotData) {
      st.enabled = false
      st.status = 'no-sensor'
      emitTilt({ x: 0, y: 0 })
      emitStatus()
    }
  }, SENSOR_TIMEOUT)

  return { ok: true }
}

function disable() {
  st.enabled = false
  window.clearTimeout(sensorTimer)
  if (rafId) {
    cancelAnimationFrame(rafId)
    rafId = 0
  }
  raw = null
  st.status = 'idle'
  emitTilt({ x: 0, y: 0 })
  emitStatus()
}

/** 以当前姿态为新的正前方 */
function recalibrate() {
  st.baseline = null
  st.smooth.beta = 0
  st.smooth.gamma = 0
  emitTilt({ x: 0, y: 0 })
}

export const gyro = {
  get supported() {
    return typeof window !== 'undefined' && 'DeviceOrientationEvent' in window
  },
  get enabled() {
    return st.enabled
  },
  get status() {
    return st.status
  },
  get tilt(): Tilt {
    return {
      x: shape(clamp(st.smooth.gamma / MAX_DEG, -1, 1)),
      y: shape(clamp(st.smooth.beta / MAX_DEG, -1, 1)),
    }
  },
  subscribe(fn: (t: Tilt) => void) {
    tiltSubs.add(fn)
    return () => tiltSubs.delete(fn)
  },
  onStatus(fn: (s: Status) => void) {
    statusSubs.add(fn)
    fn(st.status)
    return () => statusSubs.delete(fn)
  },
  enable,
  disable,
  recalibrate,
}

export type { Status as GyroStatus, Tilt as GyroTilt }
