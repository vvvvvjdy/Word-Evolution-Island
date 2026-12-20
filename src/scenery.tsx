import {
  Check,
  AlertTriangle,
  MessagesSquare,
  CalendarOff,
  Boxes,
  Ship,
  Brush,
  History,
  Route,
  Footprints,
  Trash2,
  Server,
  Umbrella,
  Files,
  Flag,
  Anchor,
} from 'lucide-react'
import { cases, Run, done } from './model'

const mistakes = [
  [MessagesSquare, null, CalendarOff],
  [null, Boxes, Ship],
  [Brush, History, null],
  [Route, null, Footprints],
  [null, Trash2, Server],
  [Umbrella, Files, null],
]
function Pennants() {
  return (
    <g className="flags">
      <path d="M8 8Q60 37 112 8" fill="none" stroke="#5e4028" strokeWidth="2" />
      {Array.from({ length: 9 }, (_, j) => (
        <path
          key={j}
          transform={`translate(${10 + j * 11.6} ${10 + 12 * (1 - ((j - 4) / 4) ** 2)}) rotate(${(j - 4) * -6})`}
          d="M-4 0H5L0 13Z"
          fill={['#ff6840', '#fff4a6', '#2aaf9e'][j % 3]}
          stroke="#fff6c3"
          strokeWidth=".7"
        />
      ))}
    </g>
  )
}
function SuccessArt({ id }: { id: number }) {
  const ink = '#163f56',
    paper = '#fff4be'
  return (
    <svg
      viewBox="0 0 120 86"
      className="prop"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {id === 0 ? (
        <g transform="rotate(-6 60 45)">
          <path d="M8 5V38M112 5V38" stroke="#7a4021" strokeWidth="4" />
          <path d="M8 5V37M112 5V37" stroke="#ffdb87" strokeWidth="1.5" />
          <circle cx="8" cy="5" r="4" fill="#fff2ad" />
          <circle cx="112" cy="5" r="4" fill="#fff2ad" />
          <Pennants />
          <path d="M3 38H117" stroke="#60311d" strokeWidth="6" />
          <path d="M3 36H117" stroke="#ffe085" strokeWidth="4" />
          <path
            d="M49 37H71V62L60 74 49 62Z"
            fill="#bd3731"
            stroke="#ffde76"
            strokeWidth="2"
          />
          <path
            d="M54 51L59 56 67 45"
            stroke={paper}
            strokeWidth="3"
            fill="none"
          />
        </g>
      ) : id === 1 ? (
        <g>
          <path d="M8 75V4M112 75V4" stroke="#875832" strokeWidth="4" />
          <Pennants />
          <path
            d="M1 70L14 61H106L119 70V78Q60 87 1 78Z"
            fill="#a06034"
            stroke="#75411a"
            strokeWidth="2"
          />
          <ellipse cx="60" cy="70" rx="59" ry="9" fill="#ffd588" />
          {[26, 91, 45, 73].map((x, j) => (
            <g
              key={x}
              transform={`translate(${x} ${j < 2 ? 44 : 52})`}
              stroke="#663f34"
              strokeWidth="1.6"
            >
              <path d="M-5 13V26M5 13V26" stroke={ink} strokeWidth="5" />
              <path
                d="M-10 18L-9 4Q0 -6 9 4L10 18Z"
                fill={['#de5743', '#3fa8bc', '#ffb335', '#42b388'][j]}
              />
              <circle cy="-6" r="9" fill="#ffe1ab" />
              <path
                d="M-10 -4Q-12 -19 0 -17Q12 -18 10 -4L3 -10Q0 -6 -10 -4"
                fill={j % 2 ? '#694333' : '#bc6630'}
              />
              <circle cx="-3" cy="-5" r="1" fill={ink} stroke="none" />
              <circle cx="3" cy="-5" r="1" fill={ink} stroke="none" />
              <path d="M-2 -2Q0 0 2 -2" strokeWidth=".9" fill="none" />
            </g>
          ))}
        </g>
      ) : id === 2 ? (
        <g>
          <ellipse cx="60" cy="73" rx="57" ry="9" fill="#16385566" />
          <path
            d="M5 63L10 22Q12 14 22 14L85 10Q101 11 109 25L116 56V68L84 73 7 69Z"
            fill="#189c7d"
            stroke={ink}
            strokeWidth="3"
          />
          <path
            d="M10 24L85 19Q96 18 103 24L96 14 86 11 21 14Q10 15 10 24"
            fill={paper}
          />
          <path d="M7 51L83 53L113 48V56L83 62 7 58Z" fill="#ffe69a" />
          {[14, 32, 50, 68].map((x) => (
            <rect
              key={x}
              x={x}
              y="26"
              width="14"
              height="20"
              rx="2"
              fill="#23516c"
              stroke="#c7f4df"
            />
          ))}
          <path d="M89 24L101 25 110 44 88 47Z" fill="#254763" stroke={paper} />
          <path d="M92 43L100 30" stroke="#7bcada" strokeWidth="3" />
          {[22, 68, 105].map((x) => (
            <g key={x}>
              <circle cx={x} cy="69" r="10" fill={ink} />
              <circle cx={x} cy="69" r="5" fill="#e6eada" />
            </g>
          ))}
          <circle cx="93" cy="62" r="4" fill="#fffac4" />
        </g>
      ) : id === 3 ? (
        <g>
          <path d="M60 80V26" stroke="#7e4b2c" strokeWidth="11" />
          <rect
            x="23"
            y="6"
            width="74"
            height="60"
            rx="8"
            fill={ink}
            stroke="#efb959"
            strokeWidth="4"
          />
          <path
            d="M60 14Q69 21 81 23Q81 49 60 58Q39 49 39 23Q51 21 60 14"
            fill="#219c89"
            stroke={paper}
            strokeWidth="2.5"
          />
          <path
            d="M53 36V29A7 7 0 1 1 67 29V36"
            fill="none"
            stroke={paper}
            strokeWidth="4"
          />
          <rect x="49" y="33" width="22" height="14" rx="3" fill={paper} />
          <circle cx="60" cy="39" r="2.5" fill={ink} />
        </g>
      ) : id === 4 ? (
        <g>
          <path d="M28 77V6" stroke="#814422" strokeWidth="6" />
          <path
            className="flags"
            d="M31 8C50 1 65 19 94 10L89 40C62 51 50 29 31 39Z"
            fill="#dc5436"
            stroke={paper}
            strokeWidth="2"
          />
          <path d="M51 12L70 36M70 17L51 31" stroke={paper} strokeWidth="4" />
          <circle
            cx="81"
            cy="59"
            r="25"
            stroke="#ffbd58"
            strokeWidth="3"
            fill={ink}
          />
          <Anchor x="64" y="42" width="34" height="34" color={paper} />
        </g>
      ) : (
        <g>
          {[0, 1, 2].map((j) => (
            <g key={j} transform={`translate(0 ${j * 13})`}>
              <rect
                x="16"
                y="38"
                width="83"
                height="15"
                rx="5"
                stroke="#e4b063"
                fill={ink}
                strokeWidth="2"
              />
              <circle fill="#7dfdde" cx="27" cy="46" r="3" />
              <path d="M39 46H72" stroke="#679aaa" strokeWidth="3" />
            </g>
          ))}
          <path
            d="M36 45C8 45 14 16 32 17C46 -6 73 2 76 15C101 12 111 45 86 45Z"
            fill="#e6ffff"
            stroke="#4198b0"
            strokeWidth="3"
          />
          <path
            d="M44 26L54 36 72 17"
            fill="none"
            stroke="#11957b"
            strokeWidth="6"
          />
        </g>
      )}
    </svg>
  )
}
export function Scene({
  r,
  n,
  mini = false,
}: {
  r: Run
  n: number
  mini?: boolean
}) {
  const i = cases.findIndex((c) => c.word === r.word),
    c = cases[i],
    t = c.tasks[n],
    id = i * 2 + n,
    last = r.attempts[n].at(-1),
    ok = done(r, c, n),
    state = ok ? 'good' : last == null ? 'waiting' : 'wrong',
    label = t.scene[(last ?? -1) + 1],
    Wrong = last == null ? Flag : mistakes[id][last]
  if (!mini && last == null) return null
  const visual = (
    <div
      key={last}
      className={'change loc' + id + ' ' + state}
      role="img"
      aria-label={t.name + ' · ' + label}
    >
      {ok ? (
        <>
          <SuccessArt id={id} />
          <i className="sparkle">✦</i>
          <i className="sparkle snd">✦</i>
        </>
      ) : (
        <div className="signal">
          {Wrong && <Wrong />}
          {last != null && <b>!</b>}
        </div>
      )}
    </div>
  )
  if (!mini) return visual
  return (
    <div className={'vignette s' + i + ' ' + state} data-action={last}>
      {id === 0 && !ok && <div className="barricade" aria-hidden="true" />}
      {visual}
      <span>
        {ok ? <Check /> : last != null ? <AlertTriangle /> : <Flag />}
        {label}
      </span>
    </div>
  )
}
export function MapChanges({ runs }: { runs: Run[] }) {
  return (
    <>
      {runs.map((r) => (
        <div className="territory" key={r.word}>
          {[0, 1].map((n) => (
            <Scene key={n} r={r} n={n} />
          ))}
        </div>
      ))}
    </>
  )
}
