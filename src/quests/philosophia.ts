import type { Quest, Stage } from './types'

/**
 * フィロソフィア（滅絶）。
 * ステージごとの敵・ギミックの位置はスクショから入れる（layoutPending）。
 * 立ち回りのメモは攻略記事より。数値は参考値。
 */
const BOSS_BOARD_HEIGHT = 114
const stage = (no: number, label: string | undefined, goal: string, tips: string[]): Stage => ({
  no,
  boardHeight: [4, 6, 7, 8].includes(no) ? BOSS_BOARD_HEIGHT : undefined,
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
    {
      ...stage(1, undefined, '左下と右上のゾンビ2体に同時に触れてから、地雷を持って本を攻撃', ['左下と右上のゾンビ2体は同時処理が必要。','本に触れる前にゾンビに触れ、本は最後に触れる（ダメージリンクで本のダメージがゾンビに分かれる）。','ほかの雑魚に触れるとダメージが分散するので触れない。','角から引っ張るルートが安定。']),
      // 1戦目は実機スクショ（幅828、盤面の上端y=205）から起こした値。盤面幅=100。
      layoutPending: false,
      enemies: [
        { id: 'book', name: '本', role: 'book', x: 50.1, y: 58.6, r: 6, mineBoost: true, after: ['z3', 'z4'], last: true },
        { id: 'e1', name: '雑魚', role: 'mob', x: 50.7, y: 27.2, r: 8, avoid: true },
        { id: 'e2', name: '雑魚', role: 'mob', x: 9.7, y: 39.3, r: 8, avoid: true },
        { id: 'z3', name: 'ゾンビ', role: 'mob', x: 9.7, y: 75.5, r: 7, linkGroup: 'ゾンビ2体' },
        { id: 'z4', name: 'ゾンビ', role: 'mob', x: 91.8, y: 40.5, r: 7, linkGroup: 'ゾンビ2体' },
        { id: 'e5', name: '雑魚', role: 'mob', x: 91.8, y: 75.5, r: 8, avoid: true },
        { id: 'e6', name: '雑魚', role: 'mob', x: 50.7, y: 90.0, r: 8, avoid: true },
      ],
      objects: [
        { type: 'warp', x: 23.6, y: 93.0, r: 6 },
        { type: 'warp', x: 76.1, y: 93.0, r: 6 },
        { type: 'warp', x: 6.6, y: 106.3, r: 6 },
        { type: 'warp', x: 93.6, y: 106.3, r: 6 },
        { type: 'warp', x: 39.3, y: 109.3, r: 6 },
        { type: 'warp', x: 59.8, y: 109.3, r: 6 },
        { type: 'mine', x: 32.9, y: 42.3 },
        { type: 'mine', x: 67.3, y: 42.3 },
        { type: 'mine', x: 32.9, y: 76.1 },
        { type: 'mine', x: 67.3, y: 76.1 },
      ],
    },
    {
      ...stage(2, undefined, 'ゾンビ2体に触れてから本を攻撃（地雷2個持ちが理想）', ['右上と左下の目玉は基本無視。']),
      // 位置は攻略動画のスクショから目測で起こした値（盤面幅=100）。要確認。
      layoutPending: false,
      enemies: [
        { id: 'book', name: '本', role: 'book', x: 50.6, y: 55.1, r: 6, mineBoost: true },
        { id: 'dogu1', name: '土偶', role: 'mob', x: 15.8, y: 60.1, r: 7 },
        { id: 'dogu2', name: '土偶', role: 'mob', x: 84.2, y: 39.9, r: 7 },
        { id: 'z1', name: 'ゾンビ', role: 'mob', x: 31.6, y: 12.7, r: 6 },
        { id: 'z2', name: 'ゾンビ', role: 'mob', x: 70.3, y: 96.8, r: 6 },
        { id: 'eye1', name: '目玉', role: 'mob', x: 88.0, y: 8.2, r: 4 },
        { id: 'eye2', name: '目玉', role: 'mob', x: 12.0, y: 103.2, r: 4 },
      ],
      objects: [
        { type: 'warp', x: 50.0, y: 1.9, r: 5 },
        { type: 'warp', x: 50.0, y: 19.6, r: 5 },
        { type: 'warp', x: 65.8, y: 39.9, r: 5 },
        { type: 'warp', x: 34.2, y: 71.5, r: 5 },
        { type: 'warp', x: 50.0, y: 91.8, r: 5 },
        { type: 'mine', x: 67.7, y: 7.0 },
        { type: 'mine', x: 14.6, y: 24.7 },
        { type: 'mine', x: 77.2, y: 22.8 },
        { type: 'mine', x: 67.1, y: 69.0 },
        { type: 'mine', x: 32.9, y: 103.2 },
        { type: 'mine', x: 86.1, y: 84.8 },
      ],
    },
    {
      ...stage(3, undefined, 'フェンリル3体を同時に処理', ['HPが低いフェンリルには触れない。','遅延守護獣が有効。','中央に縦の壁があり、左右に水路がある。']),
      // 位置は攻略動画のスクショから目測で起こした値（盤面幅=100）。要確認。
      layoutPending: false,
      enemies: [
        { id: 'fen1', name: 'フェンリル', role: 'mob', x: 12.0, y: 25.9, r: 8 },
        { id: 'fen2', name: 'フェンリル', role: 'mob', x: 84.2, y: 25.9, r: 8 },
        { id: 'fen3', name: 'フェンリル', role: 'mob', x: 48.7, y: 100.6, r: 8 },
      ],
      objects: [
        { type: 'warp', x: 39.2, y: 25.3, r: 5 },
        { type: 'warp', x: 60.8, y: 25.3, r: 5 },
        { type: 'warp', x: 21.5, y: 76.6, r: 5 },
        { type: 'warp', x: 78.5, y: 76.6, r: 5 },
        { type: 'warp', x: 8.9, y: 89.9, r: 5 },
        { type: 'warp', x: 91.1, y: 89.9, r: 5 },
        { type: 'mine', x: 36.1, y: 42.4 },
        { type: 'mine', x: 63.3, y: 42.4 },
        { type: 'mine', x: 48.1, y: 53.8 },
        { type: 'mine', x: 36.1, y: 65.2 },
      ],
    },
    {
      ...stage(4, '中ボス', '目玉を処理→中ボスに触れる→壁4面→地雷を持って本を攻撃', ['まず開幕2ターンで目玉を全処理。','雑魚の蘇生周期：本1→本2→本1目玉1→本2 ／ 本1目玉1→本2→本1→本2目玉1。本2は50%で本1に変化。','ここが最難関。SSは惜しまず使う。']),
      // 位置は攻略動画のスクショから目測で起こした値（盤面幅=100）。要確認。
      layoutPending: false,
      enemies: [
        { id: 'book', name: '本', role: 'book', x: 66.5, y: 70.3, r: 6, mineBoost: true },
        { id: 'mid', name: '中ボス', role: 'midBoss', x: 50.0, y: 48.7, r: 9 },
      ],
      objects: [
        { type: 'warp', x: 50.0, y: 25.3, r: 5 },
        { type: 'warp', x: 20.9, y: 55.7, r: 5 },
        { type: 'warp', x: 78.5, y: 55.1, r: 5 },
        { type: 'warp', x: 50.0, y: 87.3, r: 5 },
        { type: 'warp', x: 8.9, y: 104.4, r: 5 },
        { type: 'warp', x: 91.1, y: 8.2, r: 5 },
        { type: 'mine', x: 31.6, y: 8.2 },
        { type: 'mine', x: 9.5, y: 51.9 },
        { type: 'mine', x: 91.1, y: 58.2 },
        { type: 'mine', x: 91.1, y: 77.2 },
        { type: 'mine', x: 45.6, y: 101.3 },
        { type: 'mine', x: 66.5, y: 101.3 },
      ],
    },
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
