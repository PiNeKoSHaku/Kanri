import { useState } from 'react'
import { QUESTS } from '../quests'
import { ABILITY_LABELS, GIMMICK_LABELS } from '../quests/types'

export function QuestPage() {
  const [questId, setQuestId] = useState(QUESTS[0]?.id)
  const quest = QUESTS.find((q) => q.id === questId)
  const [stageNo, setStageNo] = useState(1)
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
    </section>
  )
}
