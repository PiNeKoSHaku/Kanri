import { useMemo, useState } from 'react'
import { bestShots, type ShotType } from '../lib/sim'
import { QUESTS } from '../quests'
import { ABILITY_LABELS, GIMMICK_LABELS, type AbilityId, type Point } from '../quests/types'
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
  const [visible, setVisible] = useState([true, true, true])
  const stageForCalc = quest?.stages.find((s) => s.no === stageNo) ?? quest?.stages[0]
  const me = units.find((u) => u.slot === slot)
  const shots = useMemo(() => {
    if (!stageForCalc || !me || stageForCalc.layoutPending) return []
    const abilities: AbilityId[] = antiWarp ? ['antiWarp'] : []
    return bestShots(stageForCalc, { from: me, type: types[slot], abilities, mines })
  }, [stageForCalc, me, types, slot, antiWarp, mines])
  const place = (p: Point) =>
    setUnits((us) => [...us.filter((u) => u.slot !== slot), { slot, x: p.x, y: p.y }])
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
          <p className="hint">駒を選んで、盤面をタップすると今の位置にその駒を置きます。置いた駒の最適な角度を3本まで線で表示します（黄色が一番おすすめ）。</p>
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
            <label className="check">地雷所持<input className="num" type="number" min={0} max={9} value={mines} onChange={(e) => setMines(Number(e.target.value))} /></label>
          </div>
          <QuestBoard stage={stage} units={units} shots={shots} visible={visible} onTap={place} />
          {shots.map((s, i) => (
            <label key={i} className="check">
              <input
                type="checkbox"
                checked={visible[i] !== false}
                onChange={(e) => setVisible((v) => v.map((x, j) => (j === i ? e.target.checked : x)))}
              />
              <span className="hint">
                {i + 1}本目：角度{Math.round(((s.angle * 180) / Math.PI + 360) % 360)}°　点数{Math.round(s.score)}　当たり：{s.hitEnemies.length}体／壁{s.wallsTouched}面／地雷{s.minesCollected}個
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
