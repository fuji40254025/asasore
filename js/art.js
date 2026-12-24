"use strict";

/* 絵の部品。ニワトリ・横丁の街並み・ジョッキ・ルール説明の挿絵。すべてSVGで描いている。 */

/* ==================== 司会のニワトリ ====================
   表情は data-mood で切り替える（css/style.css の「ニワトリの表情」）。
   idle=ふつう / cheer=わーい / think=考え中 / panic=あせり / evil=悪魔 / dizzy=酔っぱらい / relief=ほっ */
function roosterSVG(legs) {
  return `<svg class="bird" viewBox="0 0 220 ${legs ? 236 : 210}" overflow="visible">
  <g class="tail"><path d="M168 150c28-4 42-30 36-58-16 2-34 16-40 38z" fill="#2F6BFF"/><path d="M170 168c30 6 48-12 48-36-18-4-40 4-50 18z" fill="#17B897"/><path d="M166 184c24 14 46 4 52-16-16-10-38-10-52 0z" fill="#FFC61A"/></g>
  ${legs ? '<g stroke="#FFA51A" stroke-width="8" stroke-linecap="round" fill="none"><path d="M90 200v28M90 228l-14 5M90 228l12 5"/><path d="M132 200v28M132 228l-12 5M132 228l14 5"/></g>' : ""}
  <g class="horns" fill="#FFC61A"><path d="M70 62C52 56 46 38 52 20c8 12 20 18 32 24z"/><path d="M150 62c18-6 24-24 18-42-8 12-20 18-32 24z"/></g>
  <path class="comb" d="M82 62C68 50 72 28 88 32 86 12 106 6 113 20c10-13 29-4 25 14 15-4 21 15 6 29z" fill="#FF4B33"/>
  <path d="M110 50c42 0 66 36 68 82 2 44-26 74-68 74s-70-30-68-74c2-46 26-82 68-82z" fill="#FFF"/>
  <path d="M174 108c3 8 4 16 4 24 2 44-26 74-68 74-30 0-53-15-63-39 16 14 38 20 60 17 40-5 66-34 67-76z" fill="#D9E2FF"/>
  <g class="wing wl"><path d="M48 126c-24 6-34 32-20 54 18-2 32-18 32-40z" fill="#FFF"/><path d="M28 180c18-2 32-18 32-40-6 18-18 28-34 32z" fill="#C6D2FF"/></g>
  <g class="wing wr"><path d="M172 126c24 6 34 32 20 54-18-2-32-18-32-40z" fill="#EDF1FF"/><path d="M192 180c-18-2-32-18-32-40 6 18 18 28 34 32z" fill="#C6D2FF"/></g>
  <g class="cheeks" fill="#FF9DA0"><ellipse cx="70" cy="122" rx="11" ry="7"/><ellipse cx="150" cy="122" rx="11" ry="7"/></g>
  <g class="eyes e-open"><g class="pupils"><ellipse cx="86" cy="100" rx="9" ry="11.5" fill="#17133B"/><ellipse cx="134" cy="100" rx="9" ry="11.5" fill="#17133B"/><circle cx="89.5" cy="95.5" r="3.4" fill="#FFF"/><circle cx="137.5" cy="95.5" r="3.4" fill="#FFF"/></g></g>
  <g class="eyes e-happy" fill="none" stroke="#17133B" stroke-width="7" stroke-linecap="round"><path d="M75 104c4-11 18-11 22 0M123 104c4-11 18-11 22 0"/></g>
  <g class="eyes e-panic"><circle cx="86" cy="98" r="16" fill="#FFF" stroke="#17133B" stroke-width="5"/><circle cx="134" cy="98" r="16" fill="#FFF" stroke="#17133B" stroke-width="5"/><circle cx="86" cy="99" r="4.5" fill="#17133B"/><circle cx="134" cy="99" r="4.5" fill="#17133B"/></g>
  <g class="eyes e-dizzy" fill="none" stroke="#17133B" stroke-width="5" stroke-linecap="round"><path d="M86 99c2-3 6 0 4 4-3 5-12 3-12-4 0-9 14-12 19-4"/><path d="M134 99c2-3 6 0 4 4-3 5-12 3-12-4 0-9 14-12 19-4"/></g>
  <g class="brows" stroke="#17133B" stroke-width="7" stroke-linecap="round"><path d="M70 80l26 10M150 80l-26 10"/></g>
  <path d="M103 134c-9 7-10 22 0 25 6-1 8-10 7-20 0 10 2 19 8 20 9-4 8-18-1-25z" fill="#FF4B33"/>
  <g class="beak b-shut"><path d="M92 116c8-9 28-9 36 0-3 14-11 22-18 22s-15-8-18-22z" fill="#FFB31A"/><path d="M92 116c11 7 25 7 36 0-1 5-3 9-5 12-8 4-18 4-26 0-2-3-4-7-5-12z" fill="#F08A00"/></g>
  <g class="beak b-open"><path d="M94 122c8 6 24 6 32 0 2 18-6 30-16 30s-18-12-16-30z" fill="#7A1030"/><path d="M100 142c5-5 15-5 20 0-2 6-6 10-10 10s-8-4-10-10z" fill="#FF7A8A"/><path d="M90 118c8-12 32-12 40 0-10 8-30 8-40 0z" fill="#FFB31A"/></g>
  <g class="tie"><path d="M110 176l-26-14v28zM110 176l26-14v28z" fill="#2F6BFF"/><path d="M84 176v14l26-14zM136 176v14l-26-14z" fill="#1E4BCB"/><circle cx="110" cy="176" r="7.5" fill="#FFC61A"/></g>
  <g class="sweat" fill="#57C7FF"><path d="M178 66c8 10 9 18 1 20-8-1-8-10-1-20z"/><path d="M36 74c8 10 9 18 1 20-8-1-8-10-1-20z"/></g>
</svg>`;
}

