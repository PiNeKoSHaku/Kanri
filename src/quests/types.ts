/**
 * 攻略用のクエストデータの形式。
 *
 * 座標は盤面の左上を (0, 0)、右下を (BOARD.width, BOARD.height) とする。
 * 単位は「盤面の幅を100」としたときの大きさで、端末の画面サイズには依存しない。
 * 盤面は、スクショの赤い枠（壁）の内側。縦横比は全ステージ共通で 100:114。
 */
export const BOARD = { width: 100, height: 114 } as const

/** 自分の駒の半径（盤面の幅100に対して）。実際のプレイと比べて調整する。 */
export const UNIT_RADIUS = 4.5

export interface Point {
  x: number
  y: number
}

/** クエストに出るギミック。ルート計算で扱うものを列挙する。 */
export type GimmickId =
  | 'warp' // ワープ
  | 'mine' // 地雷
  | 'virusWind' // 感染ウィルスウィンド
  | 'reflectLimit' // 反射制限
  | 'damageLink' // ダメージリンク
  | 'hitChargeWall' // ヒットチャージウォール
  | 'damageWall' // ダメージウォール
  | 'gravityBarrier' // 重力バリア
  | 'block' // ブロック

export const GIMMICK_LABELS: Record<GimmickId, string> = {
  warp: 'ワープ',
  mine: '地雷',
  virusWind: '感染ウィルスウィンド',
  reflectLimit: '反射制限',
  damageLink: 'ダメージリンク',
  hitChargeWall: 'ヒットチャージウォール',
  damageWall: 'ダメージウォール',
  gravityBarrier: '重力バリア',
  block: 'ブロック',
}

/** キャラが持つ対策アビリティなど。 */
export type AbilityId = 'antiWarp' | 'mineSweeper' | 'flying' | 'antiWind' | 'antiDamageWall' | 'antiGravity'

export const ABILITY_LABELS: Record<AbilityId, string> = {
  antiWarp: 'アンチワープ',
  mineSweeper: 'マインスイーパー',
  flying: '飛行',
  antiWind: 'アンチウィンド',
  antiDamageWall: 'アンチダメージウォール',
  antiGravity: 'アンチ重力バリア',
}

export type EnemyRole = 'boss' | 'midBoss' | 'mob' | 'book'

export interface Enemy {
  /** ステージ内で一意 */
  id: string
  name: string
  role: EnemyRole
  /** 中心の位置 */
  x: number
  y: number
  /** 当たり判定の半径 */
  r: number
  /** 弱点の位置（敵の中心からの相対位置）。内部弱点も含む。 */
  weakPoints?: Point[]
  /** 反射制限：反射タイプが触れると減速する */
  reflectLimit?: boolean
  /** 地雷を持って攻撃するとダメージが上がる（フィロソフィアの本など） */
  mineBoost?: boolean
  /** 触れずにおきたい敵（ダメージリンクで分配されると困るなど） */
  avoid?: boolean
  /** 同じ名前の敵は、1発で全部に触れる（同時処理する）と点数が上がる */
  linkGroup?: string
  /** この敵より先に触れておきたい敵のid（ダメージリンクで先に触れた敵を巻き込むため） */
  after?: string[]
  /** 1発の中で最後に触れたい（ダメージリンクで、触れた敵にダメージを分けるため） */
  last?: boolean
  note?: string
}

export type FieldObject =
  | { type: 'warp'; x: number; y: number; r: number }
  | { type: 'mine'; x: number; y: number }
  | { type: 'block'; x: number; y: number; w: number; h: number }
  | { type: 'gravityBarrier'; x: number; y: number; r: number }

export type WallSide = 'top' | 'right' | 'bottom' | 'left'

/** ルート集の1件。駒の位置と、打つ方向（角度）を覚えておく。 */
export interface Route {
  name: string
  note?: string
  /** 駒1〜4の位置。slot は 0〜3。 */
  units: { slot: number; x: number; y: number }[]
  /** 打つ駒ごとの角度（度、右が0・下が90）と種類 */
  shots: { slot: number; angle: number; type?: 'pierce' | 'bounce' }[]
}

export interface Stage {
  no: number
  /** 「中ボス」「ボス1」など */
  label?: string
  enemies: Enemy[]
  objects: FieldObject[]
  /** 壁の特殊効果 */
  walls?: {
    /** ヒットチャージウォール：この面数に触れると攻撃力が上がる */
    hitCharge?: number
    damageWall?: WallSide[]
  }
  /** Claudeに頼んで登録した、既知のルート集 */
  routes?: Route[]
  /** このステージで目指すこと（ルート計算の点数づけに使う） */
  goal?: string
  /** 攻略メモ */
  tips: string[]
  /** 敵やギミックの位置がまだ入っていない（スクショ待ち） */
  layoutPending?: boolean
}

export interface Quest {
  id: string
  name: string
  /** 「滅絶」など */
  difficulty: string
  boss: string
  element: '火' | '水' | '木' | '光' | '闇'
  gimmicks: GimmickId[]
  /** 必須級の対策 */
  required: AbilityId[]
  /** 推奨のキャラ（名前だけ） */
  recommended?: string[]
  notes: string[]
  stages: Stage[]
  sources?: string[]
}
