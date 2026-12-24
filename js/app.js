"use strict";

/* ==================== ユーティリティ ==================== */

const $ = (id) => document.getElementById(id);
const randPick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const buzz = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 振動できない端末は何もしない */ } };
const mood = (id, m) => { $(id).dataset.mood = m; };
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

const gameEl = $("game-screen");
const state = () => gameEl.dataset.state;
// 場面が切り替わると同じ場所に別のボタンが出るので、直後の押し間違いを防ぐ（ms が無ければ解除するまで止める）
let lockTimer = 0;
function lockPanel(on, ms) {
  clearTimeout(lockTimer);
  $("panel").inert = on;
  gameEl.classList.toggle("locked", on);
  if (on && ms) lockTimer = setTimeout(() => lockPanel(false), ms);
}
function setState(s) {
  gameEl.dataset.state = s;
  lockPanel(true, 420);
}

/* ==================== 夜の進み方（見た目だけ。ルールには影響しない） ====================
   1回遊ぶごとに1時間進み、夜7時 → 朝5時で夜が明ける。 */

const HOURS = ["夜7時", "夜8時", "夜9時", "夜10時", "夜11時", "深夜0時", "深夜1時", "深夜2時", "深夜3時", "明け方4時", "朝5時"];
const PHASE = [0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 4];
const THEME = ["#2E3A9E", "#0F1A66", "#060926", "#23389A", "#1E93EA"];
let hour = 0;

function renderNight() {
  const p = PHASE[hour];
  document.documentElement.dataset.phase = p;
  $("clock-text").textContent = HOURS[hour];
  $("clock").querySelector("use").setAttribute("href", p >= 3 ? "#i-sun" : "#i-moon");
  setTheme(THEME[p]);
}
function setTheme(c) { document.querySelector('meta[name="theme-color"]').content = c; }

let toastTimer = 0;
function toast(msg) {
  $("toast").textContent = msg;
  $("toast").classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}

function nextRound() {
  hour = (hour + 1) % HOURS.length;
  renderNight();
  resetTable();
  if (hour === HOURS.length - 1) { mood("host", "cheer"); burst(innerWidth / 2, innerHeight * .3, 60); toast("朝になりました！"); }
  else if (hour === 0) toast("また夜がきた！");
}

/* ==================== お題 ==================== */

let currentOdai = null;   // {kana, word} AIジャッジに引き継ぐ
let drawToken = 0;

// 単語の途中で行が折れないように、区切ってよい所で分ける
const KEEP = ["飲み会", "食べ物", "飲み物", "生き物", "習い事", "酔っ払い", "押し入れ", "引き出し", "持ち込", "生まれ変わ", "お金持ち", "お金", "お酒", "お菓子", "お風呂場", "お風呂", "お葬式", "お祭り", "お腹", "寿司ネタ", "二日酔い", "子供", "昔話", "女子高生", "いい匂い", "匂い", "盛り上", "占い師", "お店", "暇つぶし", "必殺技", "年を取", "一度", "食べ", "入れたい"];
function splitWord(word) {
  const marks = [];
  let s = word;
  KEEP.forEach((k, i) => { if (s.includes(k)) { const c = String.fromCharCode(0xE000 + i); marks.push([c, k]); s = s.split(k).join(c); } });
  s = s
    .replace(/([ぁ-ん])(?=[一-龠ァ-ヴA-Za-z0-9\uE000-\uE0FF])/g, "$1|")
    .replace(/(たら)(?=[なや])/g, "$1|")
    .replace(/(思わず)/g, "$1|")
    .replace(/(プレゼントで)/g, "$1|")
    .replace(/([にでがはも])(?=ある|あり|やる|やり|いつも|なった|なり|よく|やって|かっこ)/g, "$1|");
  marks.forEach(([c, k]) => { s = s.split(c).join(k); });
  return s.split("|").filter(Boolean);
}

function setWord(word) {
  const box = $("odai-word");
  const inner = document.createElement("div");
  splitWord(word).forEach((part, i) => {
    if (i) inner.append(document.createElement("wbr"));
    const s = document.createElement("span");
    s.textContent = part;
    inner.append(s);
  });
  box.replaceChildren(inner);
  fitWord();
}
// 枠に収まる一番大きい文字にする
function fitWord() {
  const box = $("odai-word"), inner = box.firstElementChild;
  if (!inner) return;
  for (const size of [3.05, 2.75, 2.45, 2.2]) {
    box.style.fontSize = size + "rem";
    if (inner.scrollWidth <= box.clientWidth + 1 && inner.offsetHeight <= box.clientHeight + 1 && inner.offsetHeight < size * rem() * 1.22 * 2.5) return;
  }
  for (const size of [2.25, 2.1, 1.95, 1.8, 1.65, 1.5, 1.35]) {
    box.style.fontSize = size + "rem";
    if (inner.scrollWidth <= box.clientWidth + 1 && inner.offsetHeight <= box.clientHeight + 1) return;
  }
}
addEventListener("resize", () => { if (currentOdai) fitWord(); });

