import { BOARD, UNIT_RADIUS, type AbilityId, type Point, type Stage } from '../quests/types'

/** 貫通：敵をすり抜ける（壁だけ反射）。反射：敵でも跳ね返る。 */
export type ShotType = 'pierce' | 'bounce'

export interface ShotInput {
  from: Point
  /** ラジアン。0=右、π/2=下（画面座標）。 */
  angle: number
  type: ShotType
  abilities: AbilityId[]
  /** すでに持っている地雷の数 */
  mines: number
  /** ヒットチャージウォールで触れた壁面数（0〜4）。最初は0。 */
  length?: number
}

export interface ShotResult {
  path: Point[]
  hitEnemies: string[]
  minesCollected: number
  warped: boolean
  wallsTouched: number
  /** 打ってから最初に壁に当たるまでの距離。短いと、壁側へ正確に打つのが難しい。 */
  firstWallDist: number
  score: number
  notes: string[]
}

const STEP = 0.5
/** 盤面1往復ぶん(約100)×反射2回ぶん伸ばして 320 → 520 */
const DEFAULT_LENGTH = 520

/** ヒットチャージウォール：触れた面数ごとの倍率 */
const CHARGE = [1, 1, 2, 10, 25]

/** 1発分の軌道を近似して、当たった敵や点数を数える。実際の物理とはずれるので目安。 */
export function simulate(stage: Stage, shot: ShotInput): ShotResult {
  const r = UNIT_RADIUS
  let { x, y } = shot.from
  let dx = Math.cos(shot.angle)
  let dy = Math.sin(shot.angle)
  const path: Point[] = [{ x, y }]
  const hit = new Set<string>()
  const order: string[] = []
  const taken = new Set<number>()
  const sides = new Set<string>()
  const notes: string[] = []
  let mines = shot.mines
  let collected = 0
  let warped = false
  let score = 0
  const bookAfterMines: string[] = []
  const total = shot.length ?? DEFAULT_LENGTH
  const antiWarp = shot.abilities.includes('antiWarp')
  let hitPointLast = 0
  let firstWallDist = Infinity

  for (let d = 0; d < total; d += STEP) {
    x += dx * STEP
    y += dy * STEP
    let bent = false
    const wallsBefore = sides.size
    if (x < r) { x = r; dx = Math.abs(dx); sides.add('left'); bent = true }
    if (x > BOARD.width - r) { x = BOARD.width - r; dx = -Math.abs(dx); sides.add('right'); bent = true }
    if (y < r) { y = r; dy = Math.abs(dy); sides.add('top'); bent = true }
    if (y > BOARD.height - r) { y = BOARD.height - r; dy = -Math.abs(dy); sides.add('bottom'); bent = true }

    if (sides.size > wallsBefore && firstWallDist === Infinity) firstWallDist = d
    stage.objects.forEach((o, i) => {
      if (o.type === 'mine' && !taken.has(i) && Math.hypot(x - o.x, y - o.y) < r + 2) {
        taken.add(i)
        mines++
        collected++
      }
      if (o.type === 'warp' && !antiWarp && !warped && Math.hypot(x - o.x, y - o.y) < o.r) {
        warped = true
        notes.push('ワープに入る（行き先は読めない）')
      }
    })
    if (warped) { path.push({ x, y }); break }

    for (const e of stage.enemies) {
      if (Math.hypot(x - e.x, y - e.y) < r + e.r) {
        if (!hit.has(e.id)) {
          const early = e.after?.filter((id) => !hit.has(id)) ?? []
          hit.add(e.id)
          order.push(e.id)
          const charge = CHARGE[Math.min(sides.size, 4)]
          if (e.role === 'book') {
            const base = 10 * (1 + mines) * charge
            score += early.length > 0 ? base * 0.1 : base
            if (e.after) {
              if (early.length === 0) score += 40
              else {
                score -= 40
                notes.push('先に触れるべき敵に触れる前に本に当たる')
              }
            }
            if (mines > 0) bookAfterMines.push(e.id)
          } else if (e.avoid) {
            score -= 150
          } else {
            score += 4
          }
        }
        if (shot.type === 'bounce') {
          const nx = x - e.x, ny = y - e.y
          const n = Math.hypot(nx, ny) || 1
          const dot = dx * (nx / n) + dy * (ny / n)
          if (dot < 0) { dx -= 2 * dot * (nx / n); dy -= 2 * dot * (ny / n); bent = true }
        }
      }
    }
    if (bent || d - hitPointLast > 6) { path.push({ x, y }); hitPointLast = d }
  }
  path.push({ x, y })

  for (const e of stage.enemies) {
    if (e.last && hit.has(e.id) && order[order.length - 1] !== e.id) {
      score -= 25
      notes.push(`${e.name}より後に別の敵に触れる`)
    }
  }
  const groups = new Map<string, string[]>()
  for (const e of stage.enemies) if (e.linkGroup) groups.set(e.linkGroup, [...(groups.get(e.linkGroup) ?? []), e.id])
  for (const [name, ids] of groups) {
    if (ids.every((id) => hit.has(id))) {
      score += 30
      notes.push(`${name}を同時に処理`)
    }
  }
  if (collected > 0) score += collected * 3
  if (bookAfterMines.length) notes.push(`地雷${mines}個持ちで本に当たる`)
  if (warped) score -= 15
  return { path, hitEnemies: [...hit], minesCollected: collected, warped, wallsTouched: sides.size, firstWallDist, score, notes }
}

/** 全方向を試して、点数の高い順に上位を返す。近い角度は1本にまとめる。 */
/** 最初の壁までの距離がこれより短い方向は、壁に近すぎて狙いにくいので避ける。 */
export const CLOSE_WALL = 15

export function bestShots(
  stage: Stage,
  base: Omit<ShotInput, 'angle'>,
  count = 3,
  avoidCloseWall = false,
): (ShotResult & { angle: number })[] {
  const all: (ShotResult & { angle: number })[] = []
  for (let deg = 0; deg < 360; deg += 1) {
    const angle = (deg * Math.PI) / 180
    all.push({ ...simulate(stage, { ...base, angle }), angle })
  }
  all.sort((a, b) => b.score - a.score)
  const usable = avoidCloseWall ? all.filter((s) => s.firstWallDist >= CLOSE_WALL) : all
  const picked: typeof all = []
  for (const s of usable) {
    if (picked.every((p) => Math.abs(angleDiff(p.angle, s.angle)) > (8 * Math.PI) / 180)) picked.push(s)
    if (picked.length >= count) break
  }
  return picked
}

function angleDiff(a: number, b: number) {
  const d = (a - b) % (2 * Math.PI)
  return d > Math.PI ? d - 2 * Math.PI : d < -Math.PI ? d + 2 * Math.PI : d
}
