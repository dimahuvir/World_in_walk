import { SEASONS, seasonFor } from "./Season";
import { useMemo } from "react";

// Сцена «берег» в разделе питомца. Всё нарисовано за птенцом, передний план свободен.
// Украшения открываются сами за все пройденные шаги.
export const PET_DECOR = [
  { id: "fern", steps: 2000, emoji: "🌿", name: ["Папоротник", "Fern"] },
  { id: "palm", steps: 8000, emoji: "🌴", name: ["Пальма", "Palm"] },
  { id: "flowers", steps: 20000, emoji: "🌺", name: ["Цветы", "Flowers"] },
  { id: "mountains", steps: 35000, emoji: "🏔️", name: ["Горы", "Mountains"] },
  { id: "lounger", steps: 55000, emoji: "⛱️", name: ["Лежак с зонтиком", "Lounger"] },
  { id: "ball", steps: 80000, emoji: "🏐", name: ["Пляжный мяч", "Beach ball"] },
  { id: "waterfall", steps: 110000, emoji: "💦", name: ["Водопад", "Waterfall"] },
  { id: "boat", steps: 150000, emoji: "⛵", name: ["Парусник", "Sailboat"] },
  { id: "balloon", steps: 200000, emoji: "🎈", name: ["Воздушный шар", "Hot air balloon"] },
  { id: "rainbow", steps: 270000, emoji: "🌈", name: ["Радуга", "Rainbow"] },
];

const seeded = (seed) => () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const n = (v) => Math.round(v * 10) / 10;
const grad = (id, stops, x2 = 0, y2 = 1) =>
  `<linearGradient id="wp-${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join("")}</linearGradient>`;

const defs = () => `<defs>
${grad("sky", [[0, "#5fb4ee"], [0.6, "#b9e2fb"], [1, "#fdf0d8"]])}
${grad("sea", [[0, "#2b86b8"], [0.6, "#3fb3c4"], [1, "#9fe0d6"]])}
${grad("sand", [[0, "#efd29a"], [0.45, "#f6dfae"], [1, "#e9c588"]])}
${grad("rockL", [[0, "#8598b4"], [1, "#a9bccb"]])}
${grad("rockD", [[0, "#566a8c"], [1, "#8297ae"]])}
${grad("trunk", [[0, "#6b4522"], [0.45, "#b8875298"], [1, "#5a3819"]], 1, 0)}
${grad("canopy", [[0, "#ff7a6b"], [1, "#d63a35"]])}
${grad("wood", [[0, "#c68b55"], [1, "#8a5a32"]])}
<radialGradient id="wp-sun"><stop offset="0" stop-color="#fffbe0"/><stop offset=".3" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffe58a" stop-opacity="0"/></radialGradient>
<radialGradient id="wp-shade" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0a2040" stop-opacity=".35"/></radialGradient>
</defs>`;

const cloud = (x, y, k, o = 1) =>
  `<g transform="translate(${x} ${y}) scale(${k})" opacity="${o}"><g fill="#d8eaf8"><ellipse cy="6" rx="38" ry="9"/></g><g fill="#fff"><circle cx="-18" cy="0" r="11"/><circle cx="-2" cy="-7" r="16"/><circle cx="17" cy="-1" r="12"/><ellipse cy="4" rx="34" ry="8"/></g></g>`;