function drawOdai() {
  const token = ++drawToken;
  currentOdai = { kana: randPick(KANA_POOL), word: randPick(ODAI_WORDS) };
  const { kana, word } = currentOdai;
  const card = $("card"), kanaEl = $("odai-kana");
  const steps = state() === "idle" ? 8 : 4;   // 引き直しは待たせない
  if (state() === "idle" || state() === "finish") setState("odai");
  if (state() === "odai") lockPanel(true);
  gameEl.dataset.card = "front";

  const land = () => {
    if (token !== drawToken) return;
    card.classList.remove("drawing");
    kanaEl.classList.remove("spin");
    kanaEl.textContent = kana;
    if (state() === "odai") lockPanel(true, 260);
    $("live").textContent = `お題。「${kana}」から始まる、${word}と言えば？`;
    if (calm.matches) return;
    kanaEl.animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 380, easing: "cubic-bezier(.34,1.56,.64,1)" });
    $("odai-word").animate([{ transform: "scale(.9)", opacity: 0 }, { transform: "scale(1)", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.23,1,.32,1)" });
    blip(660, .09, .1, "triangle"); buzz(18);
  };
  const showFront = () => {
    if (token !== drawToken) return;
    $("card-back").hidden = true;
    $("card-front").hidden = false;
    setWord(word);
  };

  if (calm.matches) { showFront(); land(); return; }
  replay($("host"), "hop");
  if (state() !== "running") mood("host", "cheer");
  card.getAnimations().forEach((a) => a.cancel());
  card.animate([{ transform: "rotateY(0) translateY(0)" }, { transform: "rotateY(90deg) translateY(-1rem)" }], { duration: 130, easing: "cubic-bezier(.4,0,1,1)" })
    .finished.then(() => {
      if (token !== drawToken) return;
      card.classList.add("drawing");
      kanaEl.classList.add("spin");
      showFront();
      card.animate([{ transform: "rotateY(-90deg) translateY(-1rem)" }, { transform: "rotateY(0) translateY(0)" }], { duration: 300, easing: "cubic-bezier(.23,1,.32,1)" });
      let n = 0;
      (function reel() {
        if (token !== drawToken) return;
        if (n++ >= steps) { land(); return; }
        kanaEl.textContent = randPick(KANA_POOL);
        blip(300 + n * 28, .03, .045, "square");
        setTimeout(reel, 36 + n * 9);
      })();
    }, () => {});
  setTimeout(() => { if (token === drawToken && state() !== "running") mood("host", state() === "finish" ? "cheer" : "idle"); }, 1300);
}

function resetTable() {
  drawToken++;
  lockPanel(false);
  currentOdai = null;
  stopTimer();
  $("card").classList.remove("drawing");
  $("card").getAnimations().forEach((a) => a.cancel());
  $("card-front").hidden = true;
  $("card-back").hidden = false;
  gameEl.dataset.card = "back";
  mood("host", "idle");
  setState("idle");
}

$("main-btn").addEventListener("click", drawOdai);
$("card").addEventListener("click", () => { if (state() === "idle") { playUi("draw"); drawOdai(); } });
$("redraw-btn").addEventListener("click", drawOdai);

/* ==================== タイマー ==================== */

let timerSeconds = 30;   // 設定秒数
let timerRemain = 30;    // 残り秒数
let timerInterval = null;
let timerEnd = 0;
let shoutTimers = [];

function renderTimer() {
  const d = $("timer-display");
  d.textContent = timerRemain;
  d.dataset.n = timerRemain;
  d.classList.toggle("last", timerRemain <= 5);
  d.style.setProperty("--g", timerRemain <= 5 ? 1.04 + (5 - timerRemain) * .05 : 1);
  $("dial-num").textContent = timerSeconds;
  $("timer-minus").disabled = timerSeconds <= 10;
  $("timer-plus").disabled = timerSeconds >= 180;
}

function endShout() {
  shoutTimers.forEach(clearTimeout);
  shoutTimers = [];
  $("shout").className = "";
  lockPanel(false);
}

// 止めて初期状態に戻す
function stopTimer() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
  countdownSfx.pause();
  countdownSfx.currentTime = 0;
  timerRemain = timerSeconds;
  endShout();
  drainBeer(380);
  releaseWake();
  renderTimer();
}

function startTimer() {
  if (timerInterval) return;
  stopTimer();
  setState("running");
  mood("host", "think");
  timerEnd = performance.now() + timerSeconds * 1000;
  pourBeer(timerSeconds * 1000);
  keepAwake();
  timerInterval = setInterval(tickTimer, 100);
}

function tickTimer() {
  const r = Math.max(0, Math.ceil((timerEnd - performance.now()) / 1000 - .02));
  if (r === timerRemain) return;
  const before = timerRemain;
  timerRemain = r;
  renderTimer();
  if (r <= 5 && before > 5 && r > 0) {      // 残り5秒：カウントダウン音
    playCountdown(5 - r);
    mood("host", "panic");
  }
  if (r > 0) replay($("timer-display"), r <= 5 ? "hit" : "beat");
  if (r <= 5 && r > 0) buzz(30);
  if (r <= 0) finishTimer();
}

function finishTimer() {
  clearInterval(timerInterval);
  timerInterval = null;
  releaseWake();
  $("live").textContent = "時間切れ。発表せよ！";
  mood("host", "cheer");
  buzz([60, 40, 120]);
  replay($("app"), "shake");
  splash();
  $("shout").className = "go";
  setState("finish");
  lockPanel(true);
  shoutTimers = [
    setTimeout(() => { $("shout").classList.add("bye"); drainBeer(700); }, 1500),
    setTimeout(endShout, 1750)
  ];
}

$("timer-btn").addEventListener("click", startTimer);
$("again-btn").addEventListener("click", startTimer);
$("reset-btn").addEventListener("click", () => {
  stopTimer();
  mood("host", "idle");
  setState(currentOdai ? "odai" : "idle");
});

function adjust(d) {
  if (timerInterval) return;
  timerSeconds = Math.min(180, Math.max(10, timerSeconds + d));
  timerRemain = timerSeconds;
  renderTimer();
  replay($("dial-num"), "bump");
  playUi("step", timerSeconds / 180);
}
$("timer-minus").addEventListener("click", () => adjust(-10));
$("timer-plus").addEventListener("click", () => adjust(10));

/* 考えている間に画面が消えないようにする */
let wake = null;
async function keepAwake() {
  try { if (navigator.wakeLock) { const w = await navigator.wakeLock.request("screen"); if (timerInterval) wake = w; else w.release(); } } catch (e) { /* 使えない端末は何もしない */ }
}
function releaseWake() { if (wake) { wake.release().catch(() => {}); wake = null; } }

/* ==================== ビール ==================== */

const beer = $("beer");
let beerAnim = null;
let bubbling = false;

const beerY = () => new DOMMatrixReadOnly(getComputedStyle(beer).transform).m42;
function pourBeer(ms) {
  if (beerAnim) beerAnim.cancel();
  const h = innerHeight;
  beerAnim = beer.animate([{ transform: `translateY(${h * .97}px)` }, { transform: "translateY(0px)" }], { duration: ms, fill: "forwards" });
  beer.classList.add("on");
  bubbling = !calm.matches;
  runFx();
}
function drainBeer(ms) {
  if (!beerAnim) return;
  const from = beerY();
  beerAnim.cancel();
  beer.classList.remove("on");
  bubbling = false;
  const a = beer.animate([{ transform: `translateY(${from}px)` }, { transform: `translateY(${innerHeight + 3 * rem()}px)` }], { duration: ms, easing: "cubic-bezier(.77,0,.175,1)" });
  beerAnim = null;
  return a;
}

