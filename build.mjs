// 쌓아 둔 AI 답과 rules.js로 site/ 폴더의 화면을 만든다. 실행: SITE=https://공개주소 node build.mjs. 올리는 것은 site/ 폴더뿐이다
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"; import { createRequire } from "node:module"; import { ANSWERS, SLUG, count } from "./count.mjs";
const R = createRequire(import.meta.url)("./rules.js"), SITE = (process.env.SITE ?? "http://localhost:8123").replace(/\/$/, ""), now = Date.now(), OUT = new URL("./site/", import.meta.url);
const ai = count(JSON.parse(readFileSync(ANSWERS, "utf8"))), GR = `https://www.genrank.com/ko-kr/q/${SLUG}`, h = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
if (!ai.of || !ai.rode) throw Error("곤돌라를 말한 AI 답이 없습니다. 화면은 그대로 두었습니다");
const kd = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`, span = `${ai.from.slice(0, 4)}년 ${kd(ai.from)}~${ai.from.slice(0, 7) === ai.to.slice(0, 7) ? +ai.to.slice(8) + "일" : kd(ai.to)}`;
const said = `AI 답 ${ai.of}개${ai.rode === ai.of ? "가 모두" : ` 중 ${ai.rode}개가`} 이 곤돌라를 권했지만, 여는 때를 알려 준 답은 ${ai.open ? `${ai.open}개뿐이었습니다` : "없었습니다"}.`;
const ext = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
const T = {
  gondola: { head: "AI가 권한 눈꽃 곤돌라, <br>표는 언제 열릴까", mt: "덕유산", verb: d => d === "weekday" ? "에 타려면" : "에 타려면", index: "index.html",
    title: "AI가 권한 눈꽃 곤돌라, 표는 언제 열릴까 | 눈꽃표", desc: "주말에 덕유산 곤돌라를 타려면 표가 열리는 날과 시각을 알아야 합니다. 갈 날을 고르면 여는 시각을 알려 주고 달력에 넣어 줍니다." },
  halla: { head: "한라산 백록담, <br>예약은 언제 열릴까", mt: "백록담", verb: () => "에 오르려면", index: "hallasan.html",
    title: "한라산 백록담 예약은 언제 열릴까 | 눈꽃표", desc: "성판악과 관음사로 백록담에 오르려면 예약해야 합니다. 갈 달을 고르면 예약이 열리는 날과 시각을 알려 주고 달력에 넣어 줍니다." },
};
const list = p => R.all(p).map(d => { const w = R.when(R.opens(p, d)); return `<li data-d="${d}" class="${R.kind(p, d, now)}"><a href="${R.file(p, d)}.html"><b>${R.name(p, d)}</b><span><i></i> ${w.md} ${w.hour}</span></a></li>`; }).join("\n");
// 월요일부터 시작하는 달력. 예약제인 날만 창문이고, 창문 안 작은 글자가 표가 열리는 날이다
const month = m => { const n = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).getUTCDate(), lead = (new Date(m + "-01").getUTCDay() + 6) % 7, ds = R.all("gondola");
  const cells = [...Array(lead).fill("<td></td>"), ...Array.from({ length: n }, (_, i) => { const d = `${m}-${String(i + 1).padStart(2, "0")}`; if (!ds.includes(d)) return `<td>${i + 1}</td>`;
    const k = R.kind("gondola", d, now), o = R.when(R.opens("gondola", d)).md; return `<td data-d="${d}" class="${k}"><a href="${R.file("gondola", d)}.html"><b><span class="sr">${+m.slice(5)}월 </span>${i + 1}<span class="sr">일</span></b><i data-o="${o}">${{ wait: o, open: "열렸음", over: "지남" }[k]}</i></a></td>`; })];
  while (cells.length % 7) cells.push("<td></td>");
  return `<table><caption>${+m.slice(5)}월</caption><thead><tr>${[..."월화수목금토일"].map(x => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${cells.map((c, i) => (i % 7 ? "" : "<tr>") + c + (i % 7 === 6 ? "</tr>" : "")).join("")}</tbody></table>`; };
const months = [...new Set(R.all("gondola").filter(d => d !== "weekday").map(d => d.slice(0, 7)))];
const said_ = `
<section class="said" aria-labelledby="s1"><h2 id="s1">AI는 이렇게 권했습니다</h2>
<p class="lead">“${h(ai.q)}”</p>
<ul class="line" tabindex="0" aria-label="AI마다 가장 최근에 한 말">${ai.quotes.map(q => `<li><blockquote>${h(q.said)}</blockquote><p>${h(q.model)}<br>${ext(`${GR}?week=${q.week}`, `${kd(q.week)} 측정`)}</p></li>`).join("")}</ul></section>`;
const info = {
  gondola: `
<section class="days" aria-labelledby="s2"><h2 id="s2">언제 타러 갈까요</h2><p class="lead">창문에 적힌 날 오후 5시에 표가 열립니다.</p>
<div class="cal">${months.map(month).join("")}</div>
<p class="lead"><a href="gondola-weekday.html">평일은 예약 없이 현장에서 삽니다</a></p></section>${said_}
<section class="know" aria-labelledby="s3"><h2 id="s3">표를 산 다음에</h2><dl>
<div><dt>하루 5명까지</dt><dd>한 사람이 예약할 수 있는 인원입니다. 더 많으면 나눠서 예약해야 합니다.</dd></div>
<div><dt>30분 전부터 발권</dt><dd>예약한 시간 안에 발권하지 않으면 예약이 저절로 취소됩니다.</dd></div>
<div><dt>두 번 안 가면</dt><dd>취소하지 않고 두 번 안 가면 다음 해까지 예약할 수 없습니다. 못 가면 미리 취소하세요.</dd></div>
<div><dt>리조트에서 묵으면</dt><dd>묵는 날 남은 표가 있으면 여는 날을 기다리지 않고 예약할 수 있습니다.</dd></div>
<div><dt>바람이 세면</dt><dd>표가 있어도 곤돌라가 멈출 수 있습니다. 떠나기 전에 운행을 확인하세요.</dd></div></dl>
<p class="src">출처: ${ext(R.LINK.gondola.rule, "무주덕유산리조트 곤돌라 예약 안내")}, ${ext(R.LINK.gondola.book, "예약 달력")} (2026년 12월 30일 확인)</p></section>`,
  halla: `
<section class="days" aria-labelledby="s2"><h2 id="s2">오르는 달마다 예약이 열리는 때</h2><ol>${list("halla")}</ol></section>
<section class="know" aria-labelledby="s3"><h2 id="s3">예약하기 전에</h2><dl>
<div><dt>예약이 필요한 길</dt><dd>백록담까지 가는 성판악 코스와 관음사 코스입니다.</dd></div>
<div><dt>예약 대기는 없습니다</dt><dd>자리가 다 찼다면 취소된 자리가 나오는지 직접 봐야 합니다.</dd></div>
<div><dt>취소하지 않고 안 가면</dt><dd>한 번이면 3개월, 두 번이면 1년 동안 예약할 수 없습니다.</dd></div></dl>
<p class="src">출처: ${ext(R.LINK.halla.rule, "한라산 탐방 예약 안내")} (2026년 12월 30일 확인)</p></section>`,
};
const other = p => { const q = p === "gondola" ? "halla" : "gondola", d = R.first(q, now), v = R.view(q, d, now); return `<a class="other" href="${T[q].index}" data-other="${q}"><span><b>${q === "halla" ? `한라산 백록담 ${R.name(q, d)} 예약` : `덕유산 곤돌라 ${R.name(q, d)} 표`}</b><small>${v.a} ${v.b} ${v.k === "wait" ? v.c.replace(/^.*?(열)/, "$1") : ""}</small></span><svg viewBox="0 0 12 20" aria-hidden="true"><path d="M2 2l8 8-8 8"/></svg></a>`; };
function page(p, d, url, self) {
  const t = T[p], v = R.view(p, d, now), g = p === "gondola", o = R.opens(p, d), w = o && R.when(o), own = !self && o, walk = !self && !o; // 제목은 지난 뒤에도 맞는 말로 적는다
  const title = own ? `${g ? `${kd(d)} 덕유산 곤돌라 표` : `한라산 백록담 ${R.name(p, d)} 예약`}, 여는 때는 ${w.md} ${w.hour} | 눈꽃표` : walk ? "평일 덕유산 곤돌라, 예약 없이 현장에서 표를 삽니다 | 눈꽃표" : t.title, desc = own ? `${R.name(p, d)}에 ${g ? "덕유산 곤돌라를 탈 표의" : "백록담에 오를 예약의"} 여는 때는 ${w.date} ${w.hour}입니다. 지금 열렸는지 보고, 아직이면 달력에 넣어 두세요.` : walk ? "덕유산 곤돌라는 평일에 예약을 받지 않고 현장에서 표를 팝니다. 주말과 공휴일에 가려면 표가 열리는 날과 시각을 확인하세요." : t.desc;
  return `<!doctype html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title><meta name="description" content="${desc}">
<link rel="canonical" href="${SITE}/${url === "index.html" ? "" : url}"><meta name="theme-color" content="#E8EAE7">
<meta property="og:type" content="website"><meta property="og:site_name" content="눈꽃표"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${title}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${SITE}/${url === "index.html" ? "" : url}"><meta property="og:image" content="${SITE}/img/og-${p}.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="img/icon.png"><link rel="apple-touch-icon" href="img/icon.png"><link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin><link rel="preload" as="image" href="img/${p}-ice.webp">
<link rel="stylesheet" href="style.css"></head>
<body data-place="${p}" data-d="${self ? "" : d}" data-to="${ai.to}">
<main><section class="hero ${v.k}">
<a class="logo" href="index.html">눈꽃표</a>
<div class="ask"><h1>${t.head}</h1>
<label class="pick"><span>${t.mt},</span><select aria-label="${g ? "곤돌라를 탈 날" : "백록담에 오를 달"}">${R.all(p).map(x => `<option value="${x}"${x === d ? " selected" : ""}>${R.name(p, x)}${t.verb(x)}</option>`).join("")}</select><svg viewBox="0 0 20 12" aria-hidden="true"><path d="M2 2l8 8 8-8"/></svg></label></div>
<div class="view"><div class="cabin"><img class="clear" src="img/${p}-clear.webp" width="1400" height="1300" alt=""><img class="ice" src="img/${p}-ice.webp" width="1400" height="1300" alt="" fetchpriority="high">
<p class="glass" aria-live="polite"><span class="a">${v.a}</span> <strong class="b">${v.b}</strong> <span class="c">${v.c}</span></p></div></div>
<div class="act"><a class="btn" href="${v.href}">${v.btn}</a><p class="note" role="status"><span>${v.note}</span>${g || v.k === "wait" ? ` <a class="gcal" href="${o ? h(R.google(R.event(p, d))) : "#"}" target="_blank" rel="noopener"${v.k === "wait" ? "" : " hidden"}>구글 달력에 넣기</a>` : ""}</p>
${g ? `<p class="fact">${said}</p><p class="src">출처: ${ext(GR, "GenRank.com")}, ${span}<span class="old" hidden> 뒤로 새 측정이 들어오지 않았습니다</span></p>` : `<p class="fact">성판악과 관음사로 백록담에 오르려면 예약해야 합니다. 예약은 앞달 첫 업무일에 열립니다.</p><p class="src">출처: ${ext(R.LINK.halla.rule, "한라산 탐방 예약 안내")}</p>`}
${other(p)}</div></section>
${info[p]}</main>
<footer><p>예약은 각 누리집에서 합니다. 여는 때는 바뀔 수 있으니 공식 안내도 확인하세요.</p><p>${ext("https://www.genrank.com", "출처: GenRank.com")}</p></footer>
<div class="bar" inert><p><small></small><b></b></p><a class="btn" href="${v.href}">${v.btn}</a></div>
<script src="rules.js"></script><script src="app.js"></script></body></html>
`;
}
const ics = (p, d) => { const e = R.event(p, d), al = m => `BEGIN:VALARM\r\nACTION:DISPLAY\r\nDESCRIPTION:${e.title}\r\nTRIGGER:-PT${m}M\r\nEND:VALARM\r\n`;
  return `BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//nunkkotpyo//KO\r\nBEGIN:VEVENT\r\nUID:${R.file(p, d)}@nunkkotpyo\r\nDTSTAMP:${R.stamp(now)}\r\nDTSTART:${R.stamp(e.start)}\r\nDTEND:${R.stamp(e.start + 6e5)}\r\nSUMMARY:${e.title}\r\nDESCRIPTION:${e.text}\r\nURL:${R.LINK[p].book}\r\n${al(10)}${al(0)}END:VEVENT\r\nEND:VCALENDAR\r\n`; };

rmSync(OUT, { recursive: true, force: true }); mkdirSync(new URL("cal/", OUT), { recursive: true });
const put = (f, s) => writeFileSync(new URL(f, OUT), s), urls = [];
for (const p of ["gondola", "halla"]) {
  put(T[p].index, page(p, R.first(p, now), T[p].index, true)); urls.push(p === "gondola" ? "" : T[p].index);
  for (const d of R.all(p)) { const f = R.file(p, d); put(f + ".html", page(p, d, f + ".html")); urls.push(f + ".html"); if (d !== "weekday") put(`cal/${f}.ics`, ics(p, d)); }
}
for (const f of ["rules.js", "app.js", "style.css"]) cpSync(new URL(f, import.meta.url), new URL(f, OUT)); cpSync(new URL("img/", import.meta.url), new URL("img/", OUT), { recursive: true });
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map(u => `<url><loc>${SITE}/${u}</loc></url>`).join("")}</urlset>`); put("robots.txt", `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
console.log(`${urls.length}쪽, ${said} 인용 ${ai.quotes.length}개`);