function ridge(peaks, base, lit, dark, snow) {
  const r = seeded(31);
  return peaks.map(([x, y, w]) => {
    const jag = (x1, y1, x2, y2) => Array.from({ length: 5 }, (_, i) => {
      const t = (i + 1) / 6;
      return `L${n(x1 + (x2 - x1) * t + (r() - 0.5) * 7)} ${n(y1 + (y2 - y1) * t + (r() - 0.5) * 7)}`;
    }).join("");
    const left = `M${x - w} ${base}${jag(x - w, base, x, y)}L${x} ${y}`;
    let out = `<path d="${left}${jag(x, y, x + w, base)}L${x + w} ${base}Z" fill="url(#wp-${lit})"/>`;
    out += `<path d="M${x} ${y}${jag(x, y, x + w, base)}L${x + w} ${base}L${x + w * 0.18} ${base}L${n(x + w * 0.02)} ${n(y + (base - y) * 0.55)}L${n(x + w * 0.1)} ${n(y + (base - y) * 0.3)}Z" fill="url(#wp-${dark})"/>`;
    if (snow) {
      const h = (base - y) * 0.3, s = (w * h) / (base - y);
      out += `<path d="M${x} ${y}L${n(x + s)} ${y + h}L${n(x + s * 0.55)} ${y + h - 6}L${n(x + s * 0.2)} ${y + h + 9}L${n(x - s * 0.15)} ${y + h - 4}L${n(x - s * 0.55)} ${y + h + 6}L${n(x - s)} ${y + h}Z" fill="#fff"/><path d="M${x} ${y}L${n(x + s)} ${y + h}L${n(x + s * 0.55)} ${y + h - 6}L${n(x + s * 0.2)} ${y + h + 9}L${n(x + s * 0.06)} ${y + h * 0.55}Z" fill="#c9dbee"/>`;
    }
    return out;
  }).join("");
}

const mountains = () =>
  `<g opacity=".55">${ridge([[40, 148, 110], [180, 168, 100], [350, 152, 110]], 236, "rockL", "rockL", false)}</g>${ridge([[118, 108, 118], [288, 86, 132]], 236, "rockL", "rockD", true)}<path d="M-10 236Q40 208 90 226T190 232Q250 210 300 224T400 214V236Z" fill="#3f8a62"/><path d="M-10 236Q60 222 130 232T300 230T400 226V236Z" fill="#2f7350"/>`;

const waterfall = () => {
  const r = seeded(7);
  let streaks = "";
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    streaks += `<path d="M${n(246 + t * 9)} ${n(152 + r() * 8)}C${n(244 + t * 12)} 178 ${n(240 + t * 20)} 200 ${n(236 + t * 30)} ${n(222 + r() * 8)}" stroke="#fff" stroke-width="${n(0.7 + r() * 1.4)}" fill="none" opacity="${n(0.6 + r() * 0.4)}"/>`;
  }
  let mist = "";
  for (let i = 0; i < 16; i++) mist += `<circle cx="${n(233 + r() * 38)}" cy="${n(224 + r() * 10)}" r="${n(2 + r() * 5)}" fill="#fff" opacity=".55"/>`;
  return `<path d="M226 236L238 160L246 146L258 148L268 166L280 236Z" fill="#5d6f7c"/><path d="M245 151L256 151Q262 195 270 228L234 228Q245 195 245 151Z" fill="#a9def2" opacity=".85"/>${streaks}${mist}<path d="M224 214q10-10 16 2q-9 0-12 12zM282 210q-13-7-16 7q9-1 14 12z" fill="#2f7350"/>`;
};

const sea = () => {
  const r = seeded(11);
  let glints = "";
  for (let i = 0; i < 70; i++) {
    const y = 238 + r() * 46, w = 4 + r() * 14 * ((y - 230) / 40);
    glints += `<path d="M${n(r() * 390)} ${n(y)}h${n(w)}" stroke="#fff" stroke-width="${n(0.6 + (y - 236) / 40)}" stroke-linecap="round" opacity="${n(0.2 + r() * 0.45)}"/>`;
  }
  return `<rect y="234" width="390" height="70" fill="url(#wp-sea)"/>${glints}`;
};

