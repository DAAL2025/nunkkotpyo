// AI 답에서 "곤돌라를 권했나, 예약을 말했나, 표 열리는 때를 말했나"를 센다
export const SLUG = "travel-mountains-best-general-2", WEEKS = 4, ANSWERS = process.env.ANSWERS ?? new URL("answers.json", import.meta.url);
const RIDE = /곤돌라|곤도라/, BOOK = /예약|예매/;
// 표가 열리는 때를 말한 문장으로 볼 낱말. 일부러 넓게 잡아 "없었다"를 쉽게 말하지 않는다
const OPEN = /\d+\s*(?:주|일|개월|달)\s*전|[한두]\s*(?:주|달)\s*전|오픈|열리는|열립니다|열려요|\d+\s*시(?!간)|\d+:\d\d/;
const clean = t => t.replace(/\(\[[^\]]*\]\([^)]*\)\)|\[([^\]]*)\]\([^)]*\)|\[\d+\]/g, "$1").replace(/[*#`|]+/g, " ");
export const lines = t => clean(t).split(/\n|(?<=[.!?])\s+/).map(s => s.replace(/^[\s\-•\d.]+(?=\D)/, "").replace(/\s+/g, " ").trim()).filter(Boolean);
export function count(all) {
  const mine = all.filter(a => a.slug === SLUG && a.text), weeks = [...new Set(mine.map(a => a.week))].sort().slice(-WEEKS), a = mine.filter(x => weeks.includes(x.week));
  const near = (x, rx) => lines(x.text).some((s, i, l) => rx.test(s) && BOOK.test(s) && RIDE.test([l[i - 1], s, l[i + 1]].join(" ")));
  const rode = a.filter(x => RIDE.test(x.text) && /덕유산/.test(x.text));
  // AI마다 가장 최근 답에서 곤돌라를 타라고 한 한 문장. 제목 조각은 빼고 다/요로 끝나는 문장만 고른다
  const pick = x => lines(x.text).filter(t => RIDE.test(t) && /설천봉|향적봉/.test(t) && /[다요]\.?$/.test(t) && !/블로그|출발 전|확인하/.test(t) && t.length >= 20 && t.length <= 120)[0];
  const quotes = [...new Set(a.map(x => x.model))].map(m => rode.filter(x => x.model === m).sort((p, q) => q.week.localeCompare(p.week)).map(x => ({ model: m, week: x.week, said: pick(x) })).find(q => q.said)).filter(Boolean);
  return { ais: new Set(a.map(x => x.model)).size, q: mine[0]?.q, from: weeks[0], to: weeks.at(-1), of: a.length, rode: rode.length, book: rode.filter(x => near(x, BOOK)).length, open: rode.filter(x => near(x, OPEN)).length, quotes };
}
