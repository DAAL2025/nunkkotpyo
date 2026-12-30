// 고른 날에 맞춰 창의 답을 바꾸고, 지금 시각에 맞게 언 창을 녹인다
const $ = s => document.querySelector(s), B = document.body.dataset, P = B.place, pick = $("select"), hero = $(".hero"), still = matchMedia("(prefers-reduced-motion: reduce)");
const cabin = $(".cabin"), btns = document.querySelectorAll(".btn"), bar = $(".bar");
let shown = "";
function draw(turn) {
  const now = Date.now(), d = pick.value, v = R.view(P, d, now), key = d + v.k + v.note; if (key === shown) return; shown = key;
  const fill = () => {
    hero.className = "hero " + v.k; for (const x of "abc") $("." + x).textContent = v[x];
    const out = v.href.startsWith("http"); for (const b of btns) { b.textContent = v.btn; b.href = v.href; b.target = out ? "_blank" : ""; b.rel = out ? "noopener" : ""; }
    bar.querySelector("small").textContent = P === "halla" ? `백록담 ${R.name(P, d)} 예약` : `덕유산 ${R.name(P, d)} 표`; bar.querySelector("b").textContent = `${v.a} ${v.b}`;
    $(".note span").textContent = v.note; const g = $(".gcal"); if (g) { g.hidden = v.k !== "wait"; if (!g.hidden) g.href = R.google(R.event(P, d)); }
  };
  if (!turn || still.matches) return fill();
  if (P === "gondola") { // 타고 있던 곤돌라가 지나가고 다음 곤돌라가 온다
    const go = cabin.animate({ transform: ["none", "translateX(-130%)"] }, { duration: 420, easing: "cubic-bezier(.6,0,.9,.5)", fill: "forwards" });
    go.onfinish = () => { fill(); go.cancel(); cabin.animate([{ transform: "translateX(130%)" }, { transform: "rotate(-1deg)", offset: .66 }, { transform: "rotate(.5deg)", offset: .85 }, { transform: "none" }], { duration: 1050, easing: "cubic-bezier(.2,.8,.2,1)" }); };
    return;
  }
  hero.classList.add("turn"); setTimeout(() => { fill(); }, 260); setTimeout(() => hero.classList.remove("turn"), 300);
}
const now = Date.now(), rows = document.querySelectorAll(".days [data-d]");
for (const o of [...pick.options]) if (R.kind(P, o.value, now) === "over" && o.value !== B.d && o !== pick.options[pick.options.length - 1]) o.remove();
rows.forEach(li => { const k = R.kind(P, li.dataset.d, now); li.className = k; const i = li.querySelector("i"); i.textContent = { wait: i.dataset.o || "여는 때", open: "열렸음", over: "지남" }[k]; });
const mark = () => rows.forEach(li => li.dataset.d === pick.value ? li.firstElementChild.setAttribute("aria-current", "date") : li.firstElementChild.removeAttribute("aria-current"));
pick.value = B.d || R.first(P, now); draw(); mark(); hero.classList.add("in");
pick.addEventListener("change", () => { draw(true); mark(); history.replaceState(null, "", R.file(P, pick.value) + ".html"); });
rows.forEach(li => li.firstElementChild.addEventListener("click", e => { // 창문을 누르면 쪽을 옮기지 않고 위 곤돌라를 바꾼다
  if (e.metaKey || e.ctrlKey || e.shiftKey || ![...pick.options].some(o => o.value === li.dataset.d)) return;
  e.preventDefault(); pick.value = li.dataset.d; scrollTo({ top: 0, behavior: still.matches ? "auto" : "smooth" }); setTimeout(() => pick.dispatchEvent(new Event("change")), still.matches ? 0 : 350); pick.focus({ preventScroll: true });
}));
btns.forEach(b => b.addEventListener("click", () => { if (!b.pathname.endsWith(".ics")) return; $(".note span").textContent = "받은 파일을 열면 10분 전과 여는 순간에 알려 줍니다."; bar.querySelector("small").textContent = "받은 파일을 열어 주세요"; }));
new IntersectionObserver(([e]) => { bar.inert = e.isIntersecting || e.boundingClientRect.top > 0; }).observe(btns[0]); // 위 버튼이 지나가면 아래에 답과 버튼을 붙여 둔다
if (Date.now() - Date.parse(B.to) > 21 * 864e5) { const o = $(".old"); if (o) o.hidden = false; }
{ const a = $("[data-other]"), q = a.dataset.other, d = R.first(q, now), v = R.view(q, d, now); a.querySelector("b").textContent = q === "halla" ? `한라산 백록담 ${R.name(q, d)} 예약` : `덕유산 곤돌라 ${R.name(q, d)} 표`; a.querySelector("small").textContent = v.k === "wait" ? `${v.a} ${v.b}에 ${q === "halla" || /예정/.test(v.c) ? "열릴 예정" : "열립니다"}` : `${v.a} ${v.b}`; }
setInterval(draw, 15e3); addEventListener("visibilitychange", () => draw());