/* ==================== 粒（泡・しぶき・紙ふぶき） ==================== */

const fx = $("fx"), fctx = fx.getContext("2d");
let parts = [], fxOn = false, fxLast = 0, bubbleDebt = 0;
function sizeFx() {
  const r = Math.min(devicePixelRatio || 1, 2);
  fx.width = innerWidth * r; fx.height = innerHeight * r;
  fctx.setTransform(r, 0, 0, r, 0, 0);
}
sizeFx();
addEventListener("resize", sizeFx);

const CONFETTI = ["#FFC61A", "#FF4B33", "#2F6BFF", "#17B897", "#FFFFFF"];
function burst(x, y, n, colors = CONFETTI) {
  if (calm.matches) return;
  const u = rem() / 16;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = (260 + Math.random() * 620) * u;
    parts.push({ k: "c", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (4 + Math.random() * 6) * u, rot: Math.random() * 6, vr: (Math.random() - .5) * 14, c: randPick(colors), life: 2.4, g: 1100 * u });
  }
  runFx();
}
function splash() {
  if (calm.matches) return;
  const u = rem() / 16;
  for (let i = 0; i < 46; i++) {
    const x = Math.random() * innerWidth;
    parts.push({ k: "f", x, y: innerHeight * .12 * Math.random(), vx: (Math.random() - .5) * 260 * u, vy: (-120 + Math.random() * 260) * u, r: (7 + Math.random() * 18) * u, c: Math.random() < .7 ? "#FFF7E3" : "#FFD66B", life: 1.6, g: 900 * u });
  }
  runFx();
}
function runFx() {
  if (fxOn) return;
  fxOn = true; fxLast = performance.now();
  requestAnimationFrame(stepFx);
}
function stepFx(now) {
  const dt = Math.min(.05, (now - fxLast) / 1000), W = innerWidth, H = innerHeight, u = rem() / 16;
  fxLast = now;
  fctx.clearRect(0, 0, W, H);
  const surface = bubbling || beerAnim ? beerY() : H;
  if (bubbling) {
    bubbleDebt += dt * (6 + 26 * (1 - surface / H));
    while (bubbleDebt > 1) {
      bubbleDebt--;
      parts.push({ k: "b", x: Math.random() * W, y: H + 10, vy: -(70 + Math.random() * 130) * u, r: (1.8 + Math.random() * 5) * u, s: Math.random() * 6, life: 20 });
    }
  }
  parts = parts.filter((p) => {
    p.life -= dt;
    if (p.k === "b") {
      p.y += p.vy * dt; p.x += Math.sin(now / 420 + p.s) * .35;
      if (p.y < surface + p.r) return false;
      fctx.fillStyle = "rgba(255,240,190,.75)";
    } else {
      p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.y > H + 40) return false;
      fctx.fillStyle = p.c;
    }
    if (p.k === "c") {
      p.vx *= .985; p.rot += p.vr * dt;
      fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.rot); fctx.scale(1, Math.cos(p.rot * 1.7));
      fctx.fillRect(-p.r, -p.r * .6, p.r * 2, p.r * 1.2); fctx.restore();
    } else { fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, 7); fctx.fill(); }
    return p.life > 0;
  });
  if (parts.length || bubbling) requestAnimationFrame(stepFx);
  else { fxOn = false; fctx.clearRect(0, 0, W, H); fx.classList.remove("top"); }
}

/* ==================== 画面遷移 ==================== */

let current = "title-screen";
function showScreen(id) {
  current = id;
  document.querySelectorAll(".screen").forEach((s) => {
    s.classList.toggle("active", s.id === id);
    s.inert = s.id !== id;
  });
  setTheme(id === "roulette-screen" ? "#96092B" : id === "rules-screen" ? "#17133B" : id === "ai-screen" ? "#3A2BA8" : THEME[PHASE[hour]]);
  // メインBGMはルーレット画面以外で流す
  if (id === "roulette-screen") stopMainBgm();
  else startMainBgm();
}

// 押した所から色が広がって、次の場面に切り替わる
let irisBusy = false;
function irisTo(from, color, change) {
  if (irisBusy) return;
  if (calm.matches) { change(); return; }
  irisBusy = true;
  $("app").inert = true;          // 切り替わりの途中で別のボタンが効かないように
  const r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, el = $("iris");
  const far = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / rem() * 1.05;
  Object.assign(el.style, { left: x + "px", top: y + "px", background: color, visibility: "visible" });
  el.animate([{ transform: "scale(1)" }, { transform: `scale(${far})` }], { duration: 340, easing: "cubic-bezier(.77,0,.175,1)", fill: "forwards" }).finished.then((a) => {
    $("app").inert = false;
    change();
    el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 240, easing: "ease" }).finished.then(() => { a.cancel(); el.style.visibility = "hidden"; });
    irisBusy = false;
  });
}

$("to-title-btn").addEventListener("click", () => {
  // 計測だけ止めてタイトルへ。触れてしまっても、お題と夜の進みは残す
  if (state() === "running") { stopTimer(); mood("host", "idle"); setState(currentOdai ? "odai" : "idle"); }
  endShout();
  renderTitle();
  showScreen("title-screen");
});
function renderTitle() {
  const going = hour > 0 || !!currentOdai;
  $("start-btn").textContent = going ? "続きから" : "始める";
  $("restart-btn").hidden = !going;
  $("title-sub").classList.toggle("three", going);
}
$("restart-btn").addEventListener("click", () => {
  hour = 0;
  renderNight();
  resetTable();
  renderTitle();
  rouletteBgm.preload = "auto";
  showScreen("game-screen");
});
$("start-btn").addEventListener("click", () => {
  rouletteBgm.preload = "auto";
  showScreen("game-screen");
});

