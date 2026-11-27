import type { Question } from './types'

/**
 * 12 道题，全部是妈妈亲眼见过的场景。
 * 每个选项给 1–3 个维度加减权；echo 是结果页会引用的话，用第三人称写。
 */
export const QUESTIONS: Question[] = [
  {
    id: 'q01',
    topic: '关于TA的第一眼',
    text: '玩具堆里，TA最先伸手的是哪一个？',
    options: [
      {
        id: 'q01a',
        text: '会发光、会响的那一个',
        echo: 'TA先被会动、会响的东西吸住',
        w: { s: 1, o: -0.3 },
      },
      {
        id: 'q01b',
        text: '能拆开、能拼起来的那一个',
        echo: 'TA会先研究它是怎么拼上的',
        w: { q: 0.8, o: 0.5 },
      },
      {
        id: 'q01c',
        text: '毛茸茸、抱着不放的那一个',
        echo: 'TA要的是一个能一直抱着的伴',
        w: { c: 0.8, q: -0.5 },
      },
    ],
  },
  {
    id: 'q02',
    topic: '关于掉了的东西',
    text: '东西掉到地上，TA会——',
    options: [
      {
        id: 'q02a',
        text: '头都不低，继续玩自己的',
        echo: 'TA的注意力很少被掉下去的东西带走',
        w: { q: -0.6, c: -0.5 },
      },
      {
        id: 'q02b',
        text: '低头去找，找不到会哼',
        echo: 'TA会为一个不见了的东西较真',
        w: { q: 0.7, o: 0.4 },
      },
      {
        id: 'q02c',
        text: '抬头看你，等着你去捡',
        echo: 'TA知道，有一个人在',
        w: { c: 1 },
      },
    ],
  },
  {
    id: 'q03',
    topic: '关于那本书',
    text: '给TA一本新绘本，TA先——',
    options: [
      {
        id: 'q03a',
        text: '一页一页，从头翻到尾',
        echo: 'TA要先知道这本书有几页',
        w: { o: 0.9, c: -0.3 },
      },
      {
        id: 'q03b',
        text: '抠、撕、咬、翻来覆去',
        echo: '书在TA手里，先是那个手感',
        w: { s: 1, q: 0.3 },
      },
      {
        id: 'q03c',
        text: '举起来，指着图让你讲',
        echo: 'TA要的不是书，是你跟TA一起看',
        w: { c: 0.9, s: -0.5 },
      },
    ],
  },
  {
    id: 'q04',
    topic: '关于你在不在',
    text: '玩的时候，TA更像——',
    options: [
      {
        id: 'q04a',
        text: '自己玩自己的，很久不来找你',
        echo: 'TA可以一个人待在自己的世界里很久',
        w: { c: -1, o: 0.3 },
      },
      {
        id: 'q04b',
        text: '一定要你在旁边坐着',
        echo: '好不好玩，取决于你在不在',
        w: { c: 1 },
      },
      {
        id: 'q04c',
        text: '自己玩，但隔一会儿回头看你',
        echo: 'TA自己走两步，再回头确认你还在',
        w: { c: 0.5, q: 0.3 },
      },
    ],
  },
  {
    id: 'q05',
    topic: '关于积木',
    text: 'TA搭积木的方式是——',
    options: [
      {
        id: 'q05a',
        text: '一层层往上搭，塌了就重来',
        echo: '塌了TA不哭，只是重新开始',
        w: { o: 1, q: 0.5 },
      },
      {
        id: 'q05b',
        text: '排成一条长长的队',
        echo: 'TA喜欢把它们一个挨一个排好',
        w: { o: 1, c: -0.6 },
      },
      {
        id: 'q05c',
        text: '随手一推，看它们怎么倒',
        echo: 'TA更想看它是怎么塌的',
        w: { q: 0.9, o: -0.8 },
      },
    ],
  },
  {
    id: 'q06',
    topic: '关于没见过的东西',
    text: '遇到没见过的东西，TA——',
    options: [
      {
        id: 'q06a',
        text: '先上手，摸一摸、拍一拍',
        echo: 'TA要先摸过，才算认识',
        w: { s: 1, q: 0.6 },
      },
      {
        id: 'q06b',
        text: '站着看很久，不动',
        echo: 'TA先看，看够了才靠近',
        w: { q: 0.5, s: -1 },
      },
      {
        id: 'q06c',
        text: '拉你的手，让你先碰',
        echo: 'TA要你先替TA确认，那是安全的',
        w: { c: 1, s: -0.3 },
      },
    ],
  },
  {
    id: 'q07',
    topic: '关于哭的时候',
    text: 'TA哭的时候，你说的话——',
    options: [
      {
        id: 'q07a',
        text: 'TA听得进去，会停下来看你',
        echo: '你的声音能让TA停下来',
        w: { c: 0.8, s: -0.5 },
      },
      {
        id: 'q07b',
        text: '越说，TA哭得越响',
        echo: '越哄越不对，TA要的是别的',
        w: { s: 1, c: -0.3 },
      },
      {
        id: 'q07c',
        text: '抱起来走两圈就好了',
        echo: 'TA要的是被抱起来，走一走',
        w: { s: 0.7, c: 0.6 },
      },
    ],
  },
  {
    id: 'q08',
    topic: '关于TA的一天',
    text: 'TA每天的日子——',
    options: [
      {
        id: 'q08a',
        text: '差不多是固定的顺序',
        echo: 'TA的一天有一套固定顺序，打乱了会不高兴',
        w: { o: 1 },
      },
      {
        id: 'q08b',
        text: '完全看心情，一天一个样',
        echo: 'TA的每一天都不太一样',
        w: { o: -1, q: 0.3 },
      },
      {
        id: 'q08c',
        text: '有自己的一套，但不能被打乱',
        echo: 'TA有自己的一套规矩，别人不能改',
        w: { o: 0.8, q: 0.4 },
      },
    ],
  },
  {
    id: 'q09',
    topic: '关于TA在意什么',
    text: 'TA更在意——',
    options: [
      {
        id: 'q09a',
        text: '好不好玩',
        echo: '好玩，是TA唯一的判断标准',
        w: { q: 1 },
      },
      {
        id: 'q09b',
        text: '好不好看、对不对',
        echo: '颜色不对、摆歪了，TA会不舒服',
        w: { s: 0.9, o: 0.5 },
      },
      {
        id: 'q09c',
        text: '是谁给TA的',
        echo: '东西是谁给的，比东西本身重要',
        w: { c: 1 },
      },
    ],
  },
  {
    id: 'q10',
    topic: '关于TA一个人',
    text: 'TA一个人能玩多久？',
    options: [
      {
        id: 'q10a',
        text: '十几分钟，自己嘟嘟囔囔',
        echo: 'TA能自己待很久，自己跟自己说话',
        w: { o: 0.5, c: -0.8, q: 0.3 },
      },
      {
        id: 'q10b',
        text: '三分钟就要来找你',
        echo: 'TA的耐心，取决于你是不是在附近',
        w: { c: 1 },
      },
      {
        id: 'q10c',
        text: '看给的是什么',
        echo: '对的东西，TA能玩很久',
        w: { q: 0.6, s: 0.3 },
      },
    ],
  },
  {
    id: 'q11',
    topic: '关于TA学新动作',
    text: '学拍手、学「再见」的时候，TA——',
    options: [
      {
        id: 'q11a',
        text: '看一遍就会',
        echo: 'TA看一眼就会了，不用教第二遍',
        w: { q: 0.6, s: 0.6 },
      },
      {
        id: 'q11b',
        text: '要你手把手带',
        echo: 'TA要你抓着TA的手，一遍一遍来',
        w: { s: 0.8, c: 0.6 },
      },
      {
        id: 'q11c',
        text: '自己偷偷练，练会了才表演',
        echo: 'TA躲在角落练，练好了才肯给你看',
        w: { o: 0.6, c: -0.7, q: 0.3 },
      },
    ],
  },
  {
    id: 'q12',
    topic: '关于长大后',
    text: '如果TA是大人，你猜TA更像——',
    options: [
      {
        id: 'q12a',
        text: '把东西做出来',
        echo: 'TA会是那个把东西真的做出来的人',
        w: { o: 0.7, s: 0.6 },
      },
      {
        id: 'q12b',
        text: '把道理讲明白',
        echo: 'TA会是那个非要说清楚为什么的人',
        w: { q: 0.5, s: -0.8 },
      },
      {
        id: 'q12c',
        text: '把大家聚在一起',
        echo: 'TA会是那个把大家叫到一张桌子上的人',
        w: { c: 1, o: 0.4 },
      },
    ],
  },
]

export const QUESTIONS_BY_ID: Record<string, Question> = Object.fromEntries(
  QUESTIONS.map((q) => [q.id, q]),
)