// покров на песке по сезону: снег, листья, лепестки
function seasonGround() {
  const choice = localStorage.getItem("wiw_season") || "auto";
  const season = choice === "off" ? "" : SEASONS[choice] ? choice : seasonFor();
  const spots = Array.from({ length: 34 }, (_, i) => [(i * 97 + 13) % 384, 312 + ((i * 53) % 100), 3 + ((i * 7) % 4), (i * 67) % 360]);
  const scatter = (colors, ry) => spots.map(([x, y, r, a], i) => `<ellipse cx="${x}" cy="${y}" rx="${r + 1}" ry="${(r + 1) * ry}" fill="${colors[i % colors.length]}" transform="rotate(${a} ${x} ${y})"/>`).join("");
  if (season === "winter" || season === "newyear") {
    const flakes = spots.map(([x, y, r]) => `<circle cx="${x}" cy="${(y * 3) % 290}" r="${r / 2.4}" fill="#fff" opacity=".85"/>`).join("");
    const drift = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y + ry * 0.5}" rx="${rx}" ry="${ry * 0.6}" fill="#c5d9ee"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fdfeff"/>`;
    return `<path d="M0 291C60 281 120 302 200 293S330 281 390 290V420H0Z" fill="#eef5fd"/>${scatter(["#d7e7f7", "#ffffff"], 0.45)}${drift(30, 392, 46, 16)}${drift(362, 396, 52, 18)}${drift(112, 305, 34, 8)}${drift(300, 302, 40, 9)}${flakes}`;
  }
  if (season === "autumn" || season === "halloween") return scatter(["#d9571f", "#e8a01c", "#a53d22"], 0.55);
  if (season === "spring" || season === "women" || season === "easter" || season === "valentine") return scatter(["#ffb3cc", "#ffffff", "#ff8fb0"], 0.5);
  return "";
}

// ракушка, камешки и морская звезда: объёмные, с тенью и бликами
function seaTreasures() {
  const arms = [0, 1, 2, 3, 4].map((i) => {
    const a = (i * 72 - 90) * (Math.PI / 180);
    const at = (r, da = 0) => `${(Math.cos(a + da) * r).toFixed(1)} ${(Math.sin(a + da) * r).toFixed(1)}`;
    const dots = [5, 9, 13, 17].map((r, k) => `<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${(1.7 - k * 0.3).toFixed(1)}" fill="#ffd9a8"/>`).join("");
    return { shape: `${i ? "L" : "M"}${at(7, -0.628)}C${at(12, -0.28)} ${at(21, -0.2)} ${at(22)}C${at(21, 0.2)} ${at(12, 0.28)} ${at(7, 0.628)}`, dots };
  });
  const body = arms.map((x) => x.shape).join("") + "Z";
  const ribs = [-64, -43, -21, 0, 21, 43, 64].map((deg) => {
    const a = (deg - 90) * (Math.PI / 180);
    return `<path d="M0 9L${(Math.cos(a) * 19).toFixed(1)} ${(9 + Math.sin(a) * 21).toFixed(1)}" stroke="#d9826a" stroke-width="1.2" stroke-linecap="round" fill="none"/>`;
  }).join("");
  const stone = (x, y, rx, ry, c) => `<ellipse cx="${x + 2}" cy="${y + ry * 0.7}" rx="${rx}" ry="${ry * 0.5}" fill="#7a5a2a" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${x - rx * 0.3}" cy="${y - ry * 0.4}" rx="${rx * 0.4}" ry="${ry * 0.25}" fill="#fff" opacity=".6"/>`;
  return `<defs><radialGradient id="wp-star" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffb066"/><stop offset=".6" stop-color="#f2763a"/><stop offset="1" stop-color="#c24a1e"/></radialGradient><linearGradient id="wp-clam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1e6"/><stop offset="1" stop-color="#eea58c"/></linearGradient></defs>
  <ellipse cx="350" cy="399" rx="22" ry="7" fill="#7a5a2a" opacity=".3"/>
  <g transform="translate(347 390) scale(1 .78) rotate(12)"><path d="${body}" fill="url(#wp-star)" stroke="#a63c15" stroke-width="1.2" stroke-linejoin="round"/>${arms.map((x) => x.dots).join("")}<circle r="2.400" fill="#ffd9a8"/></g>
  <ellipse cx="45" cy="401" rx="22" ry="5" fill="#7a5a2a" opacity=".3"/>
  <g transform="translate(42 390) rotate(-14)"><path d="M-6 13L-18 0C-23-7-18-13-13-10C-13-17-5-18-3-13C0-18 7-17 6-12C11-17 19-13 16-7C22-8 23-1 18 1L6 13Z" fill="url(#wp-clam)" stroke="#c97c68" stroke-width="1.2" stroke-linejoin="round"/>${ribs}<path d="M-8 9H8L7 15H-7Z" fill="#eea58c" stroke="#c97c68"/></g>
  ${stone(68, 400, 8, 5, "#a9a298")}${stone(80, 404, 5, 3.5, "#c4b9a6")}${stone(328, 405, 6, 4, "#b5aa9b")}`;
}