/* ---------- ルール ---------- */
const rulesList = $("rules-list"), rulesDots = [...$("rules-dots").children];
let rulesFrom = "title-screen";
const ruleAt = () => {
  const w = rulesList.firstElementChild.offsetWidth + rem();
  return Math.min(rulesDots.length - 1, Math.max(0, Math.round(rulesList.scrollLeft / w)));
};
function renderRules() {
  const i = ruleAt();
  rulesDots.forEach((d, n) => d.classList.toggle("on", n === i));
  $("rules-next").textContent = i < rulesDots.length - 1 ? "次へ" : rulesFrom === "title-screen" ? $("start-btn").textContent : "ゲームに戻る";
}
rulesList.addEventListener("scroll", renderRules, { passive: true });
function openRules(from) {
  rulesFrom = from;
  showScreen("rules-screen");
  rulesList.scrollTo({ left: 0, behavior: "instant" });
  renderRules();
}
$("rules-btn").addEventListener("click", () => openRules("title-screen"));
$("rules-back-btn").addEventListener("click", () => showScreen(rulesFrom));
$("rules-next").addEventListener("click", () => {
  const i = ruleAt();
  if (i < rulesDots.length - 1) rulesList.scrollTo({ left: (i + 1) * (rulesList.firstElementChild.offsetWidth + rem()), behavior: calm.matches ? "instant" : "smooth" });
  else showScreen("game-screen");
});

/* ---------- ルーレットへ ---------- */
function goRoulette(from) {
  if (irisBusy) return;
  // iPhoneは「押した処理の中」で再生しないと鳴らないことがあるため、先に音を切り替える
  stopMainBgm();
  startRouletteBgm();
  irisTo(from, "#5C0626", () => {
    endShout();
    drainBeer(1);
    setupRoulette();
    showScreen("roulette-screen");
  });
}
$("roulette-banner").addEventListener("click", (e) => goRoulette(e.currentTarget));
$("punish-btn").addEventListener("click", (e) => goRoulette(e.currentTarget));
$("draw-btn").addEventListener("click", nextRound);
$("back-btn").addEventListener("click", () => {
  if (spinning) return;
  stopRouletteBgm();             // 離脱でBGM停止
  showScreen("game-screen");
});

/* ==================== ルーレット ==================== */

const canvas = $("wheel-canvas");
const ctx = canvas.getContext("2d");
const TAU = Math.PI * 2;
const VALUE_COLORS = { 0: ["#17B897", "#0FA385"], 1: ["#FFC61A", "#FFB300"], 2: ["#FF7A1A", "#F0650A"], 3: ["#E5123F", "#CC0A34"] };

let currentWheel = null;
let wheelAngle = 0;              // 現在の回転角（rad）
let spinning = false;
let lastPeg = 0, flap = 0;

// 電球つきの外枠
(function rim() {
  let s = "";
  for (let i = 0; i < 24; i++) {
    const a = i / 24 * TAU;
    s += `<circle class="b${i % 2 + 1}" cx="${(180 + Math.cos(a) * 170).toFixed(1)}" cy="${(180 + Math.sin(a) * 170).toFixed(1)}" r="5"/>`;
  }
  $("wheel-rim").innerHTML = `<svg viewBox="0 0 360 360"><circle cx="180" cy="184" r="180" fill="#8A5600"/><circle cx="180" cy="180" r="180" fill="#FFC61A"/><circle cx="180" cy="180" r="170" fill="none" stroke="#7A0A2C" stroke-width="14"/>${s}</svg>`;
})();

function setupRoulette() {
  currentWheel = randPick(WHEELS);
  wheelAngle = Math.random() * TAU;
  $("wheel-title").textContent = currentWheel.name;
  $("spin-btn").disabled = false;
  $("wheel-wrap").classList.remove("zoom");
  mood("wheel-bird", "evil");
  drawWheel();
  turnWheel();
}

function drawWheel() {
  const values = currentWheel.values, n = values.length, arc = TAU / n;
  const px = $("wheel-wrap").offsetWidth * Math.min(devicePixelRatio || 1, 3);
  canvas.width = canvas.height = Math.round(px);
  const k = canvas.width / 360, R = 160;
  ctx.setTransform(k, 0, 0, k, canvas.width / 2, canvas.height / 2);
  ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
  for (let i = 0; i < n; i++) {
    const start = i * arc;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, start, start + arc); ctx.closePath();
    ctx.fillStyle = VALUE_COLORS[values[i]][i % 2];
    ctx.fill();
    ctx.save();
    ctx.rotate(start + arc / 2);
    ctx.translate(R * .62, 0);
    ctx.rotate(Math.PI / 2);
    ctx.font = `400 ${n > 6 ? 42 : 54}px Dela, sans-serif`;
    if (values[i] === 1) ctx.fillStyle = "#17133B";
    else { ctx.strokeStyle = "rgba(23,19,59,.9)"; ctx.lineWidth = 9; ctx.strokeText("×" + values[i], 0, 0); ctx.fillStyle = "#FFF"; }
    ctx.fillText("×" + values[i], 0, 0);
    ctx.restore();
  }
  // 仕切り線と釘
  for (let i = 0; i < n; i++) {
    const a = i * arc;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
    ctx.strokeStyle = "#FFF"; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.beginPath(); ctx.arc(Math.cos(a) * (R - 6), Math.sin(a) * (R - 6), 6, 0, TAU);
    ctx.fillStyle = "#FFF"; ctx.fill();
  }
}

function pegAt() { return Math.floor((wheelAngle + Math.PI / 2) / (TAU / currentWheel.values.length)); }
function turnWheel(speed = 0) {
  canvas.style.transform = `rotate(${wheelAngle}rad)`;
  const peg = pegAt();
  if (peg !== lastPeg) {
    if (speed) { flap = Math.sign(peg - lastPeg) * -Math.min(34, 16 + speed * 3); blip(1500, .018, .07, "square"); buzz(6); }
    lastPeg = peg;
  }
  flap *= .84;
  $("wheel-pointer").style.transform = `rotate(${flap.toFixed(2)}deg)`;
}

