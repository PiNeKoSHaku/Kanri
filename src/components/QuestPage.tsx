import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useState } from 'react'
import { db, type QuestBg, type SavedRoute } from '../db'
import { loadImage } from '../lib/image'
import { bestShots, simulate, type ShotResult, type ShotType } from '../lib/sim'
import { QUESTS } from '../quests'
import { ABILITY_LABELS, GIMMICK_LABELS, type AbilityId, type Point, type Route } from '../quests/types'
import { QuestBoard, type PlacedUnit } from './QuestBoard'

export function QuestPage() {
  const [questId, setQuestId] = useState(QUESTS[0]?.id)
  const quest = QUESTS.find((q) => q.id === questId)
  const [stageNo, setStageNo] = useState(1)
  const [units, setUnits] = useState<PlacedUnit[]>([])
  const [slot, setSlot] = useState(0)
  const [types, setTypes] = useState<ShotType[]>(['pierce', 'pierce', 'pierce', 'pierce'])
  const [antiWarp, setAntiWarp] = useState(false)
  const [mines, setMines] = useState(0)
  const [avoidClose, setAvoidClose] = useState(true)
  const [visible, setVisible] = useState([true, true, true])
  /** 候補: おまかせ。手動: 自分で方向を決める。 */
  const [manual, setManual] = useState(false)
  /** 盤面の操作: 駒を置く / 方向を決める（手動のとき） */
  const [tool, setTool] = useState<'place' | 'aim'>('place')
  const [angles, setAngles] = useState<number[]>([90, 90, 90, 90])
  const bgKey = `${questId}:${stageNo}`
  const bg = useLiveQuery(() => db.questBg.get(bgKey), [bgKey])
  useEffect(() => {
    if (!bg || bg.aspect) return
    const img = new Image()
    img.onload = () => db.questBg.put({ ...bg, aspect: img.naturalHeight / img.naturalWidth })
    img.src = bg.image
  }, [bg])
  const setBg = (patch: Partial<QuestBg>) => bg && db.questBg.put({ ...bg, ...patch })
  const uploadBg = async (file?: File) => {
    if (!file) return
    const img = await loadImage(file)
    const k = Math.min(1, 900 / img.naturalWidth)
    const canvas = document.createElement('canvas')
    canvas.width = Math.round(img.naturalWidth * k)
    canvas.height = Math.round(img.naturalHeight * k)
    canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
    const tall = img.naturalHeight / img.naturalWidth > 1.9
    await db.questBg.put({
      key: bgKey,
      image: canvas.toDataURL('image/jpeg', 0.82),
      // iPhoneの縦長スクショで、壁の内側（赤い枠の内側）が占める範囲
      top: tall ? 18.1 : 0,
      shown: tall ? 49 : 100,
      left: tall ? 3.1 : 0,
      wshown: tall ? 92.9 : 100,
      aspect: canvas.height / canvas.width,
    })
  }
  const saved = useLiveQuery(() => db.routes.where('key').equals(bgKey).toArray(), [bgKey])
  const [routeName, setRouteName] = useState('')
  const loadRoute = (r: Route) => {
    setUnits(r.units.map((u) => ({ slot: u.slot, x: u.x, y: u.y })))
    setAngles((a) => a.map((v, i) => r.shots.find((x) => x.slot === i)?.angle ?? v))
    setTypes((t) => t.map((v, i) => r.shots.find((x) => x.slot === i)?.type ?? v))
    const first = r.shots[0]
    if (first) setSlot(first.slot)
    setManual(true)
    setTool('aim')
  }
  const saveRoute = async () => {
    if (units.length === 0) return
    await db.routes.add({
      key: bgKey,
      name: routeName.trim() || `ルート${(saved?.length ?? 0) + 1}`,
      units: units.map((u) => ({ slot: u.slot, x: Math.round(u.x * 10) / 10, y: Math.round(u.y * 10) / 10 })),
      shots: units.map((u) => ({ slot: u.slot, angle: angles[u.slot], type: types[u.slot] })),
      createdAt: Date.now(),
    })
    setRouteName('')
  }
  const stageForCalc = quest?.stages.find((s) => s.no === stageNo) ?? quest?.stages[0]
  const me = units.find((u) => u.slot === slot)
  const shots = useMemo(() => {
    if (!stageForCalc || !me || stageForCalc.layoutPending) return []
    const abilities: AbilityId[] = antiWarp ? ['antiWarp'] : []
    return bestShots(stageForCalc, { from: me, type: types[slot], abilities, mines }, 3, avoidClose)
  }, [stageForCalc, me, types, slot, antiWarp, mines, avoidClose])
  const manualShot = useMemo(() => {
    if (!manual || !stageForCalc || !me || stageForCalc.layoutPending) return undefined
    const abilities: AbilityId[] = antiWarp ? ['antiWarp'] : []
    const angle = (angles[slot] * Math.PI) / 180
    return { ...simulate(stageForCalc, { from: me, angle, type: types[slot], abilities, mines }), angle } as ShotResult & { angle: number }
  }, [manual, stageForCalc, me, angles, slot, types, antiWarp, mines])
  const shownShots = manual ? (manualShot ? [manualShot] : []) : shots
  const setAngle = (deg: number) => setAngles((a) => a.map((v, i) => (i === slot ? ((Math.round(deg * 10) / 10) % 360 + 360) % 360 : v)))
  const onBoard = (p: Point) => {
    if (manual && tool === 'aim') {
      if (me && Math.hypot(p.x - me.x, p.y - me.y) > 1) setAngle((Math.atan2(p.y - me.y, p.x - me.x) * 180) / Math.PI)
      return
    }
    setUnits((us) => [...us.filter((u) => u.slot !== slot), { slot, x: p.x, y: p.y }])
  }
  if (!quest) return <p className="empty">クエストが登録されていません。</p>
  const stage = quest.stages.find((s) => s.no === stageNo) ?? quest.stages[0]

  return (
    <section className="detail">
      <label className="field">
        <span>クエスト</span>
        <select value={quest.id} onChange={(e) => { setQuestId(e.target.value); setStageNo(1) }}>
          {QUESTS.map((q) => (
            <option key={q.id} value={q.id}>{q.name}（{q.difficulty}）</option>
          ))}
        </select>
      </label>
      <div className="panel">
        <p className="hint">
          ギミック：{quest.gimmicks.map((g) => GIMMICK_LABELS[g]).join('、')}
          <br />
          必要な対策：{quest.required.map((a) => ABILITY_LABELS[a]).join('、')}
        </p>
        <ul>{quest.notes.map((n) => <li key={n}>{n}</li>)}</ul>
      </div>
      <div className="chips">
        {quest.stages.map((s) => (
          <button key={s.no} className={`chip on-accent ${s.no === stage.no ? 'on' : ''}`} onClick={() => setStageNo(s.no)}>
            {s.no}
          </button>
        ))}
      </div>
      <div className="panel">
        <h2>ステージ{stage.no}{stage.label && <small>　{stage.label}</small>}</h2>
        {stage.goal && <p>目標：{stage.goal}</p>}
        <ul>{stage.tips.map((t) => <li key={t}>{t}</li>)}</ul>
        {stage.layoutPending && <p className="hint">盤面の配置はスクショ待ちです。</p>}
      </div>
      {!stage.layoutPending && (
        <div className="panel">
          <p className="hint">駒を選んで、盤面をタップするとその位置に駒を置きます。「おまかせ候補」は置いた駒の最適な角度を3本まで線で表示します（黄色が一番おすすめ）。「自分で方向を決める」は、盤面をなぞるか角度の入力で方向を決め、その軌道と点数を表示します。</p>
          <div className="chips">
            {[0, 1, 2, 3].map((i) => (
              <button key={i} className={`chip on-accent ${slot === i ? 'on' : ''}`} onClick={() => setSlot(i)}>
                駒{i + 1}{units.some((u) => u.slot === i) ? '●' : ''}
              </button>
            ))}
          </div>
          <div className="row">
            <select value={types[slot]} onChange={(e) => setTypes((t) => t.map((v, i) => (i === slot ? (e.target.value as ShotType) : v)))}>
              <option value="pierce">貫通</option>
              <option value="bounce">反射</option>
            </select>
            <label className="check"><input type="checkbox" checked={antiWarp} onChange={(e) => setAntiWarp(e.target.checked)} />アンチワープ</label>
            <label className="check"><input type="checkbox" checked={avoidClose} onChange={(e) => setAvoidClose(e.target.checked)} />壁に近い方向を避ける</label>
            <label className="check">地雷所持<input className="num" type="number" min={0} max={9} value={mines} onChange={(e) => setMines(Number(e.target.value))} /></label>
          </div>
          <div className="chips">
            <button className={`chip on-accent ${!manual ? 'on' : ''}`} onClick={() => setManual(false)}>おまかせ候補</button>
            <button className={`chip on-accent ${manual ? 'on' : ''}`} onClick={() => { setManual(true); setTool('aim') }}>自分で方向を決める</button>
          </div>
          {manual && (
            <>
              <div className="chips">
                <button className={`chip on-accent ${tool === 'place' ? 'on' : ''}`} onClick={() => setTool('place')}>盤面をタップ：駒を置く</button>
                <button className={`chip on-accent ${tool === 'aim' ? 'on' : ''}`} onClick={() => setTool('aim')}>盤面をなぞる：方向を決める</button>
              </div>
              <div className="row">
                <button onClick={() => setAngle(angles[slot] - 1)}>−1°</button>
                <input className="num" type="number" step={0.1} value={angles[slot]} onChange={(e) => setAngle(Number(e.target.value))} />°
                <button onClick={() => setAngle(angles[slot] + 1)}>＋1°</button>
                <input type="range" min={0} max={359.9} step={0.1} value={angles[slot]} onChange={(e) => setAngle(Number(e.target.value))} />
              </div>
            </>
          )}
          <QuestBoard stage={stage} units={units} shots={shownShots} visible={manual ? undefined : visible} bg={bg} drag={manual && tool === 'aim'} onTap={onBoard} />
          <div className="panel">
            <label className="field">
              <span>背景（ゲームのステージのスクショ。写真はそのままの大きさで表示し、盤面を壁の内側に重ねます。この端末にだけ保存されます）</span>
              <input type="file" accept="image/*" onChange={(e) => uploadBg(e.target.files?.[0])} />
            </label>
            {bg && (
              <>
                <label className="row">盤面の上端 {bg.top}%<input type="range" min={0} max={50} step={0.1} value={bg.top} onChange={(e) => setBg({ top: Number(e.target.value) })} /></label>
                <label className="row">盤面の左端 {bg.left ?? 0}%<input type="range" min={0} max={30} step={0.1} value={bg.left ?? 0} onChange={(e) => setBg({ left: Number(e.target.value) })} /></label>
                <label className="row">盤面の大きさ {bg.wshown ?? 100}%<input type="range" min={40} max={100} step={0.1} value={bg.wshown ?? 100} onChange={(e) => setBg({ wshown: Number(e.target.value) })} /></label>
                <button className="danger" onClick={() => db.questBg.delete(bgKey)}>背景を消す</button>
              </>
            )}
          </div>
          <div className="panel">
            <h2>ルート集</h2>
            {(stage.routes ?? []).map((r) => (
              <div key={r.name} className="row between">
                <span>{r.name}{r.note && <small>　{r.note}</small>}</span>
                <button onClick={() => loadRoute(r)}>盤面に出す</button>
              </div>
            ))}
            {(saved ?? []).map((r: SavedRoute) => (
              <div key={r.id} className="row between">
                <span>{r.name}（自分で保存）</span>
                <span className="row">
                  <button onClick={() => loadRoute(r)}>盤面に出す</button>
                  <button className="danger" onClick={() => db.routes.delete(r.id)}>削除</button>
                </span>
              </div>
            ))}
            {(stage.routes ?? []).length === 0 && (saved ?? []).length === 0 && <p className="hint">まだルートがありません。駒を置いて、手動で方向を決めてから保存できます。</p>}
            <div className="row">
              <input value={routeName} placeholder="ルートの名前（空でもよい）" onChange={(e) => setRouteName(e.target.value)} />
              <button className="primary" onClick={saveRoute} disabled={units.length === 0}>今の駒と角度を保存</button>
            </div>
          </div>
          {shownShots.map((s, i) => (
            <label key={i} className="check">
              <input
                type="checkbox"
                checked={manual || visible[i] !== false}
                disabled={manual}
                onChange={(e) => setVisible((v) => v.map((x, j) => (j === i ? e.target.checked : x)))}
              />
              <span className="hint">
                {manual ? '手動' : `${i + 1}本目`}：角度{Math.round(((s.angle * 180) / Math.PI + 360) % 360)}°　点数{Math.round(s.score)}　当たり：{s.hitEnemies.length}体／壁{s.wallsTouched}面／地雷{s.minesCollected}個
                {s.notes.length > 0 && `　${s.notes.join('、')}`}
              </span>
            </label>
          ))}
          <p className="hint">角度は右が0°、下が90°です。軌道は近似で、実際のゲームとずれることがあります。</p>
        </div>
      )}
    </section>
  )
}