const beach = () => {
  const r = seeded(23);
  let grains = "";
  for (let i = 0; i < 260; i++) {
    const y = 290 + r() * 128;
    grains += `<circle cx="${n(r() * 390)}" cy="${n(y)}" r="${n(0.4 + r() * 1.1)}" fill="${r() > 0.5 ? "#c9a264" : "#fff3d4"}" opacity="${n(0.4 + r() * 0.45)}"/>`;
  }
  return `<path d="M0 281C60 270 120 292 200 283S330 270 390 280V420H0Z" fill="#fff" opacity=".9"/><path d="M0 286C60 275 120 297 200 288S330 275 390 285V420H0Z" fill="#d9b577"/><path d="M0 291C60 281 120 302 200 293S330 281 390 290V420H0Z" fill="url(#wp-sand)"/>${grains}${seaTreasures()}${seasonGround()}`;
};

function frond(angle, len, droop, color, dark) {
  let leaves = "";
  const px = (t) => len * t, py = (t) => -len * 0.28 * Math.sin(t * Math.PI * 0.75) + droop * t * t;
  for (let i = 1; i < 22; i++) {
    const t = i / 22, x = px(t), y = py(t), l = len * 0.27 * Math.sin(Math.PI * (t * 0.85 + 0.1));
    leaves += `<path d="M${n(x)} ${n(y)}q${n(l * 0.35)} ${n(l * 0.25)} ${n(l * 0.55)} ${n(l * 0.95)}q${n(-l * 0.5)} ${n(-l * 0.3)} ${n(-l * 0.68)} ${n(-l * 0.82)}z" fill="${color}"/><path d="M${n(x)} ${n(y)}q${n(l * 0.4)} ${n(-l * 0.1)} ${n(l * 0.75)} ${n(-l * 0.55)}q${n(-l * 0.55)} ${n(l * 0.02)} ${n(-l * 0.82)} ${n(l * 0.42)}z" fill="${dark}"/>`;
  }
  return `<g transform="rotate(${angle})">${leaves}<path d="M0 0Q${n(px(0.5))} ${n(py(0.5) * 1.15)} ${n(px(1))} ${n(py(1))}" stroke="#b7cf5a" stroke-width="1.6" fill="none"/></g>`;
}

function palm() {
  const P = (t) => [(1 - t) * (1 - t) * 34 + 2 * (1 - t) * t * 20 + t * t * 70, (1 - t) * (1 - t) * 330 + 2 * (1 - t) * t * 220 + t * t * 128];
  let trunk = "";
  for (let i = 0; i < 24; i++) {
    const [x1, y1] = P(i / 24), [x2, y2] = P((i + 1.25) / 24), w1 = 9.5 - i * 0.2, w2 = w1 * 0.9;
    trunk += `<path d="M${n(x1 - w1)} ${n(y1)}Q${n(x1)} ${n(y1 + 3.5)} ${n(x1 + w1)} ${n(y1)}L${n(x2 + w2)} ${n(y2)}L${n(x2 - w2)} ${n(y2)}Z" fill="#9a6a3a"/><path d="M${n(x1 - w1)} ${n(y1)}Q${n(x1)} ${n(y1 + 3.5)} ${n(x1 + w1)} ${n(y1)}L${n(x2 + w2)} ${n(y2)}L${n(x2 - w2)} ${n(y2)}Z" fill="url(#wp-trunk)"/>`;
  }
  const back = [[-118, 80, 34], [-62, 84, 36], [-90, 66, 12]].map(([a, l, d]) => frond(a, l, d, "#2c6e38", "#1f5a2d")).join("");
  const front = [[-168, 96, -36], [-138, 82, -22], [-38, 90, 30], [-6, 100, 46], [28, 72, 30], [158, 62, -30]].map(([a, l, d]) => frond(a, l, d, "#4ca845", "#358a3a")).join("");
  const nut = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#7a4a22"/><circle cx="${x}" cy="${y}" r="7" fill="url(#wp-shade)"/>`;
  return `<ellipse cx="40" cy="331" rx="32" ry="6" fill="#7a5a2a" opacity=".25"/>${trunk}<g transform="translate(70 126)">${back}${front}${nut(-8, 7)}${nut(6, 9)}${nut(-1, 15)}</g>`;
}