function spin() {
  if (spinning || !currentWheel || current !== "roulette-screen" || $("spin-btn").disabled) return;
  spinning = true;
  $("spin-btn").disabled = true;
  $("back-btn").style.opacity = ".3";
  $("roulette-screen").classList.add("spinning");
  mood("wheel-bird", "cheer");

  const startAngle = wheelAngle;
  const extraTurns = 5 + Math.random() * 3;                // 5〜8回転
  const targetAngle = startAngle + extraTurns * TAU + Math.random() * TAU;
  const duration = 4800 + Math.random() * 700;             // 約5秒
  const startTime = performance.now();

  function frame(now) {
    const t = Math.min(Math.max((now - startTime) / duration, 0), 1);
    const eased = 1 - Math.pow(1 - t, 3);                  // だんだん遅くなる
    wheelAngle = startAngle + (targetAngle - startAngle) * eased;
    turnWheel(.1 + 6 * Math.pow(1 - t, 2));
    if (t > .6 && !$("wheel-wrap").classList.contains("zoom")) { $("wheel-wrap").classList.add("zoom"); mood("wheel-bird", "panic"); }
    if (t < 1) requestAnimationFrame(frame);
    else setTimeout(finishSpin, 380);                      // 止まった目を見せる一呼吸
  }
  requestAnimationFrame(frame);
}
$("spin-btn").addEventListener("click", spin);

/* 盤をはじいて回す（出目は「回す」ボタンと同じ乱数で決まる） */
let grab = null;
const wrap = $("wheel-wrap");
function pointerAngle(e) {
  const r = wrap.getBoundingClientRect();
  return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2);
}
wrap.addEventListener("pointerdown", (e) => {
  if (spinning || grab || $("spin-btn").disabled) return;
  grab = { id: e.pointerId, a: pointerAngle(e), t: e.timeStamp, v: 0 };
  try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* 続行 */ }
});
wrap.addEventListener("pointermove", (e) => {
  if (!grab || e.pointerId !== grab.id || spinning) return;
  const a = pointerAngle(e);
  let d = a - grab.a;
  if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU;
  const dt = Math.max(1, e.timeStamp - grab.t);
  grab.v = grab.v * .5 + (d / dt) * .5;
  grab.a = a; grab.t = e.timeStamp;
  wheelAngle += d;
  turnWheel(1);
});
function letGo(e) {
  if (!grab || e.pointerId !== grab.id) return;
  const v = e.timeStamp - grab.t > 90 ? 0 : grab.v;
  grab = null;
  flap = 0; turnWheel();
  if (e.type === "pointerup" && Math.abs(v) > .0025) spin();
}
wrap.addEventListener("pointerup", letGo);
wrap.addEventListener("pointercancel", letGo);

const CAPTION = ["セーフ！飲まなくてOK", "1杯、いただきます", "2杯、いただきます", "3杯！ 出ちゃいました"];
const RESULT_MOOD = ["relief", "cheer", "panic", "dizzy"];

function finishSpin() {
  spinning = false;
  $("back-btn").style.opacity = "1";
  $("roulette-screen").classList.remove("spinning");

  // ポインタは真上（-90°）。どのセグメントか判定
  const values = currentWheel.values;
  const arc = TAU / values.length;
  // セグメントiは wheelAngle + i*arc 〜 +arc の範囲にある
  let rel = (-Math.PI / 2 - wheelAngle) % TAU;
  if (rel < 0) rel += TAU;
  const result = values[Math.floor(rel / arc) % values.length];

  // 銃声 & 結果表示
  playGunshot();
  buzz(result ? [80, 50, 160] : 40);
  const o = $("result-overlay");
  o.dataset.v = result;
  $("result-text").textContent = "×" + result;
  $("result-text").dataset.c = "×" + result;
  $("mugs").innerHTML = result ? mugSVG(true).repeat(result) : mugSVG(false);
  $("result-cap").textContent = CAPTION[result];
  mood("result-bird", RESULT_MOOD[result]);
  $("replay-btn").classList.remove("ready");
  o.inert = false;
  o.classList.add("show");
  $("roulette-screen").inert = true;
  $("live").textContent = `結果は、かける${result}。${CAPTION[result]}`;
  replay(o, result === 3 ? "quake" : "shake");
  if (!calm.matches) { fx.classList.add("top"); fx.style.zIndex = 55; }
  if (result === 0) [120, 520, 980].forEach((t, i) => setTimeout(() => { if (o.classList.contains("show")) burst(innerWidth * [.5, .2, .8][i], innerHeight * .45, 60); }, t));
  else setTimeout(() => burst(innerWidth / 2, innerHeight * .42, 20 + result * 24, ["#FFF7E3", "#FFC61A", "#FFFFFF"]), 120);
  setTimeout(() => { $("replay-btn").classList.add("ready"); }, 1500);
}

$("replay-btn").addEventListener("click", () => {
  const o = $("result-overlay");
  o.inert = true;
  irisTo($("replay-btn"), "#FFFFFF", () => {
    o.classList.remove("show");
    fx.style.zIndex = "";
    parts = [];
    stopRouletteBgm();           // ルーレット離脱でBGM停止
    showScreen("game-screen");
    nextRound();                 // メイン画面を初期状態に戻す
  });
});

/* ==================== AIジャッジ（2人対戦用） ==================== */

const AI_KEY_STORAGE = "asasore_gemini_key";
const AI_MODEL = "gemini-2.5-flash";

function getAiKey() {
  try { return localStorage.getItem(AI_KEY_STORAGE) || ""; } catch (e) { return ""; }
}

function renderAiKeyStatus() {
  const st = $("ai-key-status"), has = !!getAiKey();
  st.textContent = has ? "設定済み（この端末に保存されています）" : "まだ設定されていません";
  st.className = has ? "ok" : "ng";
  $("ai-row-status").textContent = has ? "設定済み" : "使うにはAPIキーの設定が必要";
}

