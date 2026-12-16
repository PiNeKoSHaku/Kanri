import type { QuestBg } from '../db'
import { BOARD, UNIT_RADIUS, type Point, type Stage } from '../quests/types'
import type { ShotResult } from '../lib/sim'

export interface PlacedUnit extends Point {
  slot: number
}

const COLORS = ['#e5533d', '#2f80ed', '#2e9e4f', '#d9a400']
const ROLE_FILL: Record<string, string> = { boss: '#b3261e', midBoss: '#c2561f', mob: '#8a6d3b', book: '#7a4fd1' }

interface Props {
  stage: Stage
  units: PlacedUnit[]
  shots: (ShotResult & { angle: number })[]
  /** 表示する候補の番号（0始まり）。指定がなければすべて表示。 */
  visible?: boolean[]
  bg?: QuestBg
  /** trueのとき、押したまま動かしても位置を返す（方向をなぞって決めるため） */
  drag?: boolean
  onTap: (p: Point) => void
}

/** 盤面のSVG。クリック/タップした位置を盤面座標で返す。 */
export function QuestBoard({ stage, units, shots, visible, bg, drag, onTap }: Props) {
  const H = BOARD.height
  const tap = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const rect = svg.getBoundingClientRect()
    onTap({
      x: ((e.clientX - rect.left) / rect.width) * BOARD.width,
      y: ((e.clientY - rect.top) / rect.height) * H,
    })
  }
  return (
    <svg
      viewBox={`0 0 ${BOARD.width} ${H}`}
      className="quest-board"
      style={drag ? { touchAction: 'none' } : undefined}
      onPointerDown={tap}
      onPointerMove={(e) => drag && e.buttons === 1 && tap(e)}
    >
      <rect width={BOARD.width} height={H} fill="#3a3a44" />
      {bg && (
        <image
          href={bg.image}
          x={-((bg.left ?? 0) / 100) * ((BOARD.width * 100) / (bg.wshown ?? 100))}
          y={-(bg.top / 100) * ((H * 100) / bg.shown)}
          width={(BOARD.width * 100) / (bg.wshown ?? 100)}
          height={(H * 100) / bg.shown}
          preserveAspectRatio="none"
          opacity={0.9}
        />
      )}
      {stage.objects.map((o, i) =>
        o.type === 'warp' ? (
          <circle key={i} cx={o.x} cy={o.y} r={o.r} fill="#6b2fd1" opacity={0.85} />
        ) : o.type === 'mine' ? (
          <g key={i}>
            <circle cx={o.x} cy={o.y} r={2.4} fill="#7cc23a" stroke="#1d3d0a" strokeWidth={0.5} />
          </g>
        ) : null,
      )}
      {stage.enemies.map((e) => (
        <g key={e.id}>
          <circle cx={e.x} cy={e.y} r={e.r} fill={ROLE_FILL[e.role]} opacity={0.75} stroke="#fff" strokeWidth={0.4} />
          <text x={e.x} y={e.y + 1.2} textAnchor="middle" fontSize={3.2} fill="#fff">{e.name}</text>
        </g>
      ))}
      {shots.map((s, i) => (visible?.[i] === false ? null : (
        <polyline
          key={i}
          points={s.path.map((p) => `${p.x},${p.y}`).join(' ')}
          fill="none"
          stroke={['#ffd54a', '#7fe0ff', '#ff9ad5'][i] ?? '#fff'}
          strokeWidth={i === 0 ? 1.2 : 0.7}
          strokeLinejoin="round"
        />
      )))}
      {units.map((u) => (
        <g key={u.slot}>
          <circle cx={u.x} cy={u.y} r={UNIT_RADIUS} fill={COLORS[u.slot]} stroke="#fff" strokeWidth={0.6} />
          <text x={u.x} y={u.y + 1.3} textAnchor="middle" fontSize={4} fill="#fff" fontWeight="bold">{u.slot + 1}</text>
        </g>
      ))}
    </svg>
  )
}