document.querySelectorAll("[data-rooster]").forEach((el) => {
  el.dataset.mood = el.dataset.rooster;
  el.innerHTML = roosterSVG(el.hasAttribute("data-legs"));
});

/* ==================== 横丁の街並み（横に並べて繰り返す） ==================== */
function cityTile() {
  const win = (x, y, c, r, w, h, gx, gy, off) => {
    let s = "";
    for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) {
      if ((i * 7 + j * 5 + off) % 3 === 0) continue;
      s += `<rect x="${x + i * gx}" y="${y + j * gy}" width="${w}" height="${h}" rx="2"/>`;
    }
    return s;
  };
  const lantern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-8" y="-17" width="16" height="5" rx="1.5" fill="#17133B"/><ellipse rx="15" ry="14" fill="#FF4B33"/><path d="M-13-6h26M-15 0h30M-13 6h26" stroke="#C92A1C" stroke-width="1.6"/><rect x="-8" y="12" width="16" height="5" rx="1.5" fill="#17133B"/></g>`;
  const sign = (x, y, t, bg, fg) => `<g transform="translate(${x} ${y})"><rect width="26" height="${t.length * 23 + 9}" rx="5" fill="${bg}"/>${[...t].map((c, i) => `<text x="13" y="${23 + i * 23}" text-anchor="middle" font-size="19" fill="${fg}">${c}</text>`).join("")}</g>`;
  return `<svg class="tile" viewBox="0 0 480 300"><g class="far"><path d="M0 300V150h46v-34h54v60h32V92h58v70h38v-50h64v74h30V104h52v52h40v-32h66v176z"/></g>
  <g class="lit farlit">${win(56, 128, 3, 5, 8, 10, 14, 20, 1)}${win(140, 104, 4, 6, 7, 10, 12, 20, 2)}${win(238, 124, 4, 5, 8, 10, 13, 20, 0)}${win(330, 116, 3, 6, 8, 10, 15, 20, 1)}${win(424, 136, 4, 4, 8, 10, 12, 20, 2)}</g>
  <g class="near"><path d="M0 300v-88l12-14h96l12 14v-6h10v-40h70v46l14-20h104l14 20v-42h62v34h10l12-14h64l0 110z"/></g>
  <g class="lit">${win(142, 180, 3, 2, 12, 14, 18, 24, 1)}${win(344, 184, 2, 2, 14, 14, 22, 24, 2)}<rect x="16" y="226" width="88" height="34" rx="3"/><rect x="222" y="224" width="98" height="36" rx="3"/><rect x="412" y="230" width="60" height="30" rx="3"/></g>
  <g class="noren"><path d="M12 222h96v20l-12 6-12-6-12 6-12-6-12 6-12-6-12 6-12-6zM218 220h106v20l-13 6-13-6-14 6-13-6-13 6-13-6-14 6-13-6z"/></g>
  ${sign(116, 214, "酒場", "#FFC61A", "#17133B")}${sign(192, 176, "おでん", "#FFF", "#E5123F")}${sign(386, 178, "歌", "#17B897", "#FFF")}
  ${lantern(22, 266, 1)}${lantern(98, 266, 1)}${lantern(230, 266, 1)}${lantern(312, 266, 1)}${lantern(444, 262, .9)}
  <g class="wire"><path d="M0 172c60 16 90 10 130-6M200 168c60 24 120 20 132 2M396 168c30 14 60 14 84 4" fill="none" stroke-width="2"/></g></svg>`;
}