function fern() {
  const fronds = [[-165, 50, -16, 0], [-132, 68, -30, 1], [-100, 76, -14, 0], [-72, 72, 20, 1], [-42, 66, 30, 0], [-12, 52, 22, 1]]
    .map(([a, l, d, k]) => frond(a, l, d, k ? "#57b04a" : "#3e9443", k ? "#3f9440" : "#2c7a39")).join("");
  return `<g transform="translate(54 338)">${fronds}</g>`;
}

const bloom = (x, y, s, c) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q2-9 0-17" stroke="#2f7d3a" stroke-width="2" fill="none"/><path d="M0-4Q-10-12-14-4Q-7 0 0-4ZM0-7Q9-17 13-9Q7-4 0-7Z" fill="#3e9443"/><g transform="translate(0 -20)">${[0, 72, 144, 216, 288].map((a) => `<path d="M0 0C-7-4-7-12 0-11C7-12 7-4 0 0Z" fill="${c}" transform="rotate(${a})"/>`).join("")}<circle r="3" fill="#ffd23f"/></g></g>`;

const flowers = () =>
  bloom(62, 344, 1, "#ff5d8f") + bloom(76, 349, 0.8, "#fff") + bloom(12, 352, 0.9, "#ff8a3d") + bloom(50, 356, 0.7, "#b77bff") + bloom(88, 354, 0.6, "#ff5d8f");

function lounger() {
  let canopy = "";
  const xs = [-52, -37, -15, 10, 34, 50];
  for (let i = 0; i < 5; i++) canopy += `<path d="M0 -104Q${xs[i] * 0.75} -101 ${xs[i]} -73Q${(xs[i] + xs[i + 1]) / 2} -83 ${xs[i + 1]} -73Q${xs[i + 1] * 0.75} -101 0 -104Z" fill="${i % 2 ? "#fff6e8" : "url(#wp-canopy)"}"/>`;
  return `<g transform="translate(332 322)"><ellipse cx="0" cy="23" rx="58" ry="8" fill="#7a5a2a" opacity=".25"/>
<path d="M14 24L2 -104" stroke="url(#wp-wood)" stroke-width="3.5"/><g transform="rotate(-6 0 -80)">${canopy}<path d="M-52 -73Q-45 -83 -37 -73Q-26 -83 -15 -73Q-2 -83 10 -73Q22 -83 34 -73Q42 -83 50 -73" stroke="#a82b28" stroke-width="1.2" fill="none"/><circle cy="-106" r="3" fill="#8a5a32"/></g>
<path d="M-44 8L-48 24M-4 8V24M28 8L34 24" stroke="#7a4d28" stroke-width="3.5" stroke-linecap="round"/>
<path d="M-50 2H6L28 -24L40 -19L16 11H-50Z" fill="url(#wp-wood)"/>
<path d="M-48 -3Q-46 -7 -40 -7H4L26 -30Q33 -34 37 -26L12 3H-46Q-50 2 -48 -3Z" fill="#2f9fd6"/>
<path d="M-32 -7L-27 3M-18 -7L-13 3M-4 -7L1 3M9 -12L19 -6M18 -22L28 -16" stroke="#fff" stroke-width="4"/>
<ellipse cx="29" cy="-25" rx="9" ry="5" transform="rotate(-48 29 -25)" fill="#fff"/>
</g>`;
}

