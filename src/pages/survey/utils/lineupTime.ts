import type { SurveyFormData, VisitDateEntry } from '../../../types/survey';

// Q11: 「それ以降」は時刻を自由入力できる。値は選択肢そのもの、または入力した時刻（例 "12:00"）
export const LINEUP_LATER = 'それ以降';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

// "2026-12-20" → "12/20(日)"。日付未入力なら空文字
function shortDate(date: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!m) return '';
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return `${Number(m[2])}/${Number(m[3])}(${WEEKDAYS[d.getDay()]})`;
}

// 日ごとの見出し: "初日 12/20(日)" / "2日目 12/21(月)"
export function lineupDayLabel(entry: VisitDateEntry, index: number): string {
  const nth = index === 0 ? '初日' : `${index + 1}日目`;
  const sd = shortDate(entry.date);
  return sd ? `${nth} ${sd}` : nth;
}

// 旧形式（lineup_time 1つだけ）の回答・下書きを、日ごとの lineup_times に展開する
export function seedLineupTimes(data: SurveyFormData): SurveyFormData {
  const hasTimes = Array.isArray(data.lineup_times) && data.lineup_times.length > 0;
  if (hasTimes) return data;
  if (!data.lineup_time) return { ...data, lineup_times: [] };
  const count = Math.max(1, data.visit_dates.length);
  return { ...data, lineup_times: Array.from({ length: count }, () => data.lineup_time) };
}

// 来園日の数に揃えた日ごとの回答
export function alignLineupTimes(visitDates: VisitDateEntry[], lineupTimes: string[]): string[] {
  return visitDates.map((_, i) => lineupTimes[i] || '');
}

// 既存の集計・シート・通知が読む lineup_time（文字列）を作る
// 1日 or 全日同じ → その値だけ / 日ごとに違う → "12/20(日) 6:30 ／ 12/21(月) 12:00"
export function summarizeLineupTimes(visitDates: VisitDateEntry[], lineupTimes: string[]): string {
  const times = alignLineupTimes(visitDates, lineupTimes);
  if (times.length === 0) return lineupTimes[0] || '';
  if (times.every((t) => t === times[0])) return times[0];
  return times
    .map((t, i) => `${shortDate(visitDates[i].date) || lineupDayLabel(visitDates[i], i)} ${t || '未選択'}`)
    .join(' ／ ');
}
