// アトラクション休止情報データ（動的fetch）
export interface ClosureEntry {
  name: string;
  period: string;
  start: string | null; // YYYY-MM-DD
  end: string | null;   // YYYY-MM-DD or null（当面の間）
}

export interface ClosuresData {
  updated: string;
  closures: ClosureEntry[];
}

const DATA_URL = `${import.meta.env.BASE_URL}data/closures.json`;

let cachedData: ClosuresData | null = null;
let fetchPromise: Promise<ClosuresData> | null = null;

export async function fetchClosures(): Promise<ClosuresData> {
  if (cachedData) return cachedData;
  if (fetchPromise) return fetchPromise;

  fetchPromise = fetch(DATA_URL)
    .then(res => {
      if (!res.ok) throw new Error(`Failed to fetch closures: ${res.status}`);
      return res.json();
    })
    .then(data => {
      cachedData = data;
      return data;
    })
    .catch(err => {
      console.error('Failed to load closures:', err);
      fetchPromise = null;
      return { updated: '', closures: [] };
    });

  return fetchPromise;
}

/** 指定日に休止中のアトラクションを返す */
export function getClosuresForDate(data: ClosuresData, dateStr: string): ClosureEntry[] {
  return data.closures.filter(c => {
    if (!c.start) return false;
    if (c.start > dateStr) return false;
    if (c.end && c.end < dateStr) return false;
    return true;
  });
}

/** 指定月に休止があるアトラクション数を返す */
export function getClosureCountForMonth(data: ClosuresData, year: number, month: number): Map<string, number> {
  const counts = new Map<string, number>();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const count = getClosuresForDate(data, dateStr).length;
    if (count > 0) counts.set(dateStr, count);
  }

  return counts;
}

// 商標記号・空白の差を吸収して名称を比較する（closures.json は™なし表記のことがある）
const normClosureName = (s: string) => s.replace(/[™®\s]/g, '');

/** 名称が一致する休止情報を返す（無ければ undefined） */
export function findClosure(closures: ClosureEntry[], name: string): ClosureEntry | undefined {
  const key = normClosureName(name);
  return closures.find((c) => normClosureName(c.name) === key);
}

// "2026-12-01" → "12月1日"。来園日と年が違うときだけ "2027年1月24日" と年を付ける
function formatClosureDay(date: string, refYear: string): string {
  const [y, m, d] = date.split('-');
  const md = `${Number(m)}月${Number(d)}日`;
  return refYear && y !== refYear ? `${y}年${md}` : md;
}

/** 休止バッジの文言。「12月1日から／12月25日まで休止中」「1月8日から休止中／（再開日未定）」（改行はバッジ内の折り返し位置） */
export function formatClosureBadge(c: Pick<ClosureEntry, 'start' | 'end'>, refDate: string): string {
  if (!c.start) return '休止中';
  const refYear = refDate.slice(0, 4);
  const start = formatClosureDay(c.start, refYear);
  if (!c.end) return `${start}から休止中\n（再開日未定）`;
  if (c.end === c.start) return `${start}は休止中`;
  return `${start}から\n${formatClosureDay(c.end, refYear)}まで休止中`;
}