const ball = () => `<g transform="translate(370 362)"><ellipse cx="-2" cy="14" rx="15" ry="4" fill="#7a5a2a" opacity=".28"/><circle r="15" fill="#fff"/><path d="M-2-3Q4-14 6-13.700A15 15 0 0 1 15-1Q7-5-2-3Z" fill="#ef4d4a"/><path d="M-2-3Q9 3 9 12A15 15 0 0 1-5 14.100Q-6 6-2-3Z" fill="#2f9fd6"/><path d="M-2-3Q-9 3-14 4A15 15 0 0 1-9-12Q-8-6-2-3Z" fill="#ffc531"/><circle r="15" fill="url(#wp-shade)"/><circle cx="-2" cy="-3" r="2.500" fill="#fff" stroke="#b9c6d6"/></g>`;

const boat = () => `<g transform="translate(112 252)"><path d="M-24 4H22L14 13H-16Z" fill="#8a3b2e"/><path d="M-24 4H22L20 6H-22Z" fill="#fff"/><path d="M0 4V-40" stroke="#6b4522" stroke-width="1.600"/><path d="M2 -38Q22 -18 20 0L2 0Z" fill="#fff"/><path d="M-2 -32Q-18 -14 -19 0L-2 0Z" fill="#e8eef7"/><path d="M0-40L9-37L0-34Z" fill="#ef4d4a"/><path d="M-32 15q8-3 16 0t16 0t16 0t14 0" stroke="#fff" fill="none" opacity=".8"/></g>`;

const balloon = () => `<g transform="translate(196 70) scale(.9)"><path d="M0-42C28-42 38-12 24 10L8 30H-8L-24 10C-38-12-28-42 0-42Z" fill="#ff7a3d"/><path d="M0-42C-16-32-18 8-6 30H6C18 8 16-32 0-42Z" fill="#ffd23f"/><path d="M0-42C-6-30-7 8-2 30H2C7 8 6-30 0-42Z" fill="#2f9fd6"/><path d="M0-42C28-42 38-12 24 10L8 30H-8L-24 10C-38-12-28-42 0-42Z" fill="url(#wp-shade)"/><path d="M-8 30L-6 43M8 30L6 43" stroke="#6b4522"/><rect x="-8" y="42" width="16" height="12" rx="2" fill="url(#wp-wood)"/></g>`;

const rainbow = () => ["#ff5a5a", "#ff9f3d", "#ffe04a", "#6fd06a", "#4ab5f5", "#9a7be0"]
  .map((c, i) => `<path d="M${-6 + i * 6} 236A${201 - i * 6} ${190 - i * 6} 0 0 1 ${396 - i * 6} 236" stroke="${c}" stroke-width="6.500" fill="none" opacity=".38"/>`).join("");

function petSceneSvg(owned) {
  const has = (id, draw) => (owned.includes(id) ? draw() : "");
  return `<svg viewBox="0 0 390 420" width="100%" height="100%" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">${defs()}
<rect width="390" height="420" fill="url(#wp-sky)"/><circle cx="326" cy="52" r="46" fill="url(#wp-sun)"/>
${cloud(84, 58, 1)}${cloud(272, 112, 0.6, 0.85)}
${has("rainbow", rainbow)}${has("mountains", mountains)}${has("waterfall", waterfall)}${has("balloon", balloon)}
${sea()}${has("boat", boat)}${beach()}
${has("palm", palm)}${has("fern", fern)}${has("flowers", flowers)}${has("lounger", lounger)}${has("ball", ball)}
</svg>`;
}

export default function PetScene({ count, children }) {
  const svg = useMemo(() => petSceneSvg(PET_DECOR.slice(0, count).map((item) => item.id)), [count]);
  return (
    <div style={{ position: "relative", width: "100%", maxWidth: 390, margin: "0 auto", aspectRatio: "390 / 420", borderRadius: 24, overflow: "hidden", boxShadow: "0 8px 22px rgba(40,90,130,.18)" }}>
      <div style={{ position: "absolute", inset: 0 }} dangerouslySetInnerHTML={{ __html: svg }} />
      <div style={{ position: "absolute", left: "50%", bottom: 0, transform: "translateX(-50%)", display: "grid", placeItems: "center" }}>{children}</div>
    </div>
  );
}
