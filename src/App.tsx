import { AnimatePresence, motion } from 'framer-motion'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Aurora } from './components/Aurora'
import { Lightbox, type LightboxItem } from './components/Lightbox'
import { GyroPrompt } from './components/TiltLayer'
import { QUESTIONS } from './data/questions'
import type { Answers, Baby } from './data/types'
import { score } from './lib/scoring'
import { load, save } from './lib/storage'
import { Entrance } from './screens/Entrance'
import { Profile } from './screens/Profile'
import { Quiz } from './screens/Quiz'

// 非首屏 screen 代码分割：首包只含星门/资料/答题，其余按需加载
const Breathing = lazy(() => import('./screens/Breathing').then(m => ({ default: m.Breathing })))
const Analyzing = lazy(() => import('./screens/Analyzing').then(m => ({ default: m.Analyzing })))
const Result = lazy(() => import('./screens/Result').then(m => ({ default: m.Result })))
const Poster = lazy(() => import('./screens/Poster').then(m => ({ default: m.Poster })))
const Atlas = lazy(() => import('./screens/Atlas').then(m => ({ default: m.Atlas })))

type Phase =
  | 'entrance'
  | 'profile'
  | 'quiz'
  | 'breathing'
  | 'analyzing'
  | 'result'
  | 'atlas'
  | 'poster'

const BREATH_AFTER: Record<number, { key: number; line: string; sub: string }> = {
  4: {
    key: 4,
    line: '不用急着要一个答案。TA还在长。',
    sub: '你已经看了TA很多次，才答得出刚才那些。',
  },
  8: {
    key: 8,
    line: '你刚刚说的每一句，都是你看见TA的证据。',
    sub: '还剩最后四题。',
  },
}

export default function App() {
  const saved = useMemo(() => load(), [])

  const [phase, setPhase] = useState<Phase>('entrance')
  const [baby, setBaby] = useState<Baby | null>(saved?.baby ?? null)
  const [answers, setAnswers] = useState<Answers>(saved?.answers ?? {})
  const [index, setIndex] = useState(() => {
    const done = QUESTIONS.findIndex((q) => !(saved?.answers ?? {})[q.id])
    return done === -1 ? 0 : done
  })
  const [breathKey, setBreathKey] = useState<number | null>(null)
  const [lightbox, setLightbox] = useState<LightboxItem | null>(null)

  const answered = QUESTIONS.filter((q) => answers[q.id]).length
  const done = answered === QUESTIONS.length
  const result = useMemo(() => (done && baby ? score(answers) : null), [done, answers, baby])

  const isLight = phase === 'result' || phase === 'atlas' || phase === 'poster'

  useEffect(() => {
    save({ baby, answers, step: phase })
  }, [baby, answers, phase])

  // 灯箱打开时锁住背景滚动
  useEffect(() => {
    document.body.style.overflow = lightbox ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [lightbox])

  const beginQuiz = useCallback(() => {
    const first = QUESTIONS.findIndex((q) => !answers[q.id])
    if (first === -1 && baby) {
      setPhase('analyzing')
      return
    }
    setIndex(first === -1 ? 0 : first)
    setPhase('quiz')
  }, [answers, baby])

  const pick = useCallback(
    (qid: string, oid: string) => {
      setAnswers((prev) => ({ ...prev, [qid]: oid }))
    },
    [],
  )

  const next = useCallback(() => {
    const here = index + 1
    if (here >= QUESTIONS.length) {
      setPhase('analyzing')
      return
    }
    setIndex(here)
    const breath = BREATH_AFTER[here]
    if (breath) {
      setBreathKey(breath.key)
      setPhase('breathing')
    }
  }, [index])

  const back = useCallback(() => {
    if (index === 0) {
      setPhase('profile')
      return
    }
    setIndex(index - 1)
  }, [index])

  const afterBreath = useCallback(() => {
    setPhase('quiz')
  }, [])

  const restart = useCallback(() => {
    setAnswers({})
    setIndex(0)
    setPhase('profile')
  }, [])

  return (
    <div className="app" data-theme={isLight ? 'porcelain' : 'night'}>
      <Aurora />
      <GyroPrompt />

      <AnimatePresence mode="wait" initial={false}>
        <Suspense fallback={<Page><div className="screen-loading" aria-label="加载中" /></Page>}>
        {phase === 'entrance' && (
          <Page key="entrance">
            <Entrance
              hasProgress={answered > 0}
              answered={answered}
              onStart={() => setPhase('profile')}
              onResume={beginQuiz}
              onExample={() => setPhase('atlas')}
            />
          </Page>
        )}

        {phase === 'profile' && (
          <Page key="profile">
            <Profile
              initial={baby}
              onBack={() => setPhase('entrance')}
              onSubmit={(b) => {
                setBaby(b)
                beginQuiz()
              }}
            />
          </Page>
        )}

        {phase === 'quiz' && (
          <Page key={`quiz-${index}`} variant="card">
            <Quiz
              index={index}
              total={QUESTIONS.length}
              answers={answers}
              onPick={pick}
              onNext={next}
              onBack={back}
              canNext={!!answers[QUESTIONS[index].id]}
            />
          </Page>
        )}

        {phase === 'breathing' && breathKey !== null && (
          <Page key={`breath-${breathKey}`}>
            <Breathing
              line={BREATH_AFTER[breathKey].line}
              sub={BREATH_AFTER[breathKey].sub}
              onDone={afterBreath}
            />
          </Page>
        )}

        {phase === 'analyzing' && (
          <Page key="analyzing">
            <Analyzing
              name={baby?.name ?? ''}
              onDone={() => setPhase('result')}
            />
          </Page>
        )}

        {phase === 'result' && result && (
          <Page key="result">
            <Result
              baby={baby!}
              result={result}
              onLightbox={setLightbox}
              onRestart={restart}
              onAtlas={() => setPhase('atlas')}
              onPoster={() => setPhase('poster')}
            />
          </Page>
        )}

        {phase === 'poster' && result && (
          <Page key="poster">
            <Poster baby={baby!} result={result} onBack={() => setPhase('result')} />
          </Page>
        )}

        {phase === 'atlas' && (
          <Page key="atlas">
            <Atlas
              onBack={() => setPhase(result ? 'result' : 'entrance')}
              onLightbox={setLightbox}
            />
          </Page>
        )}
        </Suspense>
      </AnimatePresence>

      <Lightbox item={lightbox} onClose={() => setLightbox(null)} />
    </div>
  )
}

/** 页面容器：每屏统一一段「镜头推进」的进出 */
function Page({
  children,
  variant,
}: {
  children: React.ReactNode
  variant?: 'card'
}) {
  return (
    <motion.div
      className="scroll"
      initial={{ opacity: 0, y: variant === 'card' ? 10 : 0, filter: 'blur(8px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      exit={{ opacity: 0, y: variant === 'card' ? -8 : 0, filter: 'blur(6px)' }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
