import { ATTRACTION_CLOSED_FROM } from './height-restrictions';

// アンケート全選択肢の定数定義

// Q2: サービス種別
export const SERVICE_TYPES = [
  'プランニング希望',
  'アテンドの詳細知りたい',
  'アテンド希望',
] as const;

// Q3: 来園日ごとの開始時間
export const VISIT_START_TIME_OPTIONS = [
  '朝から',
  '昼から',
  '14時から(貸切イベント)',
  '15時から',
] as const;

// Q4: 年齢カテゴリ
export const PARTY_CATEGORIES = [
  { key: 'adults', label: '大人' },
  { key: 'highschool', label: '高校生' },
  { key: 'middleschool', label: '中学生' },
  { key: 'elementary', label: '小学生' },
  { key: 'young_children', label: '0歳〜6歳' },
] as const;

// Q4: 小学生の学年選択肢
export const ELEMENTARY_GRADE_OPTIONS = [1, 2, 3, 4, 5, 6] as const;

// Q4: 幼児の年齢選択肢
export const YOUNG_CHILDREN_AGE_OPTIONS = [0, 1, 2, 3, 4, 5, 6] as const;

// Q6: 宿泊
export const ACCOMMODATION_OPTIONS = [
  'ユニバ周辺のホテル',
  '少し離れたホテル',
  '泊まらない',
  'その他',
] as const;

// Q7: 交通手段
export const TRANSPORTATION_OPTIONS = [
  '車',
  '公共交通機関',
  'その他',
] as const;

// Q8: チケット購入確認
export const TICKET_PURCHASED_OPTIONS = [
  '購入済み',
  'まだ購入していない',
  '年パス保有者',
] as const;

// Q8: チケット種別
export const TICKET_OPTIONS = [
  'ワンデイ',
  '2デイ',
  '1.5デイ',
  '夜間貸切ナイト',
  'その他',
] as const;

// Q9: エクスプレスパス
export const EXPRESS_PASS_OPTIONS = [
  'なし',
  'あり',
  'その他',
] as const;

// Q11: 並び開始
export const LINEUP_TIME_OPTIONS = [
  '6:00',
  '6:30',
  '7:00',
  '8:00',
  'それ以降',
] as const;

// Q12: 終了時間
export const END_TIME_OPTIONS = [
  '昼過ぎまで',
  '夕方まで',
  '閉園まで',
  'その他',
] as const;

// Q13: キャラクター
export const CHARACTER_OPTIONS = [
  'ウッディー',
  'セサミ',
  'キティー',
  'ピーナッツ',
  'ミニオン',
  'SING',
  'コナン',
  'ジョーズ',
  'ジョージ',
  'ビートルジュース',
  'ハリーポッター',
  'シュレック',
  'ジュラシック・パーク',
  'マリオ',
  'ポケモン',
] as const;

// Q14: メイン活動
export const MAIN_ACTIVITY_OPTIONS = [
  'アトラクション絶叫系',
  'アトラクションキッズ系',
  'ショーやパレード',
  'グリーティング',
] as const;

// Q15: 絶叫系アトラクション
export const THRILL_ATTRACTION_OPTIONS = [
  'ハリウッド・ドリーム・ザ・ライド',
  'ハリウッド・ドリーム・ザ・ライド ～バックドロップ～',
  'ザ・フライング・ダイナソー',
  'ハリー・ポッター・アンド・ザ・フォービドゥン・ジャーニー',
  'スペース・ファンタジー・ザ・ライド',
  'スペース・ファンタジー・ザ・ライド ～CLUB ZEDD REMIX～',
  'ジュラシック・パーク・ザ・ライド',
  'ジョーズ',
  'ミニオン・ハチャメチャ・ライド',
  'マリオカート ～クッパの挑戦状～',
  'ドンキーコングのクレイジー・トロッコ™',
  'フライト・オブ・ザ・ヒッポグリフ™',
] as const;

// Q16: キッズ系アトラクション
export const KIDS_ATTRACTION_OPTIONS = [
  'フライング・スヌーピー',
  'スヌーピーのフライング・エース・アドベンチャー',
  'エルモのゴーゴー・スケートボード',
  'モッピーのバルーン・トリップ',
  'ビッグバードのビッグトップ・サーカス',
  'エルモのバブル・バブル',
  'エルモのリトル・ドライブ',
  'ハローキティのカップケーキ・ドリーム',
  'ミニオン・ハチャメチャ・アイス',
  'ミニオン・ハチャメチャ・ミッション ～大悪党への道～',
  'ヨッシー・アドベンチャー',
  'セサミストリート 4-D ムービーマジック™',
  'シュレック 4-D アドベンチャー™',
] as const;

