import { useMemo } from 'react';
import type { SurveyFormData } from '../../../types/survey';
import { findShow, type ShowData } from '../../../api/shows';
import { findClosure, formatClosureBadge, type ClosureEntry } from '../../../data/closures';
import QuestionCard from '../components/QuestionCard';
import { MultiSelect, type MultiSelectOption } from '../components/FormComponents';
import {
  SHOW_OPTIONS,
  SEASONAL_SHOW_OPTIONS,
  GREETING_OPTIONS,
  isSeasonalShowOn,
  LIMITED_EVENT_GROUPS,
  HALLOWEEN_GREETING,
  HALLOWEEN_PERIOD,
  activeLimitedEventGroups,
  todayJst,
} from '../../../data/survey-options';

interface Props {
  data: SurveyFormData;
  onChange: (patch: Partial<SurveyFormData>) => void;
  shows: ShowData[];
  showsLoaded: boolean;
  visitDate: string;
  visitDates: string[];
  closures: ClosureEntry[];
}

// 常設ショー名のセット（部分一致判定用）
const PERMANENT_NAMES = new Set<string>(SHOW_OPTIONS);

// API未掲載の常設ショー（バッジ判定を免除）
const API_EXEMPT_SHOWS = new Set<string>();

function isPermanent(showName: string): boolean {
  if (PERMANENT_NAMES.has(showName)) return true;
  for (const perm of PERMANENT_NAMES) {
    if (showName.includes(perm) || perm.includes(showName)) return true;
  }
  return false;
}

// 期間限定イベント（Q19）の項目名のセット（Q18 との二重表示防止用）
const LIMITED_NAMES = new Set<string>(LIMITED_EVENT_GROUPS.flatMap((g) => g.options.map((o) => o.name)));

function isLimitedEvent(showName: string): boolean {
  if (LIMITED_NAMES.has(showName)) return true;
  if (showName.includes(HALLOWEEN_GREETING) || HALLOWEEN_GREETING.includes(showName)) return true;
  for (const n of LIMITED_NAMES) {
    if (showName.includes(n) || n.includes(showName)) return true;
  }
  return false;
}

// 休止中のショーは期間つきバッジでグレーアウト（公演なし判定より優先）
function closedOption(closures: ClosureEntry[], name: string, visitDate: string): MultiSelectOption | undefined {
  const closure = findClosure(closures, name);
  if (!closure) return undefined;
  return { value: name, disabled: true, badge: formatClosureBadge(closure, visitDate), badgeType: 'closed' };
}

