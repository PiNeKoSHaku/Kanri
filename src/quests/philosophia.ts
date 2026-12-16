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
    {
      ...stage(1, undefined, '左下と右上のゾンビ2体に同時に触れてから、地雷を持って本を攻撃', ['左下と右上のゾンビ2体は同時処理が必要。','本に触れる前にゾンビに触れ、本は最後に触れる（ダメージリンクで本のダメージがゾンビに分かれる）。','ほかの雑魚に触れるとダメージが分散するので触れない。','角から引っ張るルートが安定。']),
      // 1戦目は実機スクショ（幅828）から起こした値。壁の内側（x=26〜795, y=325〜1203）を 100×114 とする。
      layoutPending: false,
      enemies: [
        { id: 'book', name: '本', role: 'book', x: 50.6, y: 47.5, r: 6, mineBoost: true, after: ['z3', 'z4'], last: true },
        { id: 'e1', name: '雑魚', role: 'mob', x: 51.2, y: 13.7, r: 8, avoid: true },
        { id: 'e2', name: '雑魚', role: 'mob', x: 7.0, y: 26.7, r: 8, avoid: true },
        { id: 'z3', name: 'ゾンビ', role: 'mob', x: 7.0, y: 65.7, r: 7, linkGroup: 'ゾンビ2体' },
        { id: 'z4', name: 'ゾンビ', role: 'mob', x: 95.4, y: 28.0, r: 7, linkGroup: 'ゾンビ2体' },
        { id: 'e5', name: '雑魚', role: 'mob', x: 95.4, y: 65.7, r: 8, avoid: true },
        { id: 'e6', name: '雑魚', role: 'mob', x: 51.2, y: 81.3, r: 8, avoid: true },
      ],
      objects: [
        { type: 'warp', x: 22.0, y: 84.5, r: 6 },
        { type: 'warp', x: 78.5, y: 84.5, r: 6 },
        { type: 'warp', x: 3.8, y: 98.8, r: 6 },
        { type: 'warp', x: 97.4, y: 98.8, r: 6 },
        { type: 'warp', x: 38.9, y: 102.1, r: 6 },
        { type: 'warp', x: 61.0, y: 102.1, r: 6 },
        { type: 'mine', x: 32.0, y: 29.9 },
        { type: 'mine', x: 69.1, y: 29.9 },
        { type: 'mine', x: 32.0, y: 66.3 },
        { type: 'mine', x: 69.1, y: 66.3 },
      ],
    },
    {
      ...stage(2, undefined, 'ゾンビ2体に触れてから本を攻撃（地雷2個持ちが理想）', ['右上と左下の目玉は基本無視。','残った土偶にも、同じ手順（触れてリンク→本）を使う。']),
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
      ...stage(3, undefined, 'フェンリル3体を同時に処理', ['HPが低いフェンリルには触れない。','遅延守護獣が有効。','地雷2個持ちで内部弱点を狙い、3体のHPを均等に削る。残り2体がミリになったらSSでHPの高い1体を攻める。','中央に縦の壁があり、左右に水路がある。']),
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
      // 4戦目は攻略動画のスクショ（壁の内側 x=850〜1615, y=95〜945）から目測で起こした値。中ボスの当たり判定はボスと同じ範囲（半径約19）。要確認。
      layoutPending: false,
      enemies: [
        { id: 'book', name: '本', role: 'book', x: 66.7, y: 71.2, r: 6, mineBoost: true },
        { id: 'mid', name: '中ボス', role: 'midBoss', x: 49.7, y: 49.0, r: 18.8 },
      ],
      objects: [
        { type: 'warp', x: 49.7, y: 24.8, r: 6 },
        { type: 'warp', x: 19.6, y: 56.2, r: 6 },
        { type: 'warp', x: 79.1, y: 55.6, r: 6 },
        { type: 'warp', x: 49.7, y: 88.9, r: 6 },
        { type: 'warp', x: 7.2, y: 106.5, r: 6 },
        { type: 'warp', x: 92.2, y: 7.2, r: 6 },
        { type: 'mine', x: 30.7, y: 7.2 },
        { type: 'mine', x: 7.8, y: 52.3 },
        { type: 'mine', x: 92.2, y: 58.8 },
        { type: 'mine', x: 92.2, y: 78.4 },
        { type: 'mine', x: 45.1, y: 103.3 },
        { type: 'mine', x: 66.7, y: 103.3 },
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
    {
      ...stage(6, 'ボス1', '覚醒前：ゾンビ処理後に本。覚醒後：ボス→壁4面→弱点', ['目玉に先に触れない。','ボスの当たり判定は、スクショの白とピンクの輪の範囲（半径約19）。','まずゾンビ2体を処理してボスの透明化を解除。その後は ボスに触れる→壁4面→地雷を持って本。','覚醒前の9ターン落雷までに覚醒ゲージを割り、覚醒後は3ターン以内に倒し切る。','雑魚の蘇生周期は1戦目より易しい。落ち着いて発散などで削る。']),
      // ボス1は攻略動画のスクショ（幅1179、壁の内側 x=42〜1105, y=590〜1653）から目測で起こした値。要確認。
      layoutPending: false,
      enemies: [
        { id: 'book1', name: '本', role: 'book', x: 13.0, y: 14.1, r: 6, mineBoost: true },
        { id: 'book2', name: '本', role: 'book', x: 89.2, y: 98.8, r: 6, mineBoost: true },
        { id: 'boss', name: 'フィロソフィア', role: 'boss', x: 50.1, y: 55.5, r: 18.8, weakPoints: [{ x: 0, y: 0 }] },
      ],
      objects: [
        { type: 'warp', x: 51.1, y: 24.5, r: 6 },
        { type: 'warp', x: 3.6, y: 75.3, r: 6 },
        { type: 'warp', x: 97.2, y: 36.2, r: 6 },
        { type: 'warp', x: 50.1, y: 88.0, r: 6 },
        { type: 'warp', x: 69.9, y: 85.6, r: 6 },
        { type: 'mine', x: 29.0, y: 6.6 },
        { type: 'mine', x: 75.5, y: 6.1 },
        { type: 'mine', x: 95.8, y: 20.2 },
        { type: 'mine', x: 94.8, y: 82.8 },
        { type: 'mine', x: 5.5, y: 89.8 },
      ],
    },
    stage(7, 'ボス2', '土偶をダメージリンクで処理。クロスドクロ後にボス→本の順', ['ボス付近の目玉は避ける。','土偶5体を5ターン以内にすべて処理する。','クロスドクロ後は、本を攻撃する前に目玉に触れない。','ボスに触れてから、地雷2個以上で本を攻撃。理想は地雷4個持ちで本の弱点を2回攻撃。']),
    stage(8, 'ボス3', 'フェンリル3体を同時処理→ボス→壁4面→本', ['目玉への接触を避ける。','フェンリル3体は壁を活かして均等に削り、同時処理する。','その後は ボスに触れる→壁4面→地雷で本。覚醒後は3ターンで決める。']),
  ],
  sources: [
    'https://jptrends.hatenablog.jp/entry/2026/11/09/052610',
    'https://game.technophere.com/monst/quest/839526/',
  ],
}