// 期間限定コラボ: 期間中はvariantのみ表示、期間外はbaseのみ表示
export const SEASONAL_ATTRACTION_VARIANTS: { base: string; variant: string; start: string; end: string }[] = [
  {
    base: 'スペース・ファンタジー・ザ・ライド',
    variant: 'スペース・ファンタジー・ザ・ライド ～CLUB ZEDD REMIX～',
    start: '2026-01-30',
    end: '2026-08-17',
  },
];

export function applySeasonalVariants(options: readonly string[], today: string): string[] {
  const activeVariants = new Set<string>();
  const suppressedBases = new Set<string>();
  for (const v of SEASONAL_ATTRACTION_VARIANTS) {
    if (today >= v.start && today <= v.end) {
      activeVariants.add(v.variant);
      suppressedBases.add(v.base);
    }
  }
  return options.filter(name => {
    if (suppressedBases.has(name)) return false;
    const v = SEASONAL_ATTRACTION_VARIANTS.find(x => x.variant === name);
    if (v && !activeVariants.has(name)) return false;
    const closedFrom = ATTRACTION_CLOSED_FROM[name];
    if (closedFrom && today >= closedFrom) return false;
    return true;
  });
}

// Q16: よやくのり対象アトラクション
export const YOYAKUNORI_ATTRACTIONS = new Set([
  'フライング・スヌーピー',
  'スヌーピーのフライング・エース・アドベンチャー',
  'エルモのゴーゴー・スケートボード',
  'モッピーのバルーン・トリップ',
  'エルモのバブル・バブル',
  'ミニオン・ハチャメチャ・アイス',
]);

// Q17: 常設ショー・体験
export const SHOW_OPTIONS = [
  'ユニバーサル・モンスター・ライブ・ロックンロール・ショー',
  'ウォーターワールド',
  'シング・オン・ツアー',
  'プレイング・ウィズおさるのジョージ™',
  '名探偵コナン 4-D ライブ・ショー ～星空の宝石（ジュエル）～',
  'オリバンダーの店™',
  'スヌーピー・フォト・オポチュニティ',
  'ハローキティのリボン・コレクション',
] as const;


// Q18: 季節・期間限定ショー（後日events APIに移行予定）
export const SEASONAL_SHOW_OPTIONS = [
  'NO LIMIT! パレード ～Discover U!!! バージョン～',
  'アルティメット・ブルース・バッシュ ～音楽の色～',
  'ウィキッド ～オズの魔女たち～',
  'クロミ・ライブ ～ Discover Me Discover U!!! ～',
  'ジュラシック・パーク・ダイナソー・ミート ＆ グリート',
  'パワー・オブ・ロック ～ユー・ロック！～',
  'ヒッポグリフ・マジカル・レッスン',
  'フロッグ・クワイア',
  'ホグズミード・マジカル・クリーチャーズ・ミート',
  'ユニバーサル・ワンダーランド ～レッツ・スマイル・トゥギャザー！〜',
] as const;

// Q18 のうち終了日が決まっているもの。来園日がすべて終了日より後、または今日が終了日を過ぎたら出さない
export const SEASONAL_SHOW_END: Record<string, string> = {
  'NO LIMIT! パレード ～Discover U!!! バージョン～': '2027-01-11',
  'ヒッポグリフ・マジカル・レッスン': '2027-03-30',
  'ホグズミード・マジカル・クリーチャーズ・ミート': '2027-03-30',
};

/** Q18 の項目がまだ出せるか。today を空にすると来園日だけで判定する（送信データの正規化用） */
export function isSeasonalShowOn(name: string, visitDates: string[], today: string): boolean {
  const end = SEASONAL_SHOW_END[name];
  if (!end) return true;
  if (today && today > end) return false;
  return visitDates.length === 0 || visitDates.some((d) => d <= end);
}

