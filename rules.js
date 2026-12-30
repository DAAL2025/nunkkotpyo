// 표가 언제 열리는지 계산하고, 화면에 적을 말을 고른다. 브라우저와 Node(build.mjs, 시험)가 같이 쓴다.
// 날짜 d는 곤돌라 "2027-01-16" 또는 "weekday"(평일), 한라산은 그 달 1일 "2027-02-01". 시각은 밀리초
(function (root) {
  // 2027년 월력요항(우주항공청, 2026-06-29)의 평일 공휴일. shortcut: 2027년 3월까지만 적었다, 다음 겨울 전에 더한다
  const HOLIDAYS = ["2027-01-01", "2027-02-08", "2027-02-09", "2027-03-01"];
  const HALLA = ["2027-01-01", "2027-02-01", "2027-03-01", "2027-04-01"];
  const LAST = "2027-02-28", POSTED = "2027-02-14"; // 곤돌라 예약제가 끝나는 날, 12월 30일에 리조트 달력에 올라와 있던 마지막 날
  const LINK = {
    gondola: { book: "https://www.mdysresort.com/gondora/res_gon1.asp", rule: "https://www.mdysresort.com/gondora/20011525_reserve_gondora1.asp" },
    halla: { book: "https://visithalla.jeju.go.kr/", rule: "https://visithalla.jeju.go.kr/contents/contents.do?id=49" },
  };
  const wd = d => new Date(d + "T00:00:00Z").getUTCDay(), add = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  const off = d => wd(d) % 6 === 0 || HOLIDAYS.includes(d), at = (d, h) => Date.parse(`${d}T${String(h).padStart(2, "0")}:00:00+09:00`);
  const today = now => new Date(now + 324e5).toISOString().slice(0, 10); // 기기 시간대와 상관없이 한국 날짜

  // 곤돌라: 주말과 공휴일만 예약제. 타는 날을 첫날로 세어 2주 전, 곧 13일 전 오후 5시에 열린다
  // 한라산: 앞달 첫 업무일 오전 9시에 한 달 치가 열린다
  function opens(place, d) {
    if (d === "weekday") return null;
    if (place === "gondola") return at(add(d, -13), 17);
    let o = add(d, -1).slice(0, 8) + "01"; while (off(o)) o = add(o, 1);
    return at(o, 9);
  }
  const all = place => { if (place === "halla") return HALLA; const r = []; for (let d = HOLIDAYS[0]; d <= LAST; d = add(d, 1)) if (off(d)) r.push(d); return [...r, "weekday"]; };
  // wait: 아직 안 열림, open: 이미 열림, walk: 예약 없이 현장 구매, over: 지난 날
  function kind(place, d, now) {
    const t = today(now);
    if (d === "weekday") return t > LAST ? "over" : "walk";
    if (place === "halla" ? d.slice(0, 7) < t.slice(0, 7) : d < t) return "over";
    return opens(place, d) > now ? "wait" : "open";
  }
  // 처음 보여 줄 날: 아직 안 열린 가장 가까운 날, 없으면 이미 열린 가장 가까운 날, 그것도 없으면 마지막 날
  const first = (place, now) => { const a = all(place); return a.find(d => kind(place, d, now) === "wait") ?? a.find(d => kind(place, d, now) === "open") ?? a.at(-1); };

  const md = d => `${+d.slice(5, 7)}월 ${+d.slice(8)}일`, mdw = d => `${md(d)} ${"일월화수목금토"[wd(d)]}요일`;
  const when = t => { const s = new Date(t + 324e5).toISOString(), h = +s.slice(11, 13); return { date: mdw(s.slice(0, 10)), md: md(s.slice(0, 10)), hour: `${h < 12 ? "오전" : "오후"} ${h % 12 || 12}시` }; };
  const name = (place, d) => d === "weekday" ? "평일" : place === "halla" ? `${+d.slice(5, 7)}월` : mdw(d);
  const file = (place, d) => place === "halla" ? `hallasan-${d.slice(5, 7)}` : d === "weekday" ? "gondola-weekday" : `gondola-${d.slice(5, 7)}${d.slice(8)}`;

  // 창에 적을 세 줄(a, b, c)과 버튼, 덧붙일 말
  function view(place, d, now) {
    const k = kind(place, d, now), g = place === "gondola", o = opens(place, d), w = o && when(o), L = LINK[place];
    if (k === "wait") {
      const left = Math.round((Date.parse(today(o)) - Date.parse(today(now))) / 864e5), plan = !g || d > POSTED;
      return { k, a: w.date, b: w.hour, c: g ? (plan ? "표가 열릴 예정" : "표가 열립니다") : `${name(place, d)} 예약이 열릴 예정`, btn: "달력에 넣기", href: `cal/${file(place, d)}.ics`,
        note: `${left ? left + "일 뒤입니다." : "오늘입니다."} ` + (!plan ? "주말과 공휴일은 예약한 사람부터 탑니다." : g ? "리조트 달력에 아직 없는 날이라, 2주 전 오후 5시 규칙으로 계산했습니다." : "공지가 나오기 전이라, 앞달 첫 업무일 규칙으로 계산했습니다.") };
    }
    if (k === "open") return { k, a: `${w.md}에`, b: "열렸습니다", c: g ? "남은 표를 확인하세요" : "남은 자리를 확인하세요", btn: g ? "남은 표 보러 가기" : "남은 자리 보러 가기", href: L.book, note: g ? "다 팔렸다면 그날 현장에 남은 표가 있을 때만 탈 수 있습니다." : "다 찼다면 취소된 자리가 나올 때만 예약할 수 있습니다." };
    if (k === "walk") return { k, a: "평일에는", b: "예약 없이", c: "현장에서 표를 삽니다", btn: "운행 안내 보기", href: L.rule, note: "설 연휴 같은 평일 공휴일은 예약해야 합니다." };
    return { k, a: d === "weekday" || d === all(place).at(-1) ? "이번 겨울은" : `${name(place, d)}은`, b: "지났습니다", c: "다른 날을 골라 주세요", btn: g ? "리조트 안내 보기" : "예약 안내 보기", href: L.rule, note: "" };
  }
  const event = (place, d) => ({ start: opens(place, d), title: place === "gondola" ? `덕유산 곤돌라 표 열림 (${name(place, d)}에 탈 표)` : `한라산 백록담 ${name(place, d)} 예약 열림`, text: `예약하는 곳: ${LINK[place].book}` });
  const stamp = t => new Date(t).toISOString().replace(/[-:]|\.\d+/g, "");
  const google = e => `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${stamp(e.start)}/${stamp(e.start + 6e5)}&details=${encodeURIComponent(e.text)}`;
  const api = { LINK, all, opens, kind, first, today, name, file, when, view, event, stamp, google };
  if (typeof module === "object") module.exports = api; else root.R = api;
})(this);
