import cases from '../data/cases.json'
import corpus from '../data/analysis.json'
export { cases, corpus }
export const stages = [
  '初识',
  '词语博物馆',
  '语言生活区',
  '进化实验室',
  '知识迁移',
  '学习报告',
]
export type Lesson = (typeof cases)[number]
export type Row = (typeof corpus)[number]
export const evidence = (id: string) => corpus.find((r) => r.example_id === id)
export const tokens = (s: string) =>
  s.match(/[A-Za-z]+(?:['’][A-Za-z]+)?/g) || []
export const enough = (s: string) => s.trim().length >= 2
export const english = (s: string) => tokens(s).length >= 3
export function scan(c: Lesson, text: string) {
  return c.rules.map(([name, pattern]) => ({
    name,
    hit:
      tokens(text).find((t) =>
        new RegExp('^(' + pattern + ')$', 'i').test(t),
      ) || '',
  }))
}
export const fresh = (i: number) => ({
  schema: 5,
  read: [] as number[],
  farClues: [] as number[],
  far: '',
  legacyNear: false,
  id: Date.now().toString(36) + Math.random().toString(36).slice(2),
  word: cases[i].word,
  step: 0,
  updated: '',
  initial: [-1, -1],
  idea: '',
  proof: cases[i].senses.map(() => ''),
  link: '',
  attempts: [[], []] as number[][],
  notice: '',
  name: '',
  intent: '',
  first: '',
  tested: false,
  peer: '',
  revisionName: '',
  revision: '',
  reason: '',
  clues: [] as number[],
  transfer: '',
})
export type Run = ReturnType<typeof fresh>
export const demo = (s: Run, c: Lesson) =>
  s.name.trim() === c.demo[0] && s.first.trim() === c.demo[2]
export const demo2 = (s: Run, c: Lesson) =>
  s.revisionName.trim() === c.demo[0] && s.revision.trim() === c.demo[3]
export const done = (s: Run, c: Lesson, n: number) =>
  s.attempts[n].includes(c.tasks[n].key)
export const canTest = (s: Run) =>
  /[a-z]/i.test(s.name) && enough(s.intent) && english(s.first)
export function ready(s: Run, c: Lesson, n: number) {
  switch (n) {
    case 0:
      return s.initial.every((x) => x >= 0) && enough(s.idea)
    case 1:
      return s.proof.filter(Boolean).length >= 2 && enough(s.link)
    case 2:
      return done(s, c, 0) && done(s, c, 1) && english(s.notice)
    case 3:
      return (
        s.tested &&
        /[a-z]/i.test(s.revisionName) &&
        english(s.revision) &&
        enough(s.reason) &&
        (s.first.trim() !== s.revision.trim() ||
          s.name.trim() !== s.revisionName.trim())
      )
    case 4:
      return (
        s.clues.length > 0 &&
        enough(s.transfer) &&
        s.farClues.length > 0 &&
        enough(s.far)
      )
    default:
      return false
  }
}
export function valid(x: any): x is Run {
  if (!x || typeof x !== 'object') return false
  const i = cases.findIndex((c) => c.word === x.word),
    c = cases[i]
  if (
    !c ||
    x.schema !== 5 ||
    !Number.isInteger(x.step) ||
    x.step < 0 ||
    x.step > 5
  )
    return false
  const sample = fresh(i)
  if (
    Object.keys(x).length !== Object.keys(sample).length ||
    !Object.entries(sample).every(([k, v]) =>
      Array.isArray(v)
        ? Array.isArray(x[k])
        : typeof x[k] === typeof v &&
          (typeof v !== 'string' || x[k].length <= 1200),
    )
  )
    return false
  const indexes = (list: any[], max: number, min = 0) =>
    list.every((v) => Number.isInteger(v) && v >= min && v < max)
  return (
    /^[a-z0-9]{6,50}$/.test(x.id) &&
    (x.updated === ''
      ? x.step === 0
      : Number.isFinite(Date.parse(x.updated))) &&
    (x.step >= 1 || x.proof.every((v: string) => v === '')) &&
    (x.step >= 2 ||
      x.attempts.every((a: unknown) => Array.isArray(a) && a.length === 0)) &&
    (x.step >= 3 || !x.tested) &&
    (x.step >= 4 || (!x.clues.length && !x.transfer)) &&
    x.initial.length === 2 &&
    indexes(x.initial, 3, -1) &&
    x.proof.length === c.senses.length &&
    x.proof.every(
      (id: string, j: number) =>
        id === '' ||
        (typeof id === 'string' &&
          evidence(id)?.word === x.word &&
          evidence(id)?.sense_id === j),
    ) &&
    x.attempts.length === 2 &&
    x.attempts.every(
      (a: any[], j: number) =>
        Array.isArray(a) &&
        indexes(a, 3) &&
        (!a.includes(c.tasks[j].key) ||
          a.indexOf(c.tasks[j].key) === a.length - 1),
    ) &&
    (x.step >= 4 || (!x.farClues.length && !x.far && !x.legacyNear)) &&
    (!x.legacyNear || (x.clues.length > 0 && enough(x.transfer))) &&
    (x.step >= 1 || x.read.length === 0) &&
    indexes(x.read, c.senses.length) &&
    new Set(x.read).size === x.read.length &&
    indexes(x.farClues, tokens(c.far.sentence).length) &&
    new Set(x.farClues).size === x.farClues.length &&
    indexes(x.clues, tokens(c.transfer).length) &&
    new Set(x.clues).size === x.clues.length &&
    (!x.tested || canTest(x)) &&
    Array.from({ length: x.step }, (_, n) => ready(x, c, n)).every(Boolean)
  )
}
// Older completed sessions have one transfer response. Preserve it and request only the new one.
export function migrate(x: any): Run | null {
  if (x?.schema === 4) {
    if (['read', 'far', 'farClues', 'legacyNear'].some((k) => k in x))
      return null
    x = {
      ...x,
      schema: 5,
      step: x.step === 5 ? 4 : x.step,
      legacyNear: x.step === 5,
      read: [],
      farClues: [],
      far: '',
    }
  }
  return valid(x) ? x : null
}
export function progress(r: Run, c: Lesson, n: number) {
  const task = c.tasks.findIndex((t) => t.sense === n)
  const applied = task >= 0 && done(r, c, task)
  const correct = r.step > 0 && n < c.keys.length && r.initial[n] === c.keys[n]
  const read = r.read.includes(n) || Boolean(r.proof[n])
  return {
    read,
    correct,
    applied,
    label: applied
      ? '已完成情境应用'
      : correct
        ? '已理解'
        : read
          ? '已阅读'
          : '待探索',
  }
}
export const leafCount = (r: Run, c: Lesson) =>
  r.proof.filter(Boolean).length +
  c.tasks.filter((_, j) => done(r, c, j)).length +
  (r.step === 5 ? 2 : 0)
export function record(r: Run) {
  const c = cases.find((c) => c.word === r.word)!
  return {
    session: r,
    source: 'learner',
    feedback: 'offline-rules-v1',
    summary: {
      draft_source: r.tested ? (demo(r, c) ? 'authored' : 'learner') : '',
      revision_source:
        r.step >= 4 ? (demo2(r, c) ? 'authored' : 'learner') : '',
      reader_feedback:
        (r.tested && demo(r, c)) || (r.step >= 4 && demo2(r, c))
          ? 'authored'
          : 'none',
      sense_progress: c.senses.map(([sense], n) => ({
        sense,
        ...progress(r, c, n),
      })),
      transfer_status:
        r.step === 5 ? '近迁移与远迁移已完成 · 待复核' : '未提交',
      far_prompt: r.step === 5 ? c.far.prompt : '',
      far_question: r.step === 5 ? c.far.sentence : '',
      far_reference: r.step === 5 ? c.far.answer : '',
      far_example: r.step === 5 ? c.far.example : '',
      far_clues: r.farClues.map((n) => tokens(c.far.sentence)[n]),
      transfer_question: r.step === 5 ? c.transfer : '',
      reference: r.step === 5 ? c.answer : '',
      initial: r.initial.map((n) => c.choices[n] || ''),
      proof: r.proof.map((id) => evidence(id)?.sentence || ''),
      actions: r.attempts.map((a, j) =>
        a.map((v) => [c.tasks[j].actions[v], c.tasks[j].effects[v]]),
      ),
      draft: r.tested ? scan(c, r.first) : [],
      demo: r.tested && demo(r, c) ? c.reads : [],
      revision_checks: r.step >= 4 ? scan(c, r.revision) : [],
      demo2: r.step >= 4 && demo2(r, c) ? c.reads2 : [],
      peer_status: r.peer ? '有同伴留言，待教师复核' : '待复核',
      clues: r.clues.map((n) => tokens(c.transfer)[n]),
      review: '开放题待复核',
    },
  }
}
export function download(
  name: string,
  data: string,
  type = 'application/json',
) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 3000)
}
export function save(r: Run, csv = false) {
  const rec = record(r),
    file = r.word + '-' + r.id
  if (!csv) return download(file + '.json', JSON.stringify(rec, null, 2))
  const cell = (x: unknown) => {
    const s = typeof x === 'string' ? x : JSON.stringify(x)
    return (
      '"' +
      (/^[\s\u0000]*[=+@-]/.test(s) ? "'" : '') +
      s.replaceAll('"', '""') +
      '"'
    )
  }
  const data = Object.entries({
    ...r,
    ...rec.summary,
    answers: r.initial,
    evidence_ids: r.proof,
    clue_ids: r.clues,
    far_clue_ids: r.farClues,
    source: rec.source,
    feedback: rec.feedback,
  })
  download(
    file + '.csv',
    '\ufeff' +
      data.map(([key, value]) => cell(key) + ',' + cell(value)).join('\r\n'),
    'text/csv;charset=utf-8',
  )
}
