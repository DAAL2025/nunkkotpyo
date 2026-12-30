// GenRank에서 눈꽃 질문의 최근 4주 답을 받아 쌓고 build.mjs로 화면을 새로 만든다. 한국 답은 일요일마다 새로 나온다.
// 쓰는 경로: GET https://www.genrank.com/api/v2/questions/{slug}/results?language=ko&week=YYYY-MM-DD
// 실행: GENRANK_API_KEY를 환경 변수로 주고 node fetch-ai.mjs. 답 원문은 저장소에 올리지 않는 파일(ANSWERS)에만 쌓고, 화면에는 인용할 한 문장만 적는다.
import { existsSync, readFileSync, writeFileSync } from "node:fs"; import { ANSWERS, SLUG, WEEKS } from "./count.mjs";
const key = process.env.GENRANK_API_KEY; if (!key) throw Error("GENRANK_API_KEY가 없습니다");
const get = async (q = "") => {
  const r = await fetch(`https://www.genrank.com/api/v2/questions/${SLUG}/results?language=ko${q}`, { headers: { Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(20000) });
  if (!r.ok) throw Error(`GenRank 응답 ${r.status}. 화면은 그대로 두었습니다`); return r.json();
};
const all = existsSync(ANSWERS) ? JSON.parse(readFileSync(ANSWERS, "utf8")) : [], latest = (await get()).week_start;
if (!/^\d{4}-\d\d-\d\d$/.test(latest)) throw Error("주 이름의 모양이 다릅니다. 화면은 그대로 두었습니다");
for (let i = 0; i < WEEKS; i++) {
  const week = new Date(Date.parse(latest) - i * 7 * 864e5).toISOString().slice(0, 10); if (all.some(a => a.week === week && a.slug === SLUG)) continue;
  await new Promise(r => setTimeout(r, 2500)); // 분당 한도
  const d = await get("&week=" + week), name = Object.fromEntries(d.models.map(m => [m.model_id, m.name])); if (d.week_start !== week) continue;
  all.push(...d.responses.filter(r => r.response_text).map(r => ({ week, slug: SLUG, q: d.question.text, model: name[r.model_id] ?? r.model_id, text: r.response_text })));
}
writeFileSync(ANSWERS, JSON.stringify(all)); await import("./build.mjs");