// Q19: 期間限定イベント。グループ（イベント）ごとに設問を1つ出す。
// 来園日が開催期間内のものだけ表示し、今日（日本時間）が終了日を過ぎたものは出さない。
// 個別の start / end はグループの期間内でさらに絞る。timetable=true は公式ショースケジュール掲載対象（「この日は公演なし」判定の対象）
// time: 公式時刻表に無い項目の固定表記（show_times にそのまま入る）／ note: 黄色バッジの補足（年齢制限・別途チケットなど）
// pause: 期間中の休止（来園日がすべて休止期間内ならグレーアウト）
export interface LimitedEventOption {
  name: string;
  label?: string;
  note?: string;
  start?: string;
  end?: string;
  timetable?: boolean;
  time?: string;
  pause?: { start: string; end: string };
}

export interface LimitedEventGroup {
  id: string;
  question: string;
  start: string;
  end: string;
  options: LimitedEventOption[];
}

export const HALLOWEEN_PERIOD = { start: '2026-09-11', end: '2026-11-08' } as const;

export const LIMITED_EVENT_GROUPS: LimitedEventGroup[] = [
  {
    id: 'halloween',
    question: 'ハロウィーン・ホラー・ナイトのイベントは参加したい？（9/11〜11/8）',
    ...HALLOWEEN_PERIOD,
    options: [
      // ショー
      { name: 'ゾンビ・デ・ダンス', label: 'ゾンビ・デ・ダンス（18:00〜）', timetable: true },
      { name: 'プレイバック・ゾンビ・デ・ダンス ～ハロウィーン・ホラー・ナイト 15周年～', timetable: true },
      { name: 'ハロウィーン・ホラー・ナイト・アカデミー ～絶叫の15年～', timetable: true },
      { name: '残像', note: 'R-18（誓約書必須）' },
      // グリーティング・イベント
      { name: 'スマイリーズ・ハッピー・ハロウィーン・グリーティング' },
      { name: 'ストリート・ゾンビ', label: 'ストリート・ゾンビ（18:00〜）' },
      { name: 'トリック・オア・トリート（飴集め）', label: 'トリック・オア・トリート（飴集め・〜18:00）', time: '〜18:00' },
      { name: 'ハロウィーン・ホラー・ナイト ～オールナイト～', note: '18歳未満入場不可', start: '2026-09-25', end: '2026-09-25' }, // 9/25の1日限り
      // ホラー・アトラクション（11/9 以降も続く3つは下の「そのほか」グループへ引き継ぐ）
      { name: 'ファクトリー・オブ・フィアー ～絶望のゾンビ・ツアー～', note: '中学生以下不可' },
      { name: 'KATE PRESENTS『18番地の魔女 ～感情と戯れる魔女の館～』', note: '小学生以下不可' },
      { name: 'チェンソーマン・ザ・カオス 4-D', note: '12歳以下は保護者同意' },
      { name: 'チェンソーマン × ハリウッド・ドリーム・ザ・ライド ～IRIS OUT～' },
      { name: 'ゾンビ・デ・ダンス × ハリウッド・ドリーム・ザ・ライド' },
      { name: 'ジュラシック・パーク・ザ・ライド ～イン・ザ・ダーク～', label: 'ジュラシック・パーク・ザ・ライド ～イン・ザ・ダーク～（18:30〜）', time: '18:30〜' },
      { name: '貞子の呪い ～ダーク・ホラー・ライド～', note: '12歳以下は保護者同意' },
      { name: 'ジョーズ ～レッド・アラート～', label: 'ジョーズ ～レッド・アラート～（18:30〜）', time: '18:30〜' },
      { name: '『バイオハザード レクイエム』ザ・ダイブ', note: 'R-15（中学生以下不可）' },
    ],
  },
  {
    id: 'holiday',
    question: 'ユニバーサル・ホリデー・ワンダーズのイベントは参加したい？（11/13〜1/17）',
    start: '2026-11-13',
    end: '2027-01-17',
    options: [
      { name: 'ライト・アップ・ザ・ナイト ～クリスマス・セレブレーション～', start: '2026-11-25', end: '2027-01-11', timetable: true },
      { name: 'ジョイ・オブ・ライツ', start: '2026-11-25', end: '2027-01-11', timetable: true, pause: { start: '2026-12-31', end: '2026-12-31' } },
      { name: 'ホグワーツ・マジカル・ナイト ～ウインター・マジック～' },
      { name: 'ホグワーツ・キャッスルウォーク', label: 'ホグワーツ・キャッスルウォーク（10:00〜18:00）', time: '10:00〜18:00' },
    ],
  },
  {
    id: 'countdown',
    question: 'NO LIMIT! カウントダウン 2027 のイベントは参加したい？（12/31 19:00〜1/1 21:00・パーティ・パスが必要）',
    start: '2026-12-31',
    end: '2027-01-01',
    options: [
      { name: 'カウントダウン・モーメント', label: 'カウントダウン・モーメント（12/31 23:50〜）', time: '12/31 23:50〜1/1 0:05' },
      { name: 'カウントダウン・スペシャル・ステージ', label: 'カウントダウン・スペシャル・ステージ（12/31 19:05〜）', time: '12/31 19:05〜1/1 0:20' },
      { name: 'USJ グランド・ミュージック・リバイバル ～USJ名曲復活祭～', label: 'USJ グランド・ミュージック・リバイバル ～USJ名曲復活祭～（12/31 23:45〜）', note: '別途鑑賞券が必要', time: '12/31 23:45〜1/1 0:30' },
      { name: 'ニューイヤー・グリーティング', label: 'ニューイヤー・グリーティング（1/1 カウントダウン・モーメント終了後）', time: '1/1 カウントダウン・モーメント終了後' },
    ],
  },
  {
    id: 'cooljapan',
    question: 'ユニバーサル・クールジャパン 2027 のイベントは参加したい？（12/2〜6/30）',
    start: '2026-12-02',
    end: '2027-06-30',
    options: [
      { name: '美少女戦士セーラームーン・ザ・ミラクル 4-D ～ムーン・パレス編　デラックス～', end: '2027-04-05' },
      { name: '美少女戦士セーラームーン×ストーリー・ライド', end: '2027-04-05', pause: { start: '2027-01-25', end: '2027-02-06' } },
      { name: '名探偵コナン・ザ・エスケープ ～名探偵への序章（プロローグ）～', start: '2027-02-10', note: '別途チケットが必要' },
      { name: '名探偵コナン・ライブ・レストラン', start: '2027-02-10', note: '別途チケットが必要' },
      { name: '名探偵コナン×ストーリー・ライド ～囚われの氷姫（アイス・プリンセス）～', start: '2027-02-10' },
      { name: '薬屋のひとりごと ミステリー・レストラン ～水上食楼の謎～', start: '2027-02-10', end: '2027-05-31', note: '別途チケットが必要' },
      { name: '薬屋のひとりごと×ストーリー・ライド', start: '2027-02-10' },
    ],
  },
  {
    id: 'other',
    question: 'そのほかの期間限定イベントは参加したい？',
    start: '2026-11-09',
    end: '2027-01-31',
    options: [
      { name: '葬送のフリーレン ストーリー・ウォーク ～追憶の旅～', end: '2027-01-11', note: 'e整理券が必要' },
      { name: '葬送のフリーレン×ストーリー・ライド ～鳥の魔物と馬車の旅～', end: '2027-01-11' },
      { name: 'スーパー・ニンテンドー・ワールド5周年 ミート＆グリート', end: '2027-01-11' },
      { name: 'パワーアップバンド・キーチャレンジ ～みんなで無敵の5周年バージョン～', end: '2027-01-11' },
      { name: '『バイオハザード レクイエム』ザ・ダイブ', end: '2026-12-27', note: 'R-15（中学生以下不可）' },
      { name: '貞子の呪い ～ダーク・ホラー・ライド～', end: '2027-01-04', note: '12歳以下は保護者同意' },
      { name: 'ジョーズ ～レッド・アラート～', label: 'ジョーズ ～レッド・アラート～（日没後〜）', time: '日没後〜' },
    ],
  },
];