function buildCity() {
  const city = document.getElementById("city");
  const tile = city.clientHeight * 1.6 || 480;
  let n = Math.ceil(innerWidth / tile);
  if (n % 2 === 0) n++;
  if (city.childElementCount !== n) city.innerHTML = cityTile().repeat(n);
}
buildCity();
addEventListener("resize", buildCity);

/* ==================== ジョッキ ==================== */
function mugSVG(full) {
  return `<svg class="mug${full ? "" : " empty"}" viewBox="0 0 120 130" overflow="visible">
  <path d="M84 48h14c12 0 18 7 18 18v18c0 12-7 19-18 19H84" fill="none" stroke="#FFF" stroke-width="11"/>
  <path d="M14 30h76l-4 88c0 5-4 8-9 8H27c-5 0-9-3-9-8z" fill="#FFF" fill-opacity=".55"/>
  <g class="fill"><path d="M20 38h64l-3 76c0 4-2 6-6 6H29c-4 0-6-2-6-6z" fill="#FFB300"/><path d="M62 38h22l-3 76c0 4-2 6-6 6H60z" fill="#F08A00"/><g fill="#FFE59A"><circle cx="36" cy="96" r="4"/><circle cx="46" cy="70" r="3"/><circle cx="68" cy="88" r="3.5"/><circle cx="56" cy="106" r="2.5"/></g></g>
  <path class="head" d="M10 36C2 24 14 10 26 16 32 2 50 2 56 12c10-10 28-4 28 8 14 0 16 18 4 22-4 14-16 8-18 2-8 6-18 4-22-2-8 10-24 8-26-2-6 2-10 0-12-4z" fill="#FFF"/>
  <path d="M30 52l2 54M48 54v52" stroke="#FFF" stroke-opacity=".45" stroke-width="5" stroke-linecap="round"/></svg>`;
}

/* ==================== ルール説明 ==================== */
const HAND = (c, d) => `<path d="M0-9h44c12 0 12 18 0 18H34v4c0 14-9 21-22 21H-6c-14 0-22-9-22-22v-8C-28-6-14-9 0-9z" fill="${c}"/><path d="M34 13H12M32 22H12" stroke="${d}" stroke-width="4" stroke-linecap="round"/><rect x="-52" y="-10" width="28" height="42" rx="6" fill="${d}"/>`;
const FACE = (x, y, s, c, eyes) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="34" fill="${c}"/>${eyes || '<circle cx="-11" cy="-3" r="4.5" fill="#17133B"/><circle cx="11" cy="-3" r="4.5" fill="#17133B"/><path d="M-9 11c5 6 13 6 18 0" fill="none" stroke="#17133B" stroke-width="4.5" stroke-linecap="round"/>'}</g>`;
const SAD = '<path d="M-19-6l11-7M19-6l-11-7" stroke="#17133B" stroke-width="4.5" stroke-linecap="round"/><circle cx="-10" cy="2" r="4" fill="#17133B"/><circle cx="10" cy="2" r="4" fill="#17133B"/><path d="M-9 18c5-7 13-7 18 0" fill="none" stroke="#17133B" stroke-width="4.5" stroke-linecap="round"/>';

function miniWheel() {
  const v = [0, 1, 2, 1, 3, 1, 2, 1], c = { 0: "#17B897", 1: "#FFC61A", 2: "#FF7A1A", 3: "#E5123F" };
  return v.map((n, i) => {
    const a = (i * 45 - 112.5) * Math.PI / 180, b = a + Math.PI / 4, m = a + Math.PI / 8, p = (q, r) => `${(q * r).toFixed(1)}`;
    return `<path d="M0 0L${p(Math.cos(a), 88)} ${p(Math.sin(a), 88)}A88 88 0 0 1 ${p(Math.cos(b), 88)} ${p(Math.sin(b), 88)}z" fill="${c[n]}"/><text x="${p(Math.cos(m), 60)}" y="${p(Math.sin(m), 60)}" text-anchor="middle" dominant-baseline="central" font-size="25" fill="${n === 1 ? "#17133B" : "#FFF"}" transform="rotate(${i * 45} ${p(Math.cos(m), 60)} ${p(Math.sin(m), 60)})">×${n}</text>`;
  }).join("");
}

