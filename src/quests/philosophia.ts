import type { Quest, Stage } from './types'

/**
 * フィロソフィア（滅絶）。
 * ステージごとの敵・ギミックの位置はスクショから入れる（layoutPending）。
 * 立ち回りのメモは攻略記事より。数値は参考値。
 */
const stage = (no: number, label: string | undefined, goal: string, tips: string[]): Stage => ({
  no,
  label,
  enemies: [],
  objects: [],
  goal,
  tips,
  layoutPending: true,
})

export const philosophia: Quest = {
  id: 'philosophia',
  name: 'フィロソフィア',
  difficulty: '滅絶',
  boss: 'フィロソフィア',
  element: '光',
  gimmicks: ['warp', 'mine', 'virusWind', 'reflectLimit', 'damageLink', 'hitChargeWall'],
  required: ['antiWarp', 'mineSweeper', 'antiWind'],
  recommended: ['マクスウェル', 'リズム', 'ヴァスコダガマ', 'リンネ', 'マッドハッター'],
  notes: [
    '反射制限のため貫通キャラが主体。',
    'ダメージリンク：自分の番に触れた敵同士でダメージを共有し、触れた数で均等に分かれる。',
    '本は地雷を持って攻撃するとダメージが大きく上がる（内部弱点）。',
    'ヒットチャージウォールは壁4面に触れると攻撃力アップ。',
    'ボスの攻撃：下1ターン割合、右2ターン、左5ターン、上9ターン（即死級）。',
  ],
  stages: [
    stage(1, undefined, 'ゾンビ2体に触れてから、地雷を持って本を攻撃', ['角から引っ張るルートが安定。']),
    stage(2, undefined, 'ゾンビ2体に触れてから本を攻撃（地雷2個持ちが理想）', ['右上と左下の目玉は基本無視。']),
    stage(3, undefined, 'フェンリル3体を同時に処理', ['HPが低いフェンリルには触れない。', '遅延守護獣が有効。']),
    stage(4, '中ボス', '目玉を処理→中ボスに触れる→壁4面→地雷を持って本を攻撃', ['2〜3回繰り返す。']),
    {
      ...stage(5, undefined, '土偶に触れ、地雷2個持ちで本を攻撃', [
        '右の土偶から優先して処理する。',
        '基本は地雷の位置がヒント。横軸で本を右から殴る、または縦軸か∞で本を上下から殴る（ほとんどこの2パターン）。',
        '蘇生なし。',
      ]),
      // 位置は攻略動画のスクショから目測で起こした値（盤面幅=100）。要確認。
      layoutPending: false,
      enemies: [
        { id: 'book', name: '本', role: 'book', x: 50.6, y: 55.1, r: 6, mineBoost: true },
        { id: 'dogu1', name: '土偶', role: 'mob', x: 10.8, y: 36.1, r: 7 },
        { id: 'dogu2', name: '土偶', role: 'mob', x: 12.0, y: 69.0, r: 7 },
        { id: 'dogu3', name: '土偶', role: 'mob', x: 87.3, y: 31.0, r: 7 },
        { id: 'dogu4', name: '土偶', role: 'mob', x: 76.6, y: 96.8, r: 7 },
      ],
      objects: [
        { type: 'warp', x: 10.8, y: 15.8, r: 5 },
        { type: 'warp', x: 50.6, y: 31.0, r: 5 },
        { type: 'warp', x: 80.4, y: 42.4, r: 5 },
        { type: 'warp', x: 83.5, y: 66.5, r: 5 },
        { type: 'warp', x: 50.6, y: 79.1, r: 5 },
        { type: 'warp', x: 10.8, y: 94.3, r: 5 },
        { type: 'mine', x: 40.5, y: 33.5 },
        { type: 'mine', x: 70.9, y: 55.1 },
        { type: 'mine', x: 95.6, y: 55.1 },
        { type: 'mine', x: 40.5, y: 76.6 },
        { type: 'mine', x: 32.9, y: 103.8 },
      ],
    },
    stage(6, 'ボス1', '覚醒前：ゾンビ処理後に本。覚醒後：ボス→壁4面→弱点', ['目玉に先に触れない。']),
    stage(7, 'ボス2', '土偶をダメージリンクで処理。クロスドクロ後にボス→本の順', ['ボス付近の目玉は避ける。']),
    stage(8, 'ボス3', 'フェンリル3体を同時処理→ボス→壁4面→本', ['目玉への接触を避ける。']),
  ],
  sources: [
    'https://jptrends.hatenablog.jp/entry/2026/11/09/052610',
    'https://game.technophere.com/monst/quest/839526/',
  ],
}
