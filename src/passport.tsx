import { CloudSun, Footprints, LockKeyhole } from 'lucide-react'
import { cases, Run } from './model'

export const names = ['双岛联络员', '花径守护者', '云港领航员']
export function Seal({ i, earned = true }: { i: number; earned?: boolean }) {
  const Icon = earned ? [Arch, Footprints, CloudSun][i] : LockKeyhole
  return (
    <div
      className={'seal badge' + i + (earned ? ' earned' : '')}
      aria-label={earned ? names[i] : '未解锁'}
    >
      <div>{cases[i].word}</div>
      <span>
        ✦ <Icon /> ✦
      </span>
      <small>{earned ? names[i] : '等待探索'}</small>
    </div>
  )
}
export function Passport({
  runs,
  show,
}: {
  runs: Run[]
  show: (i: number) => void
}) {
  return (
    <div className="passport">
      {runs.map((r, i) => (
        <button
          disabled={r.step !== 5}
          onClick={() => show(i)}
          aria-label={'查看 ' + r.word + ' 报告'}
          key={i}
        >
          <Seal i={i} earned={r.step === 5} />
        </button>
      ))}
    </div>
  )
}

export function Arch() {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M3 23V9m26 14V9M2 14h28M3 10h26M6 14v8a10 10 0 0 1 20 0v-8M10 10v4m6-4v4m6-4v4M2 26q3-3 7 0t7 0 7 0 7 0" />
    </svg>
  )
}
