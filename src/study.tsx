import { Quote, Source, TransferReview } from './grove'
import { Scene } from './scenery'
import { useState } from 'react'
import {
  Check,
  Leaf,
  TreeDeciduous,
  FlaskConical,
  Feather,
  Search,
  ChevronRight,
  ScanLine,
  Medal,
} from 'lucide-react'
import { Seal, names } from './passport'
import {
  Run,
  Lesson,
  cases,
  progress,
  corpus,
  evidence,
  done,
  scan,
  canTest,
  english,
  demo,
  demo2,
  tokens,
} from './model'
type Pair = { c: Lesson; r: Run }
type Props = Pair & {
  i: number
  page: number
  patch: (d: Partial<Run>) => void
  ding: (ok?: boolean) => void
  tree: () => void
}
function Museum({ c, r, patch, ding, tree }: Props) {
  const [sense, set] = useState(0),
    [auth, mode] = useState(true),
    [filter, find] = useState('')
  const rows = corpus.filter(
    (x) =>
      x.word === c.word && x.source_type === (auth ? 'authentic' : 'authored'),
  )
  const stats = new Map<string, number>()
  for (const row of rows)
    for (const [w, n] of Object.entries(row.neighbors))
      stats.set(w, (stats.get(w) || 0) + Number(n))
  const top = [...stats].sort((a, b) => b[1] - a[1]).slice(0, 10)
  const list = rows.filter((row) =>
    filter
      ? Object.hasOwn(row.neighbors, filter)
      : !auth || sense === row.sense_id,
  )
  const locked = r.step > 1,
    used = r.proof.filter(Boolean).length
  return (
    <>
      <h2>词语博物馆</h2>
      <p>
        切换义项，为至少两种用法各收集一句真实语料。读一读高亮词旁边的线索。
      </p>
      <div className="grid">
        <div>
          <div className="row wrap tabs">
            {c.senses.map(([s], j) => (
              <button
                key={s}
                className={auth && !filter && sense === j ? 'active' : ''}
                onClick={() => {
                  set(j)
                  mode(true)
                  find('')
                }}
              >
                {r.proof[j] && <Check />}
                {s}
              </button>
            ))}
          </div>
          <div className="between">
            <b>
              {filter
                ? '邻近词 · ' + filter
                : auth
                  ? c.senses[sense][1]
                  : '教学示例'}
            </b>
            <small>{list.length} 条</small>
          </div>
          {list.map((row) => {
            const j = row.sense_id ?? 0,
              has = r.proof[j] === row.example_id
            return (
              <div
                className={'sample ' + (has ? 'chosen' : '')}
                key={row.example_id}
              >
                <Quote c={c} row={row} />
                <Source row={row} />
                {auth && (
                  <div className="between wrap">
                    <small>
                      {has || locked ? '线索 · ' + row.clue : c.senses[j][0]}
                    </small>
                    <button
                      disabled={locked}
                      className="link"
                      onClick={() => {
                        patch({
                          proof: r.proof.map((v, k) =>
                            j === k ? (has ? '' : row.example_id) : v,
                          ),
                        })
                        ding()
                      }}
                    >
                      {has ? <Check /> : <Leaf />}
                      {has ? '已收集' : r.proof[j] ? '换成此句' : '收集证据'}
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <aside>
          <h3>
            <Search />
            语料观察
          </h3>
          <div className="tabs row">
            <button
              className={auth ? 'active' : ''}
              onClick={() => {
                mode(true)
                find('')
              }}
            >
              真实语料
            </button>
            <button
              className={auth ? '' : 'active'}
              onClick={() => {
                mode(false)
                find('')
              }}
            >
              教学示例
            </button>
          </div>
          <p>
            全词样本 {rows.length} 条 · 命中{' '}
            {rows.reduce((n, row) => n + row.hits, 0)} 次
          </p>
          <small>左右各 3 词 · 按次数排序，点击查原句</small>
          {top.map(([w, n]) => (
            <button
              className={'bar ' + (filter === w ? 'on' : '')}
              key={w}
              onClick={() => find(w === filter ? '' : w)}
            >
              <span>{w}</span>
              <i style={{ width: (n / top[0][1]) * 42 + '%' }} />
              {n}
            </button>
          ))}
          {filter && (
            <button className="link" onClick={() => find('')}>
              清除筛选 ×
            </button>
          )}
          {auth && (
            <details>
              <summary>查看样本义项分布</summary>
              {c.senses.map(([name], j) => (
                <button
                  className="bar"
                  key={j}
                  onClick={() => {
                    find('')
                    set(j)
                  }}
                >
                  <span>{name}</span>
                  <i
                    style={{
                      width:
                        rows.filter((x) => x.sense_id === j).length * 8 + '%',
                    }}
                  />
                  {rows.filter((x) => x.sense_id === j).length}
                </button>
              ))}
            </details>
          )}
          <details>
            <summary>怎样读这张词表？</summary>
            <small>
              这里列出最常出现在 {c.word.toLowerCase()}{' '}
              附近的十个词。点开一个词，看看它在哪些句子里出现，能否帮你分辨词义。省略号表示原文节选。
            </small>
          </details>
        </aside>
      </div>
      <div className="note row wrap">
        <b>
          已收集 {used} / {c.senses.length}
        </b>
        {r.proof.map(
          (id, j) =>
            id && (
              <span key={j}>
                {c.senses[j][0]} · {evidence(id)?.clue}
              </span>
            ),
        )}
        {locked && (
          <button className="link" onClick={tree}>
            <TreeDeciduous />
            查看生命树
          </button>
        )}
      </div>
      <label>
        这些用法有什么联系？
        <textarea
          disabled={locked}
          value={r.link}
          onChange={(e) => patch({ link: e.target.value })}
          maxLength={500}
          placeholder="结合上面的原句，写下你的观察。"
        />
      </label>
      {locked && <p>{c.guide}</p>}
    </>
  )
}
const readers = ['大学生', '设备使用者', '公告编辑']
function Result({
  text,
  c,
  preset,
  after = false,
}: {
  text: string
  c: Lesson
  preset: boolean
  after?: boolean
}) {
  const checks = scan(c, text)
  return (
    <div className="note">
      <h3>
        <ScanLine />
        公告中的线索 · {tokens(text).length} 个英文词
      </h3>
      <div className="grid2">
        {checks.map((x) => (
          <div className={x.hit ? 'found' : 'missing'} key={x.name}>
            {x.name}　{x.hit ? '✓ ' + x.hit : '未识别'}
          </div>
        ))}
      </div>
      <small>
        {checks.every((x) => x.hit)
          ? '四类线索都找到了。读者能明白它们之间的关系吗？'
          : '试着补充未识别的信息，或看看自己是否用了同义表达。'}{' '}
        这些提示仅供修改时参考。
      </small>
      {preset && (
        <>
          <h3>示例公告的三种读法</h3>
          {(after ? c.reads2 : c.reads).map((v, j) => (
            <p key={j}>
              <b>{readers[j]}</b>　{v}
            </p>
          ))}
        </>
      )}
    </div>
  )
}
function Lab({ r, c, i, patch, ding }: Props) {
  const frozen = r.step > 3
  return (
    <>
      <div className="row labIntro">
        <div
          className="invention"
          role="img"
          aria-label={c.invention}
          style={{ backgroundPosition: i * 50 + '% 50%' }}
        />
        <div>
          <small>INVENTION LAB　·　发明委托</small>
          <h2>{c.invention}</h2>
          <p>{c.brief}</p>
        </div>
      </div>
      {!r.tested && (
        <div className="row wrap">
          <button
            className="secondary"
            onClick={() => {
              if (
                (r.name || r.intent || r.first) &&
                !confirm('用示例替换当前未提交的初稿？')
              )
                return
              patch({ name: c.demo[0], intent: c.demo[1], first: c.demo[2] })
            }}
          >
            <FlaskConical />
            试读示例 · {c.demo[0]}
          </button>
          <small>也可以直接自由创作</small>
        </div>
      )}
      <div className="grid2">
        <label>
          英文名称
          <input
            maxLength={64}
            disabled={r.tested}
            value={r.name}
            placeholder="Name your invention"
            onChange={(e) => patch({ name: e.target.value })}
          />
        </label>
        <label>
          你希望读者理解的意思
          <input
            maxLength={200}
            disabled={r.tested}
            value={r.intent}
            placeholder="中文或英文均可"
            onChange={(e) => patch({ intent: e.target.value })}
          />
        </label>
      </div>
      <label>
        初稿 · 面向读者的英文公告
        <textarea
          maxLength={700}
          disabled={r.tested}
          value={r.first}
          placeholder="至少 3 个英文词"
          onChange={(e) => patch({ first: e.target.value })}
        />
      </label>
      {!r.tested ? (
        <>
          <button
            className="secondary"
            disabled={!canTest(r)}
            onClick={() => {
              patch({ tested: true, revisionName: r.name, revision: r.first })
              ding()
            }}
          >
            <ScanLine />
            保存初稿，检查线索
          </button>
          <p>
            可以请同伴读一读你的公告，或试读示例，看看同一句话可能引起哪些误解。
          </p>
        </>
      ) : (
        <>
          <Result c={c} text={r.first} preset={demo(r, c)} />
          <label>
            同伴留言（可选）
            <input
              maxLength={400}
              value={r.peer}
              disabled={frozen}
              placeholder="请同伴写下对初稿的理解"
              onChange={(e) => patch({ peer: e.target.value })}
            />
          </label>
          <h3>
            <Feather />
            修订一次，减少歧义
          </h3>
          {demo(r, c) && !frozen && (
            <button
              className="link"
              onClick={() => {
                if (r.revision !== r.first && !confirm('替换当前修订稿？'))
                  return
                patch({ revision: c.demo[3], revisionName: c.demo[0] })
              }}
            >
              查看示例修订稿 <ChevronRight />
            </button>
          )}
          <label>
            修订后的名称
            <input
              maxLength={64}
              value={r.revisionName}
              disabled={frozen}
              onChange={(e) => patch({ revisionName: e.target.value })}
            />
          </label>
          <label>
            修订后的英文公告
            <textarea
              maxLength={700}
              disabled={frozen}
              value={r.revision}
              onChange={(e) => patch({ revision: e.target.value })}
            />
          </label>
          {(r.revision !== r.first || r.revisionName !== r.name) &&
            english(r.revision) && (
              <Result c={c} text={r.revision} after preset={demo2(r, c)} />
            )}
          <label>
            为什么这样改？
            <input
              maxLength={400}
              disabled={frozen}
              value={r.reason}
              placeholder="指出一个可能的误解，解释你的改动。"
              onChange={(e) => patch({ reason: e.target.value })}
            />
          </label>
        </>
      )}
    </>
  )
}
export function Activity(props: Props) {
  const { c, r, patch, page, i, ding, tree } = props,
    locked = page < r.step
  if (page === 0)
    return (
      <>
        <h2>你读到了哪种意思？</h2>
        <p>
          先凭直觉选出两句话中 <b>{c.word.toLowerCase()}</b>{' '}
          的意思。提交后保留你的第一次判断。
        </p>
        {c.baseline.map((t, n) => (
          <div className="question" key={n}>
            <div className="en">
              <b>0{n + 1}</b>
              {t}
            </div>
            <div className="answers">
              {c.choices.map((s, j) => (
                <button
                  aria-pressed={r.initial[n] === j}
                  key={j}
                  disabled={locked}
                  onClick={() => {
                    patch({
                      initial: r.initial.map((v, k) => (k === n ? j : v)),
                    })
                    ding()
                  }}
                >
                  <i />
                  {s}
                </button>
              ))}
            </div>
            {locked && <p>参考理解　{c.choices[c.keys[n]]}</p>}
          </div>
        ))}
        <div className="between">
          <b>这两种用法有什么联系？</b>
          {!locked && (
            <button
              className="link"
              onClick={() => patch({ idea: '暂不确定' })}
            >
              暂不确定
            </button>
          )}
        </div>
        <textarea
          aria-label="初始联系"
          maxLength={500}
          disabled={locked}
          value={r.idea}
          onChange={(e) => patch({ idea: e.target.value })}
          placeholder="用中文或英文写下你的想法，或选择暂不确定。"
        />
      </>
    )
  if (page === 1) return <Museum {...props} />
  if (page === 2)
    return (
      <>
        <div className="between wrap">
          <h2>来自{c.place}的请求</h2>
          <button className="link" onClick={tree}>
            <TreeDeciduous />
            查看生命树
          </button>
        </div>
        <p>{c.mission} 选择一项行动，海岛地图会同步变化。</p>
        <div className="note">
          <b>{c.link}</b>　{c.guide}
        </div>
        {c.tasks.map((t, n) => {
          const a = r.attempts[n],
            j = a[a.length - 1],
            ok = done(r, c, n)
          return (
            <div
              className={
                'question village ' +
                (ok ? 'completed' : a.length ? 'mistaken' : '')
              }
              key={n}
            >
              <div className="situation">
                <Scene r={r} n={n} mini />
                <div className="row resident">
                  <div
                    className="face"
                    style={{
                      backgroundPosition:
                        ((2 * i + n) % 3) * 50 +
                        '% ' +
                        Math.floor((2 * i + n) / 3) * 100 +
                        '%',
                    }}
                  />
                  <div>
                    <b>
                      {t.name} · {t.job}
                    </b>
                    <div className="en">{t.say}</div>
                  </div>
                </div>
              </div>
              <div className="answers">
                {t.actions.map((action, k) => (
                  <button
                    disabled={ok || j === k}
                    aria-pressed={j === k}
                    key={k}
                    onClick={() => {
                      patch({
                        attempts: r.attempts.map((v, l) =>
                          l === n ? [...v, k] : v,
                        ),
                      })
                      ding(k === t.key)
                    }}
                  >
                    {j === k && ok && <Check />}
                    {action}
                  </button>
                ))}
              </div>
              {a.length > 0 && (
                <div role="status" className={ok ? 'success' : 'retry'}>
                  <strong>{ok ? '✓ 任务完成' : '再试一次'}</strong>　
                  {t.effects[j]}
                  <br />
                  {t.why}
                  {!ok && (
                    <small>
                      重新判断，直接选择另一项行动。前一次决定会保留在行动叶中。
                    </small>
                  )}
                </div>
              )}
            </div>
          )
        })}
        <label>
          {c.notice}
          <textarea
            disabled={locked}
            maxLength={500}
            value={r.notice}
            onChange={(e) => patch({ notice: e.target.value })}
            placeholder="完成两件事，再写一条通知（至少 3 个英文词）。"
          />
        </label>
      </>
    )
  if (page === 3) return <Lab {...props} />
  if (locked) return <TransferReview c={c} r={r} />
  return (
    <>
      <h2>把规律带到新语境</h2>
      <p>
        每题点选至少一个英文线索，再独立写出解释。两题一起提交后才能查看参考。
      </p>
      {r.legacyNear && (
        <div className="note">
          已保留旧版提交的近迁移答案。补充远迁移即可重新生成报告。
        </div>
      )}
      {[false, true].map((f) => {
        const sentence = f ? c.far.sentence : c.transfer,
          selected = f ? r.farClues : r.clues,
          frozen = r.legacyNear && !f
        return (
          <div key={sentence} className="question transferTask">
            <h3>{f ? '02　远迁移 · 换一个词' : '01　近迁移 · 熟词新境'}</h3>
            <div className="words">
              {sentence.split(' ').map((w, n) => (
                <button
                  key={n}
                  aria-pressed={selected.includes(n)}
                  disabled={frozen}
                  onClick={() => {
                    const list = selected.includes(n)
                      ? selected.filter((v) => v !== n)
                      : [...selected, n]
                    patch(f ? { farClues: list } : { clues: list })
                  }}
                >
                  {w}
                </button>
              ))}
            </div>
            <label>
              {f
                ? c.far.prompt
                : '这里的 ' +
                  c.word.toLowerCase() +
                  ' 是什么意思？哪些线索支持你的理解？'}
              <textarea
                maxLength={700}
                disabled={frozen}
                value={f ? r.far : r.transfer}
                onChange={(e) =>
                  patch(
                    f ? { far: e.target.value } : { transfer: e.target.value },
                  )
                }
                placeholder={
                  f
                    ? '说明具体形象与新用法之间的联系。'
                    : '根据你标记的词，用自己的话解释。'
                }
              />
            </label>
            <small>
              {selected.length
                ? '已标记　' +
                  selected.map((j) => tokens(sentence)[j]).join(' · ')
                : '还未选择线索'}
            </small>
          </div>
        )
      })}
      <small>提交后可以对照自己的解释与参考答案。</small>
    </>
  )
}
export function Summary({ c, r, tree }: Pair & { tree: () => void }) {
  return (
    <>
      <div className="between wrap">
        <h2>
          <Medal /> 探索完成 · {c.word}
        </h2>
        <button className="secondary" onClick={tree}>
          <TreeDeciduous />
          我的生命树
        </button>
      </div>
      <div className="reward row">
        <Seal i={cases.indexOf(c)} />
        <div>
          <b>「{names[cases.indexOf(c)]}」纪念章已收入探索手册</b>
          <small>
            完成了 5 个任务　·　{new Date(r.updated).toLocaleString('zh-CN')}
          </small>
        </div>
      </div>
      <h3>01　初始判断与证据</h3>
      {r.initial.map((v, j) => (
        <p key={j}>
          {c.baseline[j]}
          <br />
          首答　{c.choices[v]}　 /　参考　{c.choices[c.keys[j]]}
        </p>
      ))}
      <p>
        起初　{r.idea}
        <br />
        收集证据后　{r.link}
      </p>
      {r.proof.filter(Boolean).map((id) => (
        <p key={id}>
          {evidence(id)?.sentence}
          <Source row={evidence(id)!} />
        </p>
      ))}
      <div className="recordStrip">
        {c.senses.map(([name], j) => (
          <span key={j}>
            {name} · {progress(r, c, j).label}
          </span>
        ))}
      </div>
      <h3>02　岛上行动 · 已完成 2 / 2</h3>
      {c.tasks.map((t, j) => (
        <p key={j}>
          <b>
            {t.name} · {r.attempts[j].length} 次行动
          </b>
          {r.attempts[j].map((v, k) => (
            <span key={k}>
              <br />
              {t.actions[v]} → {t.effects[v]}
            </span>
          ))}
        </p>
      ))}
      <div className="note">我的通知　{r.notice}</div>
      <h3>03　表达修订</h3>
      <p>
        初稿 · {demo(r, c) ? '示例' : '自主创作'} · {r.name}　{r.first}
        <br />
        预期　{r.intent}
      </p>
      <Result c={c} text={r.first} preset={demo(r, c)} />
      {r.peer && <p>同伴留言　{r.peer}</p>}
      <p>
        修订 · {demo2(r, c) ? '示例' : '自主创作'} · {r.revisionName}　
        {r.revision}
        <br />
        原因　{r.reason}
      </p>
      <Result c={c} text={r.revision} preset={demo2(r, c)} after />
      <h3>04　已完成迁移 · 解释待复核</h3>
      <TransferReview c={c} r={r} />
      <h3>05　复核量规</h3>
      <p>
        情境行动每项 1 分，首选正确{' '}
        {r.attempts.filter((a, j) => a[0] === c.tasks[j].key).length} /
        2。开放题待复核，不计零分或满分。
      </p>
      <p>
        词义联系 3 分（辨义、联系、证据） · 表达修订 3 分（切题、歧义、澄清） ·
        迁移 2 分（近迁移结合线索解释词义 1 分，远迁移说明共同规律 1
        分）。示例和自主作答分别标注。
      </p>
    </>
  )
}
