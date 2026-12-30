// 실행: node --test rules.test.mjs. 곤돌라 값은 2026-12-30에 리조트 예약 달력에서 읽은 [오픈] 날짜 12개다
import test from "node:test"; import assert from "node:assert/strict"; import { createRequire } from "node:module";
const R = createRequire(import.meta.url)("./rules.js"), k = s => Date.parse(s + ":00+09:00");
test("곤돌라 표 열리는 때가 리조트 달력과 같다", () => {
  for (const [d, o] of Object.entries({ "01-16": "01-03", "01-17": "01-04", "01-23": "01-10", "01-24": "01-11", "01-30": "01-17", "01-31": "01-18", "02-06": "01-24", "02-07": "01-25", "02-08": "01-26", "02-09": "01-27", "02-13": "01-31", "02-14": "02-01" }))
    assert.equal(R.opens("gondola", "2027-" + d), k(`2027-${o}T17:00`), d);
});
test("한라산은 앞달 첫 업무일 오전 9시", () => {
  for (const [m, o] of [["02", "01-04"], ["03", "02-01"], ["04", "03-02"]]) assert.equal(R.opens("halla", `2027-${m}-01`), k(`2027-${o}T09:00`));
});
test("열리는 순간 상태가 바뀐다", () => {
  const s = (d, n, p = "gondola") => R.kind(p, d, k(n)), d = "2027-01-16";
  assert.deepEqual([s(d, "2027-01-03T16:59"), s(d, "2027-01-03T17:00"), s(d, "2027-01-16T23:59"), s(d, "2027-01-17T00:00")], ["wait", "open", "open", "over"]);
  assert.equal(s("2027-01-10", "2026-12-30T12:00"), "open"); assert.equal(s("weekday", "2027-01-12T09:00"), "walk"); assert.equal(s("weekday", "2027-03-01T00:00"), "over");
  assert.equal(s("2027-02-01", "2027-02-20T09:00", "halla"), "open");
});
test("처음 보여 줄 날은 보는 날에 따라 바뀐다", () => {
  const f = (p, s) => R.first(p, k(s));
  assert.deepEqual(["2026-12-30T12:00", "2027-01-12T09:00", "2027-02-20T09:00"].map(s => f("gondola", s)), ["2027-01-16", "2027-01-30", "2027-02-20"]);
  assert.deepEqual(["2026-12-30T12:00", "2027-01-12T09:00", "2027-03-05T09:00"].map(s => f("halla", s)), ["2027-02-01", "2027-03-01", "2027-03-01"]);
  assert.equal(R.view("gondola", f("gondola", "2027-03-02T09:00"), k("2027-03-02T09:00")).b, "지났습니다");
});
test("화면 말", () => {
  const n = k("2026-12-30T18:00"), v = R.view("gondola", "2027-01-16", n);
  assert.deepEqual([v.a, v.b, v.c, v.note.slice(0, 7)], ["1월 3일 일요일", "오후 5시", "표가 열립니다", "4일 뒤입니다"]);
  assert.match(R.view("gondola", "2027-02-20", n).c, /예정/); assert.match(R.view("halla", "2027-02-01", n).c, /예정/);
  assert.equal(R.stamp(R.event("gondola", "2027-01-16").start), "20270103T080000Z"); assert.equal(R.today(Date.parse("2026-12-30T15:30Z")), "2026-12-31");
});