// --- 設定シート ---
const dlg = $("settings");
function openSettings(ai) {
  renderSoundToggles();
  renderAiKeyStatus();
  $("ai-key-input").value = "";
  $("sheet-main").hidden = !!ai;
  $("sheet-ai").hidden = !ai;
  $("settings-rules-btn").hidden = current === "game-screen" && state() === "running";   // 計測中は開かせない
  dlg.classList.remove("closing");
  if (!dlg.open) dlg.showModal();
}
function closeSettings() {
  if (!dlg.open || dlg.classList.contains("closing")) return;
  dlg.classList.add("closing");
  setTimeout(() => { dlg.close(); dlg.classList.remove("closing"); }, calm.matches ? 0 : 200);
  if (current === "ai-screen") resetJudge();
}
$("settings-link").addEventListener("click", () => openSettings());
$("game-settings-btn").addEventListener("click", () => openSettings());
$("settings-ai-btn").addEventListener("click", () => openSettings(true));
$("ai-settings-back-btn").addEventListener("click", () => openSettings());
$("settings-rules-btn").addEventListener("click", () => {
  if (dlg.classList.contains("closing")) return;
  const from = current;
  closeSettings();
  openRules(from);
});
dlg.addEventListener("cancel", (e) => { e.preventDefault(); closeSettings(); });
dlg.addEventListener("click", (e) => {
  const r = dlg.getBoundingClientRect();
  if (e.target === dlg && e.detail && (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right)) closeSettings();
  if (e.target.closest("[data-close]")) closeSettings();
});

$("ai-key-save").addEventListener("click", () => {
  const v = $("ai-key-input").value.trim();
  if (!v) {
    $("ai-key-status").textContent = "キーを貼り付けてから保存を押してください";
    $("ai-key-status").className = "ng";
    return;
  }
  localStorage.setItem(AI_KEY_STORAGE, v);
  $("ai-key-input").value = "";
  renderAiKeyStatus();
});
$("ai-key-delete").addEventListener("click", () => {
  localStorage.removeItem(AI_KEY_STORAGE);
  renderAiKeyStatus();
});

// --- ジャッジ画面 ---
let judgeAct = null;              // 準備が足りないときに、大きいボタンが代わりにすること
let judgeToken = 0;
function say(title, body, act, label) {
  $("verdict").textContent = title;
  $("reason").textContent = body || "";
  judgeAct = act || null;
  $("ai-judge-btn").textContent = act ? label : "ジャッジ！";
  $("versus").hidden = !currentOdai || !getAiKey();
}
const toDraw = () => showScreen("game-screen");
const toKey = () => openSettings(true);

function resetJudge() {
  judgeToken++;
  $("side-a").classList.remove("win", "lose");
  $("side-b").classList.remove("win", "lose");
  $("ai-screen").classList.remove("busy");
  $("ai-to-roulette-btn").hidden = true;
  $("ai-judge-btn").hidden = false;
  $("ai-judge-btn").disabled = false;
  mood("judge-bird", "idle");
  if (!currentOdai) say("まだお題が出ていません", "先にお題を引いてください。", toDraw, "お題を引きにいく");
  else if (!getAiKey()) say("まずは準備から", "APIキーを一度だけ設定してください。", toKey, "設定をひらく");
  else say("2人の答えを入れてください", "どちらが敗者か、必ず白黒つけます。");
}

$("ai-banner").addEventListener("click", () => {
  $("ai-answer-a").value = "";
  $("ai-answer-b").value = "";
  const d = $("ai-odai-display");
  if (currentOdai) {
    const em = document.createElement("em");
    em.textContent = currentOdai.kana;
    const words = splitWord(currentOdai.word + "と言えば？").flatMap((w) => [document.createElement("wbr"), w]);
    d.replaceChildren("「", em, "」から始まる、", ...words);
    d.hidden = false;
  } else d.hidden = true;
  resetJudge();
  showScreen("ai-screen");
});
$("ai-back-btn").addEventListener("click", () => { judgeToken++; showScreen("game-screen"); });
["ai-answer-a", "ai-answer-b"].forEach((id) => $(id).addEventListener("input", () => { if (!$("ai-to-roulette-btn").hidden) resetJudge(); }));
const enter = (e) => e.key === "Enter" && !e.isComposing && e.keyCode !== 229;   // 漢字変換の確定は除く
$("ai-answer-a").addEventListener("keydown", (e) => { if (enter(e)) $("ai-answer-b").focus(); });
$("ai-answer-b").addEventListener("keydown", (e) => { if (enter(e)) { $("ai-answer-b").blur(); $("ai-judge-btn").click(); } });

function showAiError(title, body, act, label) {
  mood("judge-bird", "panic");
  say(title, body, act, label);
}