const RULES = [
  { bg: "#2F6BFF", art: `<g transform="rotate(-5 160 110) translate(160 110) scale(1.18) translate(-160 -108)"><rect x="52" y="34" width="216" height="158" rx="24" fill="#1E4BCB"/><rect x="52" y="26" width="216" height="158" rx="24" fill="#FFF"/><circle cx="102" cy="76" r="32" fill="#FF4B33"/><text x="102" y="77" text-anchor="middle" dominant-baseline="central" font-size="40" fill="#FFF">あ</text><text x="146" y="84" font-size="20" fill="#17133B">から始まる</text><text x="160" y="142" text-anchor="middle" font-size="34" fill="#17133B">大きいもの</text></g>`,
    html: `お題を引く。<br><b>「<i class="blank c"></i>から始まる、|<i class="blank"></i>と|言えば？」</b>` },
  { bg: "#FF7A1A", art: `<svg x="80" y="8" width="180" height="196" viewBox="0 0 120 130" overflow="visible">${mugSVG(true)}</svg><text x="146" y="138" text-anchor="middle" font-size="58" fill="#17133B">30</text>`,
    html: `タイマーをスタート！<br>時間内に、|お題に合う|答えを|<b>こっそり</b>|考えよう。` },
  { bg: "#FFC61A", dark: 1, art: `<path d="M34 22h120c14 0 22 8 22 22v34c0 14-8 22-22 22h-20l6 26-34-26H34c-14 0-22-8-22-22V44c0-14 8-22 22-22z" fill="#FFF"/><text x="94" y="72" text-anchor="middle" font-size="32" fill="#E5123F">せーの！</text><svg x="150" y="42" width="164" height="164" viewBox="0 0 220 210" data-mood="cheer" class="mood" overflow="visible">${roosterSVG(false)}</svg>`,
    html: `時間切れになったら、<br>全員で<b>一斉に発表！</b>` },
  { bg: "#17B897", art: `${FACE(160, 118, 1.15, "#FFD9A8", SAD)}<g transform="translate(62 40) rotate(38)">${HAND("#FFF", "#2F6BFF")}</g><g transform="translate(262 48) rotate(140) scale(1 -1)">${HAND("#FFF", "#FFC61A")}</g><g transform="translate(58 176) rotate(-24)">${HAND("#FFF", "#FF4B33")}</g>`,
    html: `「せーの」で、|<b>一番お題に|相応しくない答え</b>を|出した人を、|全員で|同時に|指差す！` },
  { bg: "#5A3FD6", art: `${FACE(66, 132, .95, "#FFC9B0")}${FACE(254, 132, .95, "#BFE6FF")}${FACE(160, 106, 1.45, "#FFD9A8", SAD)}<g transform="translate(160 32)"><circle r="27" fill="#E5123F"/><svg x="-17" y="-17" width="34" height="34" viewBox="0 0 24 24" color="#FFF" style="--hole:#E5123F"><use href="#i-skull"/></svg></g>`,
    html: `一番|指を差された人が|<b>敗者</b>。|票が割れて|決まらなかったら|引き分け。|<span class="nb">ルーレットはなし！</span>` },
  { bg: "#B00E36", art: `<g transform="translate(160 112)"><circle r="98" fill="#FFC61A"/>${miniWheel()}<circle r="20" fill="#17133B"/></g><path d="M160 44c-6-14-14-19-14-29a14 14 0 0 1 28 0c0 10-8 15-14 29z" fill="#FFF"/>`,
    html: `敗者は|<b>ルーレット</b>へ。|止まった数字|（×0〜×3）の|杯数を|飲む！` },
  { bg: "#FF5C7A", art: `<g transform="translate(92 104)"><circle r="68" fill="#FFF"/><circle r="46" fill="#2F9BFF"/><path d="M-30-22c14-12 30-10 34 0s-10 12-8 22-14 12-22 2-14-16-4-24zM14 6c12-8 24-2 24 6-4 12-14 20-22 20-6-8-8-20-2-26z" fill="#3DD68C"/></g><g transform="translate(232 108)"><circle r="68" fill="#FFF"/><path d="M0 40C-44 12-44-26-20-30-8-32 0-22 0-16c0-6 8-16 20-14 24 4 24 42-20 70z" fill="#FF4B33"/></g>`,
    html: `「大きいもの」に|<span class="nb">「地球」もアリなら</span>|<span class="nb">「家族の愛」もアリ。</span>|<b>価値観のズレ</b>こそが|このゲームの|醍醐味。|心を込めて|指を差せ！` }
];
document.getElementById("rules-list").innerHTML = RULES.map((r, i) =>
  `<article class="rule" style="--bg:${r.bg}"><div class="rule-art"><svg viewBox="0 0 320 212" aria-hidden="true">${r.art}</svg></div><div class="rule-body">${i < 6 ? `<span class="rule-num">${i + 1}</span>` : ""}<p>${r.html.replaceAll("|", "<wbr>")}</p></div></article>`).join("");
document.getElementById("rules-dots").innerHTML = RULES.map(() => "<i></i>").join("");