export default function StepEntertainment({ data, onChange, shows, showsLoaded, visitDate, visitDates, closures }: Props) {
  const today = todayJst();
  const limitedGroups = useMemo(() => activeLimitedEventGroups(visitDates, today), [visitDates, today]);
  // 常設ショー選択肢にステータスバッジを付与
  const showOptions: MultiSelectOption[] = useMemo(() => {
    return SHOW_OPTIONS.map((name): MultiSelectOption => {
      const closed = closedOption(closures, name, visitDate);
      if (closed) return closed;
      if (shows.length === 0 || API_EXEMPT_SHOWS.has(name)) return { value: name };
      const isActive = shows.some(s => s.name.includes(name) || name.includes(s.name));
      return {
        value: name,
        badge: isActive ? undefined : 'この日は公演なし',
        badgeType: isActive ? undefined : 'closed' as const,
      };
    });
  }, [shows, closures, visitDate]);

  // 季節・期間限定ショー
  const seasonalOptions: MultiSelectOption[] = useMemo(() => {
    const apiOnlyShows = shows
      .filter((s) => !isPermanent(s.name) && !isLimitedEvent(s.name) && !SEASONAL_SHOW_OPTIONS.some(opt => s.name.includes(opt) || opt.includes(s.name)))
      .map((s) => s.name);

    // 終了日が決まっている項目は、来園日がすべて終了後 or 今日が終了日を過ぎたら出さない
    const allNames = [...SEASONAL_SHOW_OPTIONS.filter((name) => isSeasonalShowOn(name, visitDates, today)), ...apiOnlyShows];

    return allNames.map((name): MultiSelectOption => {
      const closed = closedOption(closures, name, visitDate);
      if (closed) return closed;
      if (!showsLoaded || shows.length === 0) return { value: name };
      const baseName = name.replace(/（[^）]+）$/, '');
      const isActive = shows.some(s => s.name.includes(baseName) || baseName.includes(s.name));
      return {
        value: name,
        badge: isActive ? undefined : 'この日は公演なし',
        badgeType: isActive ? undefined : 'closed' as const,
      };
    });
  }, [shows, showsLoaded, closures, visitDate, visitDates, today]);

  // 期間限定イベント: 休止 > 補足バッジ（年齢制限・別途チケット）> 公演なし判定（timetable 掲載対象のみ）
  const limitedOptions = useMemo(() => {
    return limitedGroups.map((g) => ({
      ...g,
      multiOptions: g.options.map((o): MultiSelectOption => {
        const base = { value: o.name, label: o.label };
        if (o.paused && o.pause) {
          return { ...base, disabled: true, badge: formatClosureBadge(o.pause, visitDate), badgeType: 'closed' };
        }
        if (o.note) return { ...base, badge: o.note, badgeType: 'height' };
        if (!o.timetable || !showsLoaded || shows.length === 0) return base;
        const isActive = !!findShow(shows, o.name);
        return { ...base, badge: isActive ? undefined : 'この日は公演なし', badgeType: isActive ? undefined : 'closed' };
      }),
    }));
  }, [limitedGroups, shows, showsLoaded, visitDate]);

  // グリーティング: ハロウィーン期間中はミニオンの直後にベロウィーンを挿入
  const greetingOptions: MultiSelectOption[] = useMemo(() => {
    const inHalloween = !!visitDate && visitDate >= HALLOWEEN_PERIOD.start && visitDate <= HALLOWEEN_PERIOD.end;
    const names: string[] = [];
    for (const o of GREETING_OPTIONS) {
      names.push(o);
      if (inHalloween && o === 'ミニオン') names.push(HALLOWEEN_GREETING);
    }
    return names.map((name) => ({ value: name }));
  }, [visitDate]);

  const permanentActiveCount = useMemo(
    () => shows.filter((s) => isPermanent(s.name)).length,
    [shows]
  );

  return (
    <>
      <QuestionCard
        label="Q17. ショーやパレードは見たい？（常設）"
        note={shows.length > 0 ? `来園日に${permanentActiveCount}件の常設ショーが公演予定` : undefined}
      >
        <MultiSelect
          name="shows"
          options={showOptions}
          values={data.shows}
          onChange={(v) => onChange({ shows: v })}
        />
      </QuestionCard>

      <QuestionCard
        label="Q18. ショーやパレードは見たい？（季節・期間限定）"
      >
        <MultiSelect
          name="seasonal_events"
          options={seasonalOptions}
          values={data.seasonal_events}
          onChange={(v) => onChange({ seasonal_events: v })}
        />
      </QuestionCard>

      {limitedOptions.map((g, i) => (
        <QuestionCard
          key={g.id}
          label={`Q19${limitedOptions.length > 1 ? `-${i + 1}` : ''}. ${g.question}`}
        >
          <MultiSelect
            name={`seasonal_events_${g.id}`}
            options={g.multiOptions}
            values={data.seasonal_events}
            onChange={(v) => {
              const others = data.seasonal_events.filter((e) => !g.names.has(e));
              const selected = v.filter((e) => g.names.has(e));
              onChange({ seasonal_events: [...others, ...selected] });
            }}
          />
        </QuestionCard>
      ))}

      <QuestionCard label="Q20. グリーティングは参加したい？">
        <MultiSelect
          name="greetings"
          options={greetingOptions}
          values={data.greetings}
          onChange={(v) => onChange({ greetings: v })}
        />
      </QuestionCard>
    </>
  );
}