$("ai-judge-btn").addEventListener("click", async () => {
  if ($("ai-judge-btn").disabled) return;
  if (judgeAct) { judgeAct(); return; }
  if (!currentOdai) { showAiError("まだお題が出ていません", "先にお題を引いてください。", toDraw, "お題を引きにいく"); return; }
  const key = getAiKey();
  if (!key) { showAiError("APIキーが未設定です", "一度だけ設定すれば使えます。", toKey, "設定をひらく"); return; }
  const ansA = $("ai-answer-a").value.trim();
  const ansB = $("ai-answer-b").value.trim();
  if (!ansA || !ansB) { showAiError("答えが足りません", "AとB、両方の回答を入れてください。"); return; }

  if (document.activeElement) document.activeElement.blur();
  const token = ++judgeToken;
  const btn = $("ai-judge-btn");
  btn.disabled = true;
  $("ai-screen").classList.add("busy");
  mood("judge-bird", "think");
  say("うーん…", "どっちが敗者だ…？");
  btn.textContent = "考え中…";

  const odaiStr = `「${currentOdai.kana}」から始まる、${currentOdai.word}と言えば？`;
  const prompt =
`あなたは飲み会パーティーゲームの公平な審判です。世間一般の常識・感覚に基づいて、必ず白黒つけて判定してください。

お題：${odaiStr}
回答A：「${ansA}」
回答B：「${ansB}」

判定基準：
- お題により「相応しくない」回答をした方が敗者
- 指定のひらがなで始まっていない回答は、それだけで大幅に不利
- お題の言葉との関連が薄い・無理がある方が不利
- 引き分けは禁止。僅差でも必ずどちらかを敗者にする

次のJSONだけを出力してください（他の文章は一切不要）：
{"loser":"A"または"B","reason":"敗者と判定した理由（日本語で1〜2文、パーティーの司会っぽく少しノリよく）"}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${AI_MODEL}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": key,
        },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
        }),
      }
    );
    if (token !== judgeToken) return;

    if (!res.ok) {
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        showAiError("APIキーが正しくないようです", "キーを確認して、もう一度保存してください。", toKey, "設定をひらく");
      } else if (res.status === 429) {
        showAiError("回数の上限に当たりました", "今日の無料枠か、1分あたりの制限です。少し待ってからもう一度どうぞ。");
      } else {
        showAiError("AIとの通信に失敗しました", `エラー${res.status}。少し待ってからもう一度どうぞ。`);
      }
      return;
    }

    const data = await res.json();
    if (token !== judgeToken) return;
    const text = (data.candidates?.[0]?.content?.parts || [])
      .map((p) => p.text || "")
      .join("");
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) { showAiError("AIの返事が読めませんでした", "もう一度ジャッジしてみてください。"); return; }
    const verdict = JSON.parse(jsonMatch[0]);
    const loser = verdict.loser === "B" ? "B" : "A";
    const loserAns = loser === "A" ? ansA : ansB;

    say(`敗者は ${loser}！「${loserAns}」`, verdict.reason || "");
    mood("judge-bird", "cheer");
    $("side-a").classList.add(loser === "A" ? "lose" : "win");
    $("side-b").classList.add(loser === "B" ? "lose" : "win");
    btn.hidden = true;
    $("ai-to-roulette-btn").hidden = false;
    replay($("app"), "shake");
    buzz([60, 40, 120]);
    playBooing();   // 敗者決定にブーイング
  } catch (e) {
    if (token === judgeToken) showAiError("通信エラーです", "電波のいい場所でもう一度どうぞ。");
  } finally {
    if (token === judgeToken) {
      btn.disabled = false;
      $("ai-screen").classList.remove("busy");
    }
  }
});
$("ai-to-roulette-btn").addEventListener("click", (e) => goRoulette(e.currentTarget));

/* ==================== サウンド設定（BGM・SEのオンオフ） ==================== */

const SOUND_STORAGE = "asasore_sound_settings";
const soundSettings = { bgm: true, se: true };
try {
  const saved = JSON.parse(localStorage.getItem(SOUND_STORAGE) || "{}");
  if (typeof saved.bgm === "boolean") soundSettings.bgm = saved.bgm;
  if (typeof saved.se === "boolean") soundSettings.se = saved.se;
} catch (e) { /* 壊れた保存データは無視してデフォルトで動く */ }

function saveSoundSettings() {
  try { localStorage.setItem(SOUND_STORAGE, JSON.stringify(soundSettings)); } catch (e) { /* 保存できなくても動く */ }
}
function renderSoundToggles() {
  $("bgm-toggle").setAttribute("aria-checked", soundSettings.bgm);
  $("se-toggle").setAttribute("aria-checked", soundSettings.se);
}
$("bgm-toggle").addEventListener("click", () => {
  soundSettings.bgm = !soundSettings.bgm;
  playUi(soundSettings.bgm ? "on" : "off");
  saveSoundSettings();
  renderSoundToggles();
  if (soundSettings.bgm) {
    if (current === "roulette-screen") startRouletteBgm();
    else startMainBgm();
  } else {
    stopMainBgm();
    stopRouletteBgm();
  }
});
$("se-toggle").addEventListener("click", () => {
  soundSettings.se = !soundSettings.se;
  playUi("on");                  // オンにしたときだけ鳴る
  saveSoundSettings();
  renderSoundToggles();
  if (!soundSettings.se) [gunshot, countdownSfx, buttonSfx, booingSfx].forEach((a) => a.pause());
});

/* ==================== 効果音 ==================== */

const gunshot = $("gunshot");
const countdownSfx = $("countdown");
const rouletteBgm = $("roulette-bgm");
const buttonSfx = $("button-sfx");
const booingSfx = $("booing");

// 音声の事前解錠はしない。端末によってはミュート再生が一瞬音漏れし、
// 最初のボタン押下時に銃声・カウントダウンが混ざって鳴る原因になっていた。
// 最初のボタン音で音声が解禁されるので、以降はそのまま再生すれば鳴る。
function playSe(el, from = 0) {
  if (!soundSettings.se) return;
  el.currentTime = from;
  el.play().catch(() => {});
}
const playButtonSfx = () => playSe(buttonSfx);
const playBooing = () => playSe(booingSfx);
const playGunshot = () => playSe(gunshot);
const playCountdown = (from) => playSe(countdownSfx, from);   // 途中から戻ったときは、残り秒数に合う所から鳴らす

/* --- メインBGM（ルーレット画面以外で小音量ループ） ---
   iPhoneのSafariは <audio>.volume を無視するため、
   Web Audio APIのゲインで音量を確実に絞る（効果音を邪魔しない音量）。 */
const mainBgm = $("main-bgm");
const MAIN_BGM_VOLUME = 0.12;
let bgmCtx = null;
let userTouched = false;

function initBgmGain() {
  if (bgmCtx) return;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    bgmCtx = new AC();
    const src = bgmCtx.createMediaElementSource(mainBgm);
    const gain = bgmCtx.createGain();
    gain.gain.value = MAIN_BGM_VOLUME;
    src.connect(gain);
    gain.connect(bgmCtx.destination);
  } catch (e) {
    bgmCtx = null;
    mainBgm.volume = MAIN_BGM_VOLUME;   // フォールバック
  }
}
function startMainBgm() {
  if (!soundSettings.bgm || !userTouched) return;
  initBgmGain();
  if (bgmCtx && bgmCtx.state !== "running") bgmCtx.resume().catch(() => {});
  if (mainBgm.paused) mainBgm.play().catch(() => {});
}
function stopMainBgm() { mainBgm.pause(); }
function startRouletteBgm() {
  if (!soundSettings.bgm) return;
  rouletteBgm.currentTime = 0;
  rouletteBgm.play().catch(() => {});
}
function stopRouletteBgm() {
  rouletteBgm.pause();
  rouletteBgm.currentTime = 0;
}

/* その場で合成する短い音（ルーレットの釘・文字の早送り） */
function blip(freq, len, vol, type) {
  if (!soundSettings.se || !userTouched) return;
  initBgmGain();
  if (!bgmCtx) return;
  if (bgmCtx.state !== "running") bgmCtx.resume().catch(() => {});
  const t = bgmCtx.currentTime, o = bgmCtx.createOscillator(), g = bgmCtx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * .6, t + len);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g); g.connect(bgmCtx.destination);
  o.start(t); o.stop(t + len + .01);
}

/* --- ボタンの効果音 ---
   index.html の data-se で、ボタンごとに種類を決める（書いていないボタンは「ぷに」）。
   go=始める・次へ進む / draw=カードを引く / pour=栓を抜いて注ぐ / doom=ルーレットへ / spin=盤を回す
   judge=木づち / back=戻る・閉じる / page=ページ送り / step=秒数の増減 / on・off=切り替え / none=鳴らさない */
const noiseOf = new WeakMap();
function noise(c) {
  if (!noiseOf.has(c)) {
    const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseOf.set(c, b);
  }
  const n = c.createBufferSource();
  n.buffer = noiseOf.get(c); n.loop = true;
  return n;
}
const UI_GAIN = { go: 1.5, draw: 1.6, pour: 1.25, doom: .8, spin: 2.6, judge: .8, back: 2.1, page: 2.1, step: 1.9, on: 2, off: 2 };   // 音量を「ぷに」にそろえる
function uiSound(c, dest, t, kind, x = 0) {
  const out = c.createGain();
  out.gain.value = UI_GAIN[kind] || 1;
  out.connect(dest);
  // 音の高さがある音。f→f2 に動きながら消える
  const tone = (at, f, f2, len, vol, type = "sine") => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t + at); o.frequency.exponentialRampToValueAtTime(f2, t + at + len);
    g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + .006); g.gain.exponentialRampToValueAtTime(.0001, t + at + len);
    o.connect(g); g.connect(out); o.start(t + at); o.stop(t + at + len + .02);
  };
  // 息や泡のような音
  const air = (at, f, f2, len, vol, q = 1, type = "bandpass", rise = .3) => {
    const n = noise(c), b = c.createBiquadFilter(), g = c.createGain();
    b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f, t + at); b.frequency.exponentialRampToValueAtTime(f2, t + at + len);
    g.gain.setValueAtTime(.0001, t + at); g.gain.exponentialRampToValueAtTime(vol, t + at + len * rise); g.gain.exponentialRampToValueAtTime(.0001, t + at + len);
    n.connect(b); b.connect(g); g.connect(out); n.start(t + at, Math.random() * .5); n.stop(t + at + len + .02);
  };
  const bell = (at, f, vol) => { tone(at, f, f, .42, vol); tone(at, f * 2, f * 2, .22, vol * .35); tone(at, f * 3.01, f * 3, .09, vol * .2); };
  const wood = (at, vol) => { tone(at, 880, 520, .07, vol, "triangle"); tone(at, 1900, 1300, .03, vol * .5, "square"); air(at, 2400, 1200, .035, vol * .8, 1.2, "bandpass", .05); };
  switch (kind) {
    case "go": bell(0, 523.25, .3); bell(.075, 659.25, .3); bell(.15, 1046.5, .36); break;
    case "draw": air(0, 900, 5200, .17, .9, .9, "bandpass", .55); air(.15, 3200, 1500, .05, .6, 1, "bandpass", .05); break;
    case "pour": tone(0, 260, 920, .055, .7); air(0, 1500, 900, .05, .7, .8, "bandpass", .05); air(.07, 5200, 7600, .85, .2, .5, "highpass", .12); [.2, .31, .4, .52, .61].forEach((a, i) => tone(a, 620 + i * 90, 980 + i * 120, .06, .1)); break;
    case "doom": tone(0, 340, 82, .6, .6); tone(.01, 196, 185, .85, .2, "sawtooth"); tone(.01, 277.2, 261, .8, .17, "sawtooth"); air(0, 1100, 160, .2, .6, .7, "lowpass", .04);   // スマホの小さなスピーカーでも聞こえる高さにする break;
    case "spin": air(0, 260, 2600, .5, 1, 1.4, "bandpass", .6); tone(0, 130, 520, .42, .3, "triangle"); break;
    case "judge": wood(0, .75); wood(.17, .9); break;
    case "back": tone(0, 620, 400, .075, .42); tone(.07, 420, 250, .1, .42); break;
    case "page": air(0, 2600, 5200, .1, .6, .9, "bandpass", .4); tone(.03, 700, 880, .06, .18); break;
    case "step": { const f = 420 * Math.pow(2, x * 1.6); tone(0, f, f * 1.12, .085, .5, "triangle"); break; }
    case "on": tone(0, 560, 580, .08, .4, "triangle"); tone(.08, 840, 860, .13, .45, "triangle"); break;
    case "off": tone(0, 640, 620, .08, .4, "triangle"); tone(.08, 400, 380, .13, .45, "triangle"); break;
  }
}
function playUi(kind, x) {
  if (!soundSettings.se || kind === "none") return;
  if (!kind) { playButtonSfx(); return; }
  initBgmGain();
  if (!bgmCtx) { playButtonSfx(); return; }      // 合成できない端末では「ぷに」で代える
  if (bgmCtx.state !== "running") bgmCtx.resume().catch(() => {});
  uiSound(bgmCtx, bgmCtx.destination, bgmCtx.currentTime + .005, kind, x);
}
function seOf(btn) {
  if (btn.id === "ai-judge-btn" && judgeAct) return "";                                              // 「設定をひらく」などのとき
  if (btn.id === "rules-next" && ruleAt() === rulesDots.length - 1) return "go";
  return btn.dataset.se;
}

/* --- 全ボタンの音とBGMの起動は、ここで一括して拾う --- */
document.addEventListener("click", (e) => {
  userTouched = true;
  const btn = e.target.closest("button");
  if (btn) { playUi(seOf(btn)); buzz(8); }
  // ルーレット画面以外ならBGMを流す（初回タップでの起動もここで担保）
  if (current !== "roulette-screen") startMainBgm();
}, true);

/* 別のアプリに切り替えたら音を止め、戻ったら続きから */
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { mainBgm.pause(); rouletteBgm.pause(); return; }
  if (timerInterval) keepAwake();
  if (current === "roulette-screen") { if (soundSettings.bgm) rouletteBgm.play().catch(() => {}); }
  else startMainBgm();
});

/* ==================== 起動 ==================== */
showScreen("title-screen");
renderNight();
renderTimer();
resetTable();
// ルーレットの数字を描く前に書体を読み込んでおく
if (document.fonts) document.fonts.load('46px "Dela"', "×0123").then(() => { if (currentWheel) drawWheel(); }).catch(() => {});
