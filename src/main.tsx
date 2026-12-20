import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  Map,
  Cloud,
  Footprints,
  Volume2,
  VolumeX,
  CircleHelp,
  Compass,
  Check,
  ArrowRight,
  ChevronRight,
  X,
  Download,
  Upload,
  RotateCcw,
  TreeDeciduous,
  Clock3,
  Flag,
  MapPin,
} from 'lucide-react'
import { cases, Run, fresh, stages, migrate, save, ready } from './model'
import { Passport, Arch } from './passport'
import { Sidebar, Tree } from './grove'
import { MapChanges } from './scenery'
import { Activity, Summary } from './study'
const key = 'wordisland-v4-local'
type Book = { runs: Run[]; index: number }
let broken = false
function read(): Book {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const b = JSON.parse(raw)
      if (Array.isArray(b.runs)) b.runs = b.runs.map(migrate)
      if (
        [0, 1, 2].includes(b.index) &&
        b.runs?.length === 3 &&
        b.runs.every((r: Run, i: number) => r && r.word === cases[i].word)
      )
        return b
      broken = true
    }
  } catch {
    broken = true
  }
  return { runs: cases.map((_, i) => fresh(i)), index: 0 }
}
let ctx: AudioContext | undefined
function sound(good = true) {
  try {
    const a = (ctx ??= new AudioContext())
    if (a.state === 'suspended') void a.resume()
    const t = a.currentTime
    ;(good ? [523, 659, 784] : [390, 312]).forEach((f, i) => {
      const o = a.createOscillator(),
        g = a.createGain()
      o.frequency.value = f
      o.connect(g)
      g.connect(a.destination)
      const start = t + i * 0.09
      g.gain.setValueAtTime(0.001, start)
      g.gain.exponentialRampToValueAtTime(0.06, start + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, start + 0.5)
      o.start(start)
      o.stop(start + 0.52)
    })
  } catch {}
}
const marks = [Arch, Footprints, Cloud]
function Rose() {
  return (
    <svg viewBox="0 0 100 100" className="rose">
      <circle
        cx="50"
        cy="50"
        r="42"
        fill="#133c52"
        stroke="#ffda86"
        strokeWidth="3"
      />
      <circle
        cx="50"
        cy="50"
        r="35"
        fill="none"
        stroke="#efb95b"
        strokeDasharray="2 4.87"
        strokeWidth="4"
      />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((r, i) => (
        <g key={i} transform={'rotate(' + r + ' 50 50)'}>
          <path
            d={'M50 50L42 42 50 ' + (i % 2 ? 21 : 0) + 'Z'}
            fill="#fff2c2"
          />
          <path
            d={'M50 50L58 42 50 ' + (i % 2 ? 21 : 0) + 'Z'}
            fill="#dc9136"
          />
        </g>
      ))}
      <circle
        cx="50"
        cy="50"
        r="8"
        stroke="#fff5d6"
        strokeWidth="3"
        fill="#ed7536"
      />
    </svg>
  )
}
function Modal({
  close,
  title,
  children,
}: {
  close: () => void
  title: string
  children: React.ReactNode
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <section>
        <div className="between">
          <h2>{title}</h2>
          <button className="icon" aria-label="关闭" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}
function App() {
  const [book, setBook] = useState(read),
    [page, view] = useState(-1),
    [node, selectNode] = useState(0),
    [modal, open] = useState(''),
    [msg, tell] = useState(''),
    [audio, mute] = useState(false),
    [fail, error] = useState(broken)
  const { index: i, runs } = book,
    c = cases[i],
    r = runs[i],
    home = page < 0
  function showTree(n = 0) {
    selectNode(n)
    open('tree')
  }
  const ding = (ok = true) => {
    if (audio) sound(ok)
  }
  function replace(x: Run, n = i) {
    setBook((prev) => ({
      index: n,
      runs: prev.runs.map((v, k) => (n === k ? x : v)),
    }))
  }
  function patch(diff: Partial<Run>) {
    replace({ ...r, ...diff, updated: new Date().toISOString() })
  }
  function go(n: number) {
    view(n)
    open('')
    window.scrollTo(0, 0)
    ding()
  }
  function choose(n: number, enter = false) {
    setBook({ ...book, index: n })
    if (enter) go(runs[n].step)
    else ding()
  }
  useEffect(() => {
    try {
      if (!broken) localStorage.setItem(key, JSON.stringify(book))
    } catch {
      error(true)
    }
  }, [book])
  useEffect(() => {
    tell('')
  }, [modal])
  async function restore(file?: File) {
    if (!file) return
    try {
      if (file.size > 1500000) throw Error()
      const x = migrate(JSON.parse(await file.text()).session)
      if (!x) throw Error()
      const k = cases.findIndex((y) => y.word === x.word)
      if (
        runs[k].updated &&
        !confirm(
          '恢复会替换 ' +
            x.word +
            ' 当前记录。若要保留，请先取消并导出现有 JSON。',
        )
      )
        return
      replace(x, k)
      go(x.step)
    } catch {
      tell('无法恢复。请选择从本版本导出的完整 JSON 存档。')
    }
  }
  const journal = (
    <>
      <Passport runs={runs} show={(n) => choose(n, true)} />
      <p>
        本浏览器保存每个词的最近一次探索。清理浏览数据、换设备或切换网址前，请下载
        JSON 存档。
      </p>
      {runs.map((x, n) => (
        <div className="log row" key={x.word}>
          <div className={'stamp s' + n} />
          <div className="grow">
            <strong>{x.word}</strong>
            <small>
              {x.step === 5
                ? '已完成'
                : x.updated
                  ? '进行中 · ' + stages[x.step]
                  : '尚未探索'}
              　{x.step}/5
            </small>
          </div>
          <button
            aria-label={'导出 ' + x.word}
            className="icon"
            title="下载 JSON 存档"
            onClick={() => save(x)}
          >
            <Download />
          </button>
          <button className="secondary" onClick={() => choose(n, true)}>
            {x.step === 5 ? '报告' : x.updated ? '继续' : '出发'}
          </button>
        </div>
      ))}
      <div className="row wrap">
        <button
          className="secondary"
          onClick={() => document.getElementById('restore')?.click()}
        >
          <Upload />
          恢复 JSON 存档
        </button>
        <input
          type="file"
          hidden
          id="restore"
          accept=".json"
          onChange={(e) => {
            restore(e.target.files?.[0])
            e.target.value = ''
          }}
        />
        <button
          className="link"
          onClick={() => {
            if (
              confirm(
                '清空 ' +
                  c.word +
                  ' 当前记录并重新开始？原记录如需保留，请先取消并下载存档。',
              )
            ) {
              replace(fresh(i))
              go(0)
            }
          }}
        >
          <RotateCcw />
          重玩 {c.word}
        </button>
      </div>
      <p role="alert">{msg}</p>
    </>
  )
  return (
    <div className={home ? 'home' : 'study'}>
      {home && (
        <div className="ocean">
          <div className="mapArt" />
          {Array.from({ length: 28 }, (_, n) => (
            <i
              className="glint"
              key={n}
              style={{
                top: 65 + ((n * 13.4) % 31) + (n % 5) * 0.6 + '%',
                left: ((n * 37) % 99) + '%',
                animationDelay: -n * 0.43 + 's',
              }}
            />
          ))}
          <MapChanges runs={runs} />
          {cases.map((lesson, n) => {
            const Icon = marks[n],
              complete = runs[n].step === 5
            return (
              <button
                key={n}
                className={'point p' + n + (i === n ? ' picked' : '')}
                aria-label={lesson.word + ' · ' + lesson.place}
                aria-pressed={i === n}
                onClick={() => choose(n)}
              >
                <span className="marker">
                  <span className="medal">
                    {complete ? <Check /> : <Icon />}
                  </span>
                  {lesson.word}
                </span>
                <span className="needle" />
                <span className="target" />
              </button>
            )
          })}
        </div>
      )}
      <header>
        {home ? (
          <div className="brand row">
            <Rose />
            <div>
              词语进化岛<small>WORD EVOLUTION ISLAND</small>
            </div>
          </div>
        ) : (
          <button onClick={() => go(-1)} className="chip">
            <Map />
            返回海岛
          </button>
        )}
        <div className="row tools">
          {!home && (
            <button
              className="chip"
              aria-label="词语生命树"
              onClick={() => showTree()}
            >
              <TreeDeciduous />
              <span>生命树</span>
            </button>
          )}
          <button
            className="chip"
            aria-label="探索手册"
            onClick={() => open('book')}
          >
            <BookOpen />
            <span>探索手册</span>
            <b>{runs.filter((x) => x.step === 5).length}/3</b>
          </button>
          <button
            title={audio ? '关闭音效' : '开启音效'}
            aria-label={audio ? '关闭音效' : '开启音效'}
            className="chip round"
            onClick={() => {
              if (!audio) sound()
              mute(!audio)
            }}
          >
            {audio ? <Volume2 /> : <VolumeX />}
          </button>
          <button
            className="chip round"
            aria-label="玩法说明"
            onClick={() => open('help')}
          >
            <CircleHelp />
          </button>
        </div>
      </header>
      {fail && (
        <div role="alert" className="warning">
          浏览器存档不可用，请及时从探索手册下载 JSON。
        </div>
      )}
      {home ? (
        <footer>
          <div className="travel">
            <div className={'postcard s' + i} key={i}>
              <span>✦</span>
            </div>
            <div className="grow caption">
              <small>
                CHAPTER 0{i + 1} <em /> {c.word}
              </small>
              <h1>{c.title}</h1>
              {r.attempts.some((a) => a.length > 0) && (
                <div className="outcomes">
                  {c.tasks.map((t, j) => {
                    const last = r.attempts[j].at(-1)
                    return last == null ? null : (
                      <span className={last === t.key ? 'yes' : 'no'} key={j}>
                        {last === t.key ? '✓ ' : '! '}
                        {t.scene[last + 1]}
                      </span>
                    )
                  })}
                </div>
              )}
              <div className="meta row">
                <Clock3 />
                10–15 分钟 <i /> <Flag />
                {r.step === 5
                  ? '探索完成'
                  : r.updated
                    ? '进度 ' + r.step + ' / 5'
                    : '5 个任务'}
              </div>
            </div>
            <button className="launch" onClick={() => go(r.step)}>
              <Compass />
              {r.step === 5 ? '查看报告' : r.updated ? '继续探索' : '开始探索'}
              <ChevronRight />
            </button>
          </div>
        </footer>
      ) : (
        <div className="workspace" key={i}>
          <main>
            <div className={'hero s' + i}>
              <div>
                <small>
                  <MapPin />
                  {c.place}　 /　 CHAPTER 0{i + 1}
                </small>
                <h1>{c.word}</h1>
                <strong>{c.title}</strong>
              </div>
            </div>
            <nav>
              {stages.map((s, k) => (
                <button
                  key={k}
                  disabled={k > r.step}
                  aria-current={k === page ? 'step' : undefined}
                  onClick={() => go(k)}
                >
                  <b>{r.step > k || r.step === 5 ? <Check /> : k + 1}</b>
                  {s}
                </button>
              ))}
            </nav>
            <article key={page}>
              {page < 5 ? (
                <>
                  <Activity
                    {...{ c, r, i, page, patch, ding }}
                    tree={() => showTree()}
                  />
                  <div className="between bottom">
                    <button className="link" onClick={() => go(page - 1)}>
                      ← {page === 0 ? '海岛地图' : stages[page - 1]}
                    </button>
                    <button
                      className="primary"
                      disabled={r.step === page && !ready(r, c, page)}
                      onClick={() => {
                        if (page === r.step) patch({ step: page + 1 })
                        go(page + 1)
                      }}
                    >
                      {r.step > page
                        ? '下一站'
                        : [
                            '提交初判，进入博物馆',
                            '点亮生命树，进入生活区',
                            '发布通知，进入实验室',
                            '保存修订，独立迁移',
                            '提交并查看报告',
                          ][page]}
                      <ArrowRight />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <Summary c={c} r={r} tree={() => showTree()} />
                  <div className="row wrap bottom">
                    <button
                      className="secondary"
                      onClick={() => window.print()}
                    >
                      打印报告
                    </button>
                    <button className="secondary" onClick={() => save(r)}>
                      <Download />
                      JSON 存档
                    </button>
                    <button className="secondary" onClick={() => save(r, true)}>
                      <Download />
                      CSV 报告
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        choose((i + 1) % 3)
                        go(-1)
                      }}
                    >
                      返回地图，探索下一站 <ArrowRight />
                    </button>
                  </div>
                </>
              )}
            </article>
          </main>
          <Sidebar r={r} c={c} pick={showTree} />
        </div>
      )}
      {modal && (
        <Modal
          close={() => open('')}
          title={
            modal === 'book'
              ? '探索手册'
              : modal === 'tree'
                ? c.word + ' · 词语生命树'
                : '登岛指南'
          }
        >
          {modal === 'book' ? (
            journal
          ) : modal === 'tree' ? (
            <Tree r={r} c={c} initial={node} patch={patch} />
          ) : (
            <>
              <p>
                点选地图上的英文地标，再按「开始探索」。三个词顺序自由，每次约
                10–15 分钟。每完成一个词，就能在探索手册里盖一枚纪念章。
              </p>
              {[
                '先凭直觉判断两句话里目标词的意思。',
                '到博物馆收集原句，找出不同意义之间的联系。',
                '为两位居民选择行动，观察场景变化。可以回到地图查看结果，再写通知。',
                '为新发明命名，检查表达里的线索，修改一次。',
                '先解读熟词的新语境，再解释另一个词的引申义。两题提交后查看参考。',
              ].map((t, k) => (
                <p key={k}>
                  <b>
                    0{k + 1}　{stages[k]}
                  </b>
                  <br />
                  {t}
                </p>
              ))}
              <p>
                点击生命树的根、枝、新芽和叶片可回顾每一条记录。已提交内容可回看。打开探索手册可以存档或重玩。点击扬声器开启操作音效。
              </p>
            </>
          )}
        </Modal>
      )}
    </div>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