/** 今日の日付（日本時間・YYYY-MM-DD） */
export function todayJst(): string {
  return new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export interface ActiveLimitedEventOption extends LimitedEventOption {
  paused: boolean; // 来園日がすべて休止期間内
}

export interface ActiveLimitedEventGroup {
  id: string;
  question: string;
  names: Set<string>; // このグループの全項目名（選択値の振り分け用）
  options: ActiveLimitedEventOption[];
}

/** 来園日に開催されている期間限定イベントを、グループごとに返す。今日が終了日を過ぎた項目・日付未入力は出さない（today を空にすると来園日だけで判定） */
export function activeLimitedEventGroups(visitDates: string[], today: string): ActiveLimitedEventGroup[] {
  const dates = visitDates.filter(Boolean);
  if (dates.length === 0) return [];
  const result: ActiveLimitedEventGroup[] = [];
  for (const g of LIMITED_EVENT_GROUPS) {
    const options: ActiveLimitedEventOption[] = [];
    for (const o of g.options) {
      const start = o.start && o.start > g.start ? o.start : g.start;
      const end = o.end && o.end < g.end ? o.end : g.end;
      if (today && today > end) continue;
      const inRange = dates.filter((d) => d >= start && d <= end);
      if (inRange.length === 0) continue;
      const pause = o.pause;
      const paused = !!pause && inRange.every((d) => d >= pause.start && d <= pause.end);
      options.push({ ...o, paused });
    }
    if (options.length > 0) {
      result.push({ id: g.id, question: g.question, names: new Set(g.options.map((o) => o.name)), options });
    }
  }
  return result;
}

/** 送信用: 来園日に開催されない期間限定イベント・終了済みの季節ショーを選択から外す（来園日を変えたあとの選択残りの掃除） */
export function normalizeSeasonalEvents(selected: string[], visitDates: string[]): string[] {
  const limitedNames = new Set(LIMITED_EVENT_GROUPS.flatMap((g) => g.options.map((o) => o.name)));
  const activeNames = new Set(activeLimitedEventGroups(visitDates, '').flatMap((g) => g.options.map((o) => o.name)));
  return selected.filter(
    (name) => (!limitedNames.has(name) || activeNames.has(name)) && isSeasonalShowOn(name, visitDates, ''),
  );
}

// Q20: ハロウィーン期間中だけグリーティングに追加する項目
export const HALLOWEEN_GREETING = 'ミニオン・ベロウィーン・グリーティング';

// Q20: グリーティング
export const GREETING_OPTIONS = [
  'いいえ',
  'ミニオン',
  'セサミストリート',
  'ピーナッツ',
  '長ぐつをはいたネコ',
  'シュレック',
] as const;

// Q21: モーニング
export const MORNING_MEAL_OPTIONS = [
  '荷物検査場入るまでに食べる',
  'OPEN後に食べる',
  '食べたいものあり',
  'その他',
] as const;

// Q22: ランチ
export const LUNCH_OPTIONS = [
  '食べ歩き',
  '簡単なレストラン',
  'がっつり',
  '食べたいものあり',
  'その他',
] as const;

// Q23: ディナー
export const DINNER_OPTIONS = [
  '食べ歩き',
  '簡単なレストラン',
  'がっつり',
  'シティーウォーク',
  '食べたいものあり',
  'その他',
] as const;

// Q22/Q23: 食事ジャンル（食べ歩き・簡単なレストラン選択時）
export const FOOD_TYPE_OPTIONS = [
  'サンド系',
  'ハンバーガー',
  'ピザ',
  'パスタ',
  '中華',
  'コラボ飯',
  'ブリトー',
  'プレート系',
  '和食',
] as const;

// Q26: 課金レベル
export const BUDGET_OPTIONS = [
  '考えていない',
  'ショー・パレード時短課金',
  'エクスプレスパス購入予定',
  'その他',
] as const;

// Q27: パワーアップバンド
export const POWER_UP_BAND_OPTIONS = [
  '購入予定',
  '持参',
  '購入しない',
  'その他',
] as const;

// Q28: 魔法の杖
export const MAGIC_WAND_OPTIONS = [
  '購入予定',
  '持参',
  '購入しない',
  'その他',
] as const;

// Q29: クラブユニバーサル
export const CLUB_UNIVERSAL_OPTIONS = [
  '作成済み',
  '未作成',
  'その他',
] as const;

// Q30: 公式アプリ
export const OFFICIAL_APP_OPTIONS = [
  '代表者のみ',
  '2人以上',
  'していない',
  'その他',
] as const;

// Q31: チケット登録
export const TICKET_REGISTERED_OPTIONS = [
  '登録済み',
  '未登録（方法わかる）',
  '未登録（教えてほしい）',
  'チケット未購入',
  'その他',
] as const;

// Q33: 知らない言葉
export const UNKNOWN_TERMS_OPTIONS = [
  'インパ',
  'アウパ',
  'エクスプレスパス',
  'チャイルドスイッチ',
  'キーチャレンジ',
  'ニンテンドーエリアフリー入場',
  'グラマシー',
  'ラグーン',
  'キャノピー',
] as const;

// Q34: 流入元
export const REFERRAL_OPTIONS = [
  'Instagram',
  'Facebook',
  'Tiktok',
  'Youtube',
  'Warpcast',
  'Instagram発信者紹介',
  '知り合いからの紹介',
  'その他',
] as const;

// Q35: 当日会う
export const MEET_OPTIONS = [
  '会ってもいい',
  '会いたくない',
  'その他',
] as const;
