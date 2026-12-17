import type { SurveyFormData } from '../../../types/survey';
import QuestionCard from '../components/QuestionCard';
import { SingleSelect, OtherComment } from '../components/FormComponents';
import {
  LINEUP_TIME_OPTIONS,
  END_TIME_OPTIONS,
} from '../../../data/survey-options';
import { LINEUP_LATER, lineupDayLabel } from '../utils/lineupTime';
import styles from '../components/FormComponents.module.css';

interface Props {
  data: SurveyFormData;
  onChange: (patch: Partial<SurveyFormData>) => void;
}

interface LineupPickerProps {
  name: string;
  value: string;
  onChange: (v: string) => void;
}

// 並び開始の選択。「それ以降」を選ぶと時刻の入力欄が出る（未入力なら「それ以降」のまま）
function LineupPicker({ name, value, onChange }: LineupPickerProps) {
  const isPreset = (LINEUP_TIME_OPTIONS as readonly string[]).includes(value) && value !== LINEUP_LATER;
  const isLater = !!value && !isPreset;
  const inputId = `${name}-custom`;
  return (
    <>
      <SingleSelect
        name={name}
        options={LINEUP_TIME_OPTIONS}
        value={isLater ? LINEUP_LATER : value}
        onChange={onChange}
      />
      {isLater && (
        <div style={{ marginTop: 8 }}>
          <label
            htmlFor={inputId}
            style={{ display: 'block', fontSize: 'var(--text-xs)', color: 'var(--color-text-sub)', marginBottom: 6 }}
          >
            何時ごろから並びますか？（昼からなら 12:00 など）
          </label>
          <input
            id={inputId}
            type="time"
            className={styles.textInput}
            style={{ minHeight: 48 }}
            value={value === LINEUP_LATER ? '' : value}
            onChange={(e) => onChange(e.target.value || LINEUP_LATER)}
          />
        </div>
      )}
    </>
  );
}

export default function StepSchedule({ data, onChange }: Props) {
  const setLineup = (index: number, v: string) => {
    const count = Math.max(index + 1, data.visit_dates.length);
    const next = Array.from({ length: count }, (_, i) => data.lineup_times[i] || '');
    next[index] = v;
    onChange({ lineup_times: next });
  };
  const multiDay = data.visit_dates.length > 1;

  return (
    <>
      <QuestionCard label={multiDay ? 'Q11. 朝何時から並べますか？（日付ごとに選択）' : 'Q11. 朝何時から並べますか？'}>
        <div style={{
          background: '#FFF3CD', border: '1px solid #FFEAA7', borderRadius: 'var(--radius-sm)',
          padding: '10px 14px', marginBottom: 12, fontSize: 'var(--text-xs)', fontWeight: 600, color: '#856404', lineHeight: 1.6,
        }}>
          朝ゲート前で並ぶのはじっと待つだけですが、アトラクションの待ち列はずっと歩くので疲れ方が全然違います。<br/>
          また、途中合流はできませんのでご注意ください。
        </div>
        {multiDay ? (
          data.visit_dates.map((entry, index) => (
            <div
              key={index}
              style={{ marginBottom: 16, padding: 12, border: '1px solid var(--color-border)', borderRadius: 'var(--radius-sm)', background: '#FAFBFC' }}
            >
              <div style={{ fontSize: 'var(--text-sm)', fontWeight: 600, marginBottom: 8 }}>
                {lineupDayLabel(entry, index)}
              </div>
              <LineupPicker
                name={`lineup_time_${index}`}
                value={data.lineup_times[index] || ''}
                onChange={(v) => setLineup(index, v)}
              />
            </div>
          ))
        ) : (
          <LineupPicker
            name="lineup_time"
            value={data.lineup_times[0] || ''}
            onChange={(v) => setLineup(0, v)}
          />
        )}
      </QuestionCard>

      <QuestionCard label="Q12. 何時まで遊びたい？">
        <SingleSelect
          name="end_time"
          options={END_TIME_OPTIONS}
          value={data.end_time}
          onChange={(v) => onChange({ end_time: v })}
        />
        <OtherComment fieldName="end_time" data={data} onChange={onChange} show={data.end_time === 'その他'} />
      </QuestionCard>
    </>
  );
}
