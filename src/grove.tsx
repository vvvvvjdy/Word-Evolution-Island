import { memo, useState } from 'react'
import {
  Check,
  Leaf,
  Sprout,
  ArrowUpRight,
  Trees,
  LockKeyhole,
  ChevronRight,
} from 'lucide-react'
import {
  Run,
  Lesson,
  Row,
  progress,
  leafCount,
  evidence,
  corpus,
  done,
  demo,
  demo2,
  tokens,
} from './model'
type Pair = { r: Run; c: Lesson }
export function Source({ row }: { row: Row }) {
  return row.source_url ? (
    <small className="source">
      <a href={row.source_url} rel="noopener noreferrer" target="_blank">
        {row.source_title} <ArrowUpRight />
      </a>{' '}
      · Wikipedia contributors ·{' '}
      <a
        href="https://creativecommons.org/licenses/by-sa/4.0/"
        target="_blank"
        rel="noopener noreferrer"
      >
        CC BY-SA 4.0
      </a>
    </small>
  ) : (
    <small className="source">教学示例</small>
  )
}
export function Quote({ c, row }: { c: Lesson; row: Row }) {
  return (
    <div className="en">
      {row.sentence
        .split(/([a-zA-Z]+)/)
        .map((w, j) =>
          c.forms.includes(w.toLowerCase()) ? <mark key={j}>{w}</mark> : w,
        )}
    </div>
  )
}
// Shapes and colours are deterministic. Only actual learner events change the canopy.
const Crown = memo(function Crown({
  x,
  y,
  scale,
  lit,
}: {
  x: number
  y: number
  scale: number
  lit: boolean
}) {
  return (
    <g
      transform={`translate(${x} ${y}) scale(${scale})`}
      className={lit ? 'lit' : 'asleep'}
    >
      {Array.from({ length: 36 }, (_, j) => {
        const a = j * 2.39996,
          d = Math.sqrt(j) * 7.3,
          u = Math.cos(a) * d,
          v = Math.sin(a) * d * 0.76
        return { j, u, v }
      })
        .sort((a, b) => b.v - a.v)
        .map(({ j, u, v }) => (
          <g key={j} transform={`translate(${u} ${v})`}>
            <ellipse
              rx={14 + (j % 5)}
              ry={12 + (j % 4)}
              fill={
                [
                  '#124e47',
                  '#186757',
                  '#22835c',
                  '#519948',
                  '#8db945',
                  '#bfd454',
                ][
                  Math.max(0, Math.min(5, Math.floor(2 - v / 12) + (j % 3) - 1))
                ]
              }
            />
            <path
              d="M-10 -3Q-9 -12 0 -7Q4 -15 12 -7Q5 -7 4 -2Q-3 -6 -10 -3"
              fill="#eff78f"
              opacity=".32"
            />
            {j % 7 === 0 && (
              <g>
                <circle r="3.6" fill="#ea8025" />
                <circle cx="-1" cy="-1" r="2.3" fill="#ffdc61" />
              </g>
            )}
          </g>
        ))}
    </g>
  )
})
function Illustration({ c, r }: Pair) {
  const live = c.senses.map((_, j) => {
    const p = progress(r, c, j)
    return p.read || p.correct || p.applied
  })
  return (
    <svg className="botanical" aria-hidden="true" viewBox="0 0 320 300">
      <circle
        cx="160"
        cy="149"
        r="125"
        fill="#fff6ce"
        opacity=".57"
        stroke="#d8b473"
        strokeDasharray="2 5"
      />
      <circle
        cx="160"
        cy="149"
        r="117"
        fill="none"
        stroke="#fdf6d7"
        strokeWidth="2"
      />
      <g fill="#fffffb" opacity=".7">
        <path d="M0 148q5 -17 21 -10q12 -22 32 -2q12 -4 20 12Z" />
        <path d="M247 49q10 -12 17 -8q9 -17 25 -5q24 -1 31 13Z" />
      </g>
      <ellipse cx="160" cy="265" rx="123" ry="19" fill="#82b297" opacity=".3" />
      <path
        d="M37 260Q69 244 103 248Q146 231 199 245Q244 242 285 264Q184 289 37 260"
        fill="#568649"
      />
      <path
        d="M40 259Q93 236 158 244Q227 235 282 260Q191 270 40 259"
        fill="#b2ca62"
      />
      <g fill="#91552e" stroke="#663921" strokeLinejoin="round" strokeWidth="2">
        <path d="M83 260Q131 249 138 228C151 199 143 174 113 147Q85 124 55 117Q107 124 137 145Q153 152 147 121L131 71Q158 93 162 124Q181 102 189 68Q186 118 173 144Q215 118 266 112Q201 135 181 176Q161 213 188 239Q200 251 240 261L188 256L198 275L162 256L122 272L134 254Z" />
        <path d="M106 138Q80 113 87 76Q87 122 119 134M202 140Q233 122 236 84Q239 124 216 136" />
      </g>
      <path
        d="M120 251Q171 225 147 165Q165 188 159 218Q155 241 120 251M178 245Q149 184 208 142Q152 170 165 211M155 165Q144 142 110 138Q143 146 155 165"
        fill="#e6a353"
      />
      <path
        d="M106 256Q148 246 149 229M182 252L218 260M171 184Q178 152 209 142"
        fill="none"
        stroke="#f4c481"
        strokeWidth="3"
      />
      <Crown x={160} y={87} scale={1.16} lit={r.step >= 2} />
      <Crown x={83} y={97} scale={1.18} lit={live[1]} />
      <Crown x={236} y={98} scale={1.22} lit={live[2] ?? live[1]} />
      <Crown x={151} y={115} scale={0.69} lit={live[0]} />
      <Crown x={65} y={235} scale={0.4} lit={live[0]} />
      <Crown x={255} y={237} scale={0.42} lit={live[0]} />
      {r.tested && (
        <path
          d="M162 110Q211 66 160 18"
          stroke="#99448c"
          strokeWidth="3"
          strokeDasharray="5 4"
          fill="none"
        />
      )}
    </svg>
  )
}
const captions = ['语料', '行动', '迁移']
function badge(r: Run, c: Lesson) {
  if (!r.tested) return '新芽待培育'
  if (r.step >= 4) return demo2(r, c) ? '示例修订' : '修订 · 待复核'
  return demo(r, c) ? '示例' : '候选 · 待复核'
}
function Diagram({
  r,
  c,
  pick,
  node,
}: { pick: (v: number) => void; node?: number } & Pair) {
  const name = r.step >= 4 ? r.revisionName : r.name
  const sense = (j: number) => {
    const p = progress(r, c, j)
    return (
      <button
        key={j}
        className={
          'twig twig' +
          j +
          (p.applied || p.correct ? ' active' : p.read ? ' read' : '')
        }
        onClick={() => pick(j)}
        aria-pressed={node === j}
      >
        <strong>{r.step ? c.senses[j][0] : j ? '树枝 ' + j : '树根'}</strong>
        <small>{r.step ? p.label : '初判后展开'}</small>
      </button>
    )
  }
  const counts = [
    r.proof.filter(Boolean).length,
    c.tasks.filter((_, j) => done(r, c, j)).length,
    r.step === 5 ? 2 : 0,
  ]
  return (
    <>
      <div className="grove">
        <Illustration r={r} c={c} />
        {[
          ...r.proof.map((id, j) => id && '语料 · ' + c.senses[j][0]),
          ...(c.senses.length === 2 ? [''] : []),
          ...c.tasks.map((t, j) => done(r, c, j) && '行动 · ' + t.name),
          r.step === 5 && '近迁移',
          r.step === 5 && '远迁移',
        ].map(
          (label, j) =>
            label && (
              <button
                key={j}
                type="button"
                title={label}
                aria-label={'叶片 · ' + label}
                className="goldLeaf"
                aria-pressed={node === 20 + j}
                style={{
                  left: [9, 91, 50, 10, 90, 21, 79][j] + '%',
                  top: [21, 21, 49, 56, 56, 72, 72][j] + '%',
                }}
                onClick={() => pick(20 + j)}
              >
                <Leaf />
              </button>
            ),
        )}
        <button
          className={'bud' + (r.tested ? ' formed' : '')}
          onClick={() => pick(9)}
          aria-pressed={node === 9}
        >
          <Sprout />
          <span>{r.tested ? name : '候选新芽'}</span>
        </button>
        <div className={'branches size' + c.senses.length}>
          {c.senses.slice(1).map((_, j) => sense(j + 1))}
        </div>
        <button
          className="trunk"
          onClick={() => pick(8)}
          aria-pressed={node === 8}
        >
          {r.step >= 2 ? c.link : '树干 · 寻找联系'}
        </button>
        {sense(0)}
      </div>
      <div className="canopyKey">
        <span>实线 · 英语义项</span>
        <span>虚线 · {badge(r, c)}</span>
      </div>
      <div className="leafrow" aria-label="学习证据及任务记录">
        {counts.map((n, j) => (
          <button
            key={j}
            className={n ? 'sprung' : ''}
            aria-pressed={node === 10 + j}
            onClick={() => pick(10 + j)}
          >
            <Leaf />
            {captions[j]} {n}/{j ? 2 : c.senses.length}
          </button>
        ))}
      </div>
      <small className="treeTip">
        {r.step === 5
          ? '已完成迁移 · 解释与创作待复核'
          : r.step === 0
            ? '先提交初判，展开英语义项'
            : r.step === 1
              ? '收集原句长出叶片，提交联系点亮树干'
              : r.step === 2
                ? '回应居民需求，点亮对应的情境记录'
                : r.step === 3
                  ? badge(r, c) + ' · 点击新芽查看'
                  : '完成两种迁移，长出最后两片叶'}
        　
      </small>
    </>
  )
}
export function Sidebar({ r, c, pick }: Pair & { pick: (v: number) => void }) {
  const n = leafCount(r, c)
  return (
    <div className="botany">
      <div className="sideTitle between">
        <h2>
          <Trees />
          词语生命树
        </h2>
        <button onClick={() => pick(10)}>
          <Leaf />
          {n} 片叶
          <ChevronRight />
        </button>
      </div>
      <Diagram r={r} c={c} pick={pick} />
      <button
        className="pocket"
        aria-label="展开词语生命树"
        onClick={() =>
          pick(
            r.step >= 4
              ? 12
              : r.step === 3
                ? 9
                : r.step === 2
                  ? 11
                  : r.step === 1
                    ? 10
                    : 0,
          )
        }
      >
        <Illustration r={r} c={c} />
        <span>生命树 · {n} 片叶</span>
        <small>
          {r.step === 5
            ? '已完成迁移'
            : r.tested
              ? badge(r, c)
              : r.step === 2
                ? '行动 ' +
                  r.attempts.filter((_, j) => done(r, c, j)).length +
                  '/2'
                : r.step === 1
                  ? '收集语料'
                  : '查看成长'}
        </small>
        <ChevronRight />
      </button>
    </div>
  )
}
export function Tree({
  c,
  r,
  initial,
  patch,
}: Pair & { initial: number; patch: (d: Partial<Run>) => void }) {
  const [node, pick] = useState(initial)
  const rowFor = (n: number) =>
    evidence(r.proof[n]) ??
    corpus.find(
      (x) =>
        x.word === c.word && x.source_type === 'authentic' && x.sense_id === n,
    )!
  const material = (j: number) => {
    const row = rowFor(j)
    return (
      <div key={j} className="material">
        <b>
          {c.senses[j][0]} · {c.senses[j][1]}
        </b>
        <small>典型搭配　{c.senses[j][2]}</small>
        <Quote c={c} row={row} />
        <Source row={row} />
        <small>
          {r.proof[j] ? '我收集的原句' : '可查阅的原句 · 尚未收集'}　
          {row.example_id}
        </small>
      </div>
    )
  }
  const p = progress(r, c, node),
    t = c.tasks.findIndex((x) => x.sense === node)
  return (
    <div className="treeDetail">
      <div>
        <Diagram r={r} c={c} node={node} pick={pick} />
      </div>
      <div className="treeRecord" key={node} aria-live="polite">
        {node >= 25 ? (
          <>
            <h3>迁移叶 · 已完成迁移</h3>
            <TransferReview c={c} r={r} onlyFar={node === 26} />
            <small>我的解释待复核</small>
          </>
        ) : node >= 23 ? (
          c.tasks.map(
            (task, j) =>
              j === node - 23 && (
                <div key={j}>
                  <h3>行动叶 · {task.name}</h3>
                  <p>{task.say}</p>
                  <small>教学情境 · 已完成情境应用</small>
                  {r.attempts[j].map((v, k) => (
                    <p key={k}>
                      {task.actions[v]} → {task.effects[v]}
                    </p>
                  ))}
                  {material(task.sense)}
                </div>
              ),
          )
        ) : node >= 20 ? (
          <>
            <h3>语料叶 · 已阅读</h3>
            {material(node - 20)}
            <p>原句线索　{evidence(r.proof[node - 20])?.clue}</p>
          </>
        ) : node === 9 ? (
          <>
            <h3>候选新芽 · {badge(r, c)}</h3>
            {!r.tested ? (
              <p>在进化实验室保存初稿后，这里会记录名称、公告和预期含义。</p>
            ) : (
              <>
                <b>
                  {demo(r, c) ? '示例' : '我的初稿'}　{r.name}
                </b>
                <p className="en">{r.first}</p>
                <p>预期含义　{r.intent}</p>
                {r.step >= 4 && (
                  <>
                    <b>
                      {demo2(r, c) ? '示例' : '我的修订'}　{r.revisionName}
                    </b>
                    <p className="en">{r.revision}</p>
                    <p>修订理由　{r.reason}</p>
                  </>
                )}
                {r.peer && <p>同伴留言　{r.peer}</p>}
                <small>这是候选表达，尚待复核。</small>
              </>
            )}
          </>
        ) : node === 10 ? (
          <>
            <h3>语料叶 · 我的证据</h3>
            {r.proof.some(Boolean) ? (
              r.proof.map((id, n) => id && material(n))
            ) : (
              <p>
                还没有收集原句。到博物馆点击「收集证据」，即可在这里看到原文和出处。
              </p>
            )}
          </>
        ) : node === 11 ? (
          <>
            <h3>行动叶 · 情境应用</h3>
            {c.tasks.map((task, j) => (
              <div key={j}>
                <b>
                  {task.name} · {done(r, c, j) ? '已完成情境应用' : '尚未完成'}
                </b>
                {r.attempts[j].length > 0 && (
                  <>
                    <p>{task.say}</p>
                    <small>教学情境 · {c.senses[task.sense][0]}</small>
                    {r.attempts[j].map((k, l) => (
                      <p key={l}>
                        {l + 1}. {task.actions[k]}　{task.effects[k]}
                      </p>
                    ))}
                    {material(task.sense)}
                  </>
                )}
              </div>
            ))}
            {r.step > 2 && <p>我的通知　{r.notice}</p>}
          </>
        ) : node === 12 ? (
          <>
            <h3>迁移叶 · {r.step === 5 ? '已完成迁移' : '尚未提交'}</h3>
            {r.step === 5 ? (
              <>
                <TransferReview r={r} c={c} />
                <small>我的解释待复核</small>
              </>
            ) : (
              <p>两题提交后，在这里对照你的线索、解释和参考答案。</p>
            )}
          </>
        ) : node === 8 ? (
          <>
            <h3>树干 · 语义联系</h3>
            {r.step >= 2 ? (
              <>
                <p>{c.guide}</p>
                <b>我的观察</b>
                <p>{r.link}</p>
                <small>教学联系，非历史演变顺序。个人解释待复核。</small>
                {r.proof.map((id, j) => id && material(j))}
              </>
            ) : (
              <p>
                在博物馆收集至少两个义项的证据并提交你的观察后，再来对照共同特征。
              </p>
            )}
          </>
        ) : !r.step ? (
          <p>
            <LockKeyhole /> 先做初判，再来查看例句和释义。
          </p>
        ) : (
          <>
            <h3>
              {node ? '树枝' : '树根'} · {p.label}
            </h3>
            {material(node)}
            {!p.read ? (
              <button
                className="secondary"
                onClick={() => patch({ read: [...r.read, node] })}
              >
                <Check />
                标记已阅读
              </button>
            ) : (
              <small>
                已阅读 · {r.proof[node] ? '已收集语料' : '本人标记'}
              </small>
            )}
            {node < c.keys.length && (
              <p>
                首答　{c.choices[r.initial[node]]} ·{' '}
                {p.correct ? '已理解（初判正确）' : '初判需回顾'}
              </p>
            )}
            {t >= 0 && r.attempts[t].length > 0 && (
              <p>
                {c.tasks[t].name}　
                {r.attempts[t].map((i) => c.tasks[t].actions[i]).join(' → ')}
                {p.applied ? ' · 已完成情境应用' : ' · 请重试'}
              </p>
            )}
            {r.step >= 2 && <p>我发现的联系　{r.link}</p>}
            <small>已理解只表示这道初判答对。开放表达由教师复核。</small>
          </>
        )}
      </div>
    </div>
  )
}
export function TransferReview({
  c,
  r,
  onlyFar,
}: Pair & { onlyFar?: boolean }) {
  if (r.step !== 5) return null
  return (
    <>
      {[false, true]
        .filter((f) => onlyFar == null || f === onlyFar)
        .map((f) => {
          const text = f ? c.far.sentence : c.transfer
          return (
            <div key={text} className="reviewItem">
              <b>{f ? '远迁移 · ' + c.far.word : '近迁移 · ' + c.word}</b>
              <div className="en">{text}</div>
              {f && <small>{c.far.prompt}</small>}
              <p>
                我的线索　
                {(f ? r.farClues : r.clues)
                  .map((n) => tokens(text)[n])
                  .join(' · ')}
                <br />
                我的解释　{f ? r.far : r.transfer}
              </p>
              <div className="note">
                参考解释　{f ? c.far.answer : c.answer}
                {f && <p>示例　{c.far.example}</p>}
              </div>
            </div>
          )
        })}
    </>
  )
}
