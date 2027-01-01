// Полные картины городов (как у Санкт-Петербурга): небо, дальний план, достопримечательности, вода или улица и дорожка для птенца.
// Холст 360 × (310 + lift), линия горизонта — 218, низ прижат: выросшему птенцу добавляется земля.

const times = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
const at = (x, y, node, key, s = 1) => <g key={key} transform={`translate(${x} ${y}) scale(${s})`}>{node}</g>;

// ── небо ──
let night = false; // на ночных открытках вместо солнца своя луна
const sun = (x, y, r = 20, c = "#fff3c4") => (night ? null :
  <g><circle cx={x} cy={y} r={r * 1.7} fill={c} opacity=".25" /><circle cx={x} cy={y} r={r} fill={c} opacity=".95" /></g>
);
const clouds = (list) => (
  <g fill="#fff" opacity=".55">{list.map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y}q6-14 20-9 8-11 21-3 13-2 14 12z`} />)}</g>
);
const birds = (list, c = "#fff") => (
  <g fill="none" stroke={c} strokeWidth="1.8" strokeLinecap="round">{list.map(([x, y]) => <path key={`${x}-${y}`} d={`M${x} ${y}q5-5 9 0 4-5 9 0`} />)}</g>
);

// ── растения ──
const trunk = <path d="M0 0V-18" stroke="#6b4a2a" strokeWidth="4" strokeLinecap="round" />;
const tree = (x, y, s = 1, c = "#3f8a4f", flowers) => at(x, y, (
  <>
    {trunk}
    <circle cx="-9" cy="-24" r="11" fill={c} /><circle cx="9" cy="-24" r="11" fill={c} /><circle cx="0" cy="-34" r="13" fill={c} />
    <circle cx="-4" cy="-37" r="6" fill="#fff" opacity=".16" />
    {flowers && [[-10, -26], [-2, -40], [8, -30], [2, -22], [12, -20], [-12, -18]].map(([a, b]) => <circle key={`${a}${b}`} cx={a} cy={b} r="2.6" fill={flowers} />)}
  </>
), `t${x}${y}`, s);
const pine = (x, y, s = 1) => at(x, y, (<><path d="M0 0V-8" stroke="#6b4a2a" strokeWidth="3" /><path d="M-11-6L0-22 11-6ZM-9-16L0-32 9-16ZM-7-26L0-40 7-26Z" fill="#2f6b4a" /><path d="M-4-33L0-40 4-33Z" fill="#fff" /></>), `p${x}${y}`, s);
const palm = (x, y, s = 1) => at(x, y, (
  <>
    <path d="M0 0Q5-24-1-46" stroke="#8a6232" strokeWidth="4.5" fill="none" strokeLinecap="round" />
    <path d="M-1-46q-18-8-24 8 12-9 24-8zM-1-46q18-10 25 6-13-8-25-6zM-1-46q-8-18-22-13 13 1 22 13zM-1-46q10-17 23-11-14 0-23 11zM-1-46q-1-14 5-19 0 10-5 19z" fill="#2f8f55" stroke="#1f6a3e" strokeWidth=".8" />
    <circle cx="-2" cy="-43" r="3" fill="#8a4a1a" /><circle cx="3" cy="-42" r="3" fill="#a25a22" />
  </>
), `m${x}${y}`, s);
const cypress = (x, y, s = 1) => at(x, y, <path d="M0 0V-6M0-4C-9-10-7-34 0-50 7-34 9-10 0-4Z" fill="#2c5a3a" stroke="#2c5a3a" strokeWidth="2" />, `c${x}${y}`, s);

// ── постройки ──
const windows = (x, y, w, h, c = "#ffe9a0") => (
  <g fill={c}>{times(Math.max(0, Math.floor((h - 4) / 9)), (r) => times(Math.max(1, Math.floor((w - 3) / 8)), (k) => <rect key={`${r}-${k}`} x={x + 3 + k * 8} y={y + 5 + r * 9} width="3.6" height="5" opacity={(r + k) % 3 ? 0.9 : 0.4} />))}</g>
);
const house = (x, y, w, h, wall, roof, kind = "gable") => (
  <g key={`h${x}${y}`}>
    <rect x={x} y={y - h} width={w} height={h} fill={wall} />
    {kind === "gable" && <path d={`M${x - 2} ${y - h}L${x + w / 2} ${y - h - w * 0.55}L${x + w + 2} ${y - h}Z`} fill={roof} />}
    {kind === "flat" && <rect x={x - 1} y={y - h - 4} width={w + 2} height="5" fill={roof} />}
    {kind === "dome" && <path d={`M${x + 1} ${y - h}Q${x + 1} ${y - h - w * 0.75} ${x + w / 2} ${y - h - w * 0.75}Q${x + w - 1} ${y - h - w * 0.75} ${x + w - 1} ${y - h}Z`} fill={roof} />}
    {windows(x, y - h, w, h, "#4a5a7a")}
  </g>
);
const tower = (x, y, w, h, c, lit) => (
  <g key={`w${x}${h}`}><rect x={x} y={y - h} width={w} height={h} fill={c} /><rect x={x + w * 0.68} y={y - h} width={w * 0.32} height={h} fill="#000" opacity=".16" />{windows(x, y - h, w, h, lit)}</g>
);
const skyline = (c, hs, o = 0.5) => (
  <path d={`M0 218V${218 - hs[0]}${hs.map((h, i) => `H${(i * 360) / hs.length}V${218 - h}H${((i + 1) * 360) / hs.length}`).join("")}V218Z`} fill={c} opacity={o} />
);
const onion = (x, y, r, c = "#ffc933") => (
  <g key={`o${x}${y}`}><path d={`M${x - r * 0.6} ${y}C${x - r * 1.5} ${y - r} ${x - r * 0.4} ${y - r * 1.4} ${x} ${y - r * 2.2}C${x + r * 0.4} ${y - r * 1.4} ${x + r * 1.5} ${y - r} ${x + r * 0.6} ${y}Z`} fill={c} stroke="#a8761a" strokeWidth=".7" /><path d={`M${x} ${y - r * 2.2}v-${r}M${x - 2.5} ${y - r * 2.8}h5`} stroke="#ffd76a" strokeWidth="1.4" /></g>
);
const column = (x, y, h, c = "#f1e8d6") => (
  <g key={`k${x}${y}`}><rect x={x} y={y - h} width="7" height={h} fill={c} /><path d={`M${x + 2.3} ${y - h}v${h}M${x + 4.7} ${y - h}v${h}`} stroke="#c9bb9a" strokeWidth=".8" /><rect x={x - 2} y={y - h - 4} width="11" height="4" fill={c} stroke="#c9bb9a" strokeWidth=".6" /></g>
);
const mountain = (d, c, o = 1) => <path d={d} fill={c} opacity={o} />;
const lamp = (x, y = 219) => (
  <g key={`l${x}`}><path d={`M${x} ${y}v-26M${x - 6} ${y - 22}h12`} stroke="#1f2440" strokeWidth="2" strokeLinecap="round" />{[-6, 6].map((d) => <g key={d}><circle cx={x + d} cy={y - 19} r="6" fill="#ffd76a" opacity=".28" /><circle cx={x + d} cy={y - 19} r="2.6" fill="#ffe9a0" /></g>)}</g>
);
const lanterns = (y, c = "#e8243c") => (
  <g><path d={`M0 ${y}Q90 ${y + 20} 180 ${y}T360 ${y}`} fill="none" stroke="#5a2a2a" strokeWidth="1.2" />{[28, 70, 112, 248, 292, 336].map((x, i) => <g key={x} transform={`translate(${x} ${y + 5 + (i % 3 === 1 ? 5 : 2)})`}><ellipse cy="7" rx="6" ry="7.500" fill={c} /><path d="M-3 0h6M-3 14h6M0 14v6" stroke="#ffd23f" strokeWidth="1.8" /></g>)}</g>
);
const flagsLine = (y) => (
  <g><path d={`M0 ${y}Q180 ${y + 26} 360 ${y}`} fill="none" stroke="#fff" strokeWidth="1" />{times(17, (i) => { const x = 10 + i * 21; const t = x / 360; return <path key={i} d={`M${x} ${y + 52 * t * (1 - t)}h11l-5.500 12z`} fill={["#e8243c", "#ffd23f", "#2a8fd6", "#3fae5f", "#b86adf"][i % 5]} />; })}</g>
);

// ── транспорт и жители ──
const bob = (node, sec = 3.4) => <g className="pet-anim" style={{ animation: `wiw-bob ${sec}s ease-in-out infinite` }}>{node}</g>;
const waves = (x, y) => <path d={`M${x} ${y}q6-4 12 0t12 0 12 0 12 0 12 0`} fill="none" stroke="#e4f2ff" strokeWidth="1.5" opacity=".8" />;
const sailboat = (x, y, s = 1, c = "#fff") => at(x, y, bob(<><path d="M0 0H48L40 11H9Z" fill="#7a3d24" /><path d="M23 0V-42" stroke="#3a2218" strokeWidth="2" /><path d="M25-40Q47-22 45-3H25Z" fill={c} stroke="#6a7a9a" strokeWidth=".7" /><path d="M21-36Q4-20 3-3H21Z" fill={c} stroke="#6a7a9a" strokeWidth=".7" />{waves(-4, 14)}</>), `s${x}${y}`, s);
const ship = (x, y, s = 1, hull = "#2a3a5a", stripe = "#e0533a") => at(x, y, bob(<><path d="M0 0H92L80 17H10Z" fill={hull} /><path d="M3 4H89" stroke={stripe} strokeWidth="3" /><rect x="18" y="-13" width="54" height="13" fill="#fff" /><rect x="28" y="-23" width="32" height="10" fill="#fff" /><rect x="36" y="-34" width="8" height="11" fill={stripe} /><rect x="49" y="-34" width="8" height="11" fill={stripe} />{windows(18, -14, 54, 14, "#2f5aa8")}<circle cx="45" cy="-42" r="4" fill="#fff" opacity=".6" /><circle cx="55" cy="-49" r="5.500" fill="#fff" opacity=".4" />{waves(6, 22)}</>, 4), `v${x}${y}`, s);
const gondola = (x, y, s = 1, c = "#8a3a1a") => at(x, y, bob(<><path d="M0 0Q30 16 70 0L60 12H12Z" fill={c} /><circle cx="22" cy="0" r="4" fill="#ff8a2a" /><circle cx="31" cy="1" r="4" fill="#ffd23f" /><circle cx="40" cy="0" r="4" fill="#5fbf4a" /><circle cx="53" cy="-9" r="4.500" fill="#f2c9a0" /><path d="M44-11L53-19 62-11Z" fill="#e0b04a" /><path d="M53-5V4" stroke="#2a6fd6" strokeWidth="6" />{waves(4, 17)}</>, 3), `g${x}${y}`, s);
const wheels = (a, b) => (<g fill="#1f2430" stroke="#cfd6e0" strokeWidth="1.8"><circle cx={a} cy="0" r="6" /><circle cx={b} cy="0" r="6" /></g>);
const car = (x, y, c, s = 1, taxi) => at(x, y, <><path d="M0-2V-12H10L17-23H38L47-12H58V-2Z" fill={c} stroke="#1f2430" strokeWidth="1" /><path d="M19-21H26V-13H13ZM29-21H36L43-13H29Z" fill="#bfe4ff" />{taxi && <rect x="22" y="-28" width="12" height="5" fill="#fff" stroke="#1f2430" strokeWidth=".8" />}<circle cx="56" cy="-8" r="2.5" fill="#fff3a0" />{wheels(13, 45)}</>, `a${x}${y}`, s);
const bus = (x, y, c, s = 1) => at(x, y, <><rect x="0" y="-38" width="74" height="35" rx="6" fill={c} stroke="#1f2430" strokeWidth="1" />{windows(1, -39, 72, 18, "#dff1ff")}{windows(1, -22, 72, 16, "#dff1ff")}<path d="M0-21H74" stroke="#fff3c0" strokeWidth="2" />{wheels(16, 58)}</>, `b${x}${y}`, s);
const tuktuk = (x, y, s = 1) => at(x, y, <><path d="M2-4V-16Q4-28 18-28H34Q42-26 44-14L52-12V-4Z" fill="#2fae6a" stroke="#14402a" strokeWidth="1" /><path d="M0-27Q16-36 40-28L38-24H4Z" fill="#ffd23f" /><path d="M8-24H20V-14H6ZM23-24H33L38-14H23Z" fill="#d8f2ff" />{wheels(13, 43)}</>, `u${x}${y}`, s);
const train = (x, y) => at(x, y, <><path d="M0-4V-22H96Q122-20 132-4Z" fill="#fff" stroke="#6a7a9a" strokeWidth="1" /><path d="M0-9H126" stroke="#2a6fd6" strokeWidth="3" />{times(10, (i) => <rect key={i} x={6 + i * 9.5} y="-19" width="5.500" height="6" fill="#2a3a5a" />)}<path d="M-6 1H140" stroke="#4a4a5a" strokeWidth="2.5" /></>, "train");
const camel = (x, y, s = 1) => at(x, y, <><path d="M6 0V-16M13 0V-16M30 0V-16M37 0V-16" stroke="#9a6a2a" strokeWidth="3.4" strokeLinecap="round" /><path d="M2-16Q2-26 10-27Q16-40 22-27Q28-39 34-26Q40-25 42-22L46-36Q54-42 58-34L50-32 46-16Q36-11 22-13Q8-11 2-16Z" fill="#c8913f" stroke="#7a5220" strokeWidth="1" /><path d="M15-29H30L28-19H17Z" fill="#d1433a" /><circle cx="53" cy="-36" r="1.4" fill="#2a1a0a" /></>, `e${x}${y}`, s);
const elephant = (x, y, s = 1) => at(x, y, <><path d="M8 0V-12M18 0V-12M34 0V-12M44 0V-12" stroke="#7d8598" strokeWidth="7" /><ellipse cx="26" cy="-22" rx="24" ry="16" fill="#9aa2b4" /><circle cx="50" cy="-28" r="13" fill="#9aa2b4" /><path d="M58-24Q66-14 62-2Q58 0 57-4Q60-14 52-18Z" fill="#9aa2b4" /><ellipse cx="45" cy="-27" rx="7" ry="11" fill="#b9c0cf" /><circle cx="55" cy="-31" r="1.6" fill="#1f2430" /><path d="M13-36H39L36-18H16Z" fill="#d1433a" /><path d="M13-36H39M16-18H36" stroke="#ffd23f" strokeWidth="2.4" /></>, `f${x}${y}`, s);
const penguin = (x, y, s = 1) => at(x, y, <><ellipse cx="0" cy="-12" rx="8" ry="12" fill="#1f2430" /><ellipse cx="1" cy="-10" rx="5" ry="9" fill="#fff" /><circle cx="3" cy="-18" r="1.4" fill="#1f2430" /><path d="M6-16l6 2-6 2z" fill="#ff9a2a" /><path d="M-4 0h5M3 0h5" stroke="#ff9a2a" strokeWidth="2.4" strokeLinecap="round" /></>, `q${x}${y}`, s);
const umbrella = (x, y, c) => at(x, y, <><path d="M0 0V-24" stroke="#7a5a2a" strokeWidth="2" /><path d="M-18-22Q0-40 18-22Z" fill={c} /><path d="M-6-22Q0-40 6-22Z" fill="#fff" opacity=".85" /></>, `z${x}`);

// ── низ картины: вода, улица, песок или сад + дорожка, по которой идёт птенец ──
const GROUND = {
  sea: ["#3fa9d8", "#0f4f86"], river: ["#5f8fc4", "#23406e"], night: ["#6a5fa8", "#1d2550"], street: ["#6a7080", "#3a404e"],
  square: ["#a8584a", "#6a2f2a"], sand: ["#f2cf82", "#c9953f"], park: ["#6fbf5f", "#2f6b3a"],
};
const WALK = {
  stone: ["#8a8598", "#65607a", "#f4f7ff"], cobble: ["#b08a6a", "#86644a", "#e8d3b0"], wood: ["#b9804a", "#8a5a2c", "#e0b684"],
  sand: ["#f4d897", "#d9b263", "#fff0c8"], path: ["#d8c49a", "#b49c70", "#f3e6c4"],
};
function Ground({ id, type, walk, H }) {
  const water = type === "sea" || type === "river" || type === "night";
  const [a, b, edge] = WALK[walk];
  const q = H - 34;
  return (
    <g>
      <defs><linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={GROUND[type][0]} /><stop offset="1" stopColor={GROUND[type][1]} /></linearGradient></defs>
      <rect x="0" y="218" width="360" height={H - 218} fill={`url(#g-${id})`} />
      <path d="M0 219H360" stroke="#fff" strokeWidth="2" opacity=".55" />
      {water && <path d="M12 232h22M80 228h28M160 229h36M168 238h22M298 229h24M304 238h12M46 252h30M120 243h22M196 272h30M330 254h22M18 268h34M132 268h20M270 233h16M240 262h20" stroke="#e4f2ff" strokeWidth="2" strokeLinecap="round" opacity=".5" />}
      {type === "street" && <><path d="M0 250H360" stroke="#fff" strokeWidth="2.5" strokeDasharray="18 14" opacity=".7" /><path d="M0 224H360" stroke="#c9ced8" strokeWidth="6" /></>}
      {type === "square" && <path d={times(5, (r) => times(16, (k) => `M${k * 24 + (r % 2) * 12} ${228 + r * 12}h14`).join("")).join("")} stroke="#f0b8a0" strokeWidth="2.5" strokeLinecap="round" opacity=".35" />}
      {type === "sand" && <path d="M0 236q60-14 130 0t130-2 100-4M30 262q50-10 110 0M220 258q60-10 130 0" fill="none" stroke="#fff0c4" strokeWidth="3" opacity=".6" />}
      {type === "park" && [[24, 240], [96, 232], [150, 262], [214, 238], [262, 268], [318, 246], [344, 228], [58, 268], [190, 252], [300, 232]].map(([x, y], i) => <g key={x}><path d={`M${x - 5} ${y}l2-7 3 7 3-7 2 7`} fill="none" stroke="#a8e08a" strokeWidth="1.5" /><circle cx={x + 10} cy={y - 2} r="2.4" fill={["#ffd23f", "#ff7aa0", "#fff"][i % 3]} /></g>)}
      <rect x="0" y={q} width="360" height="34" fill={a} />
      <path d={`M0 ${q + 12}H360M0 ${q + 23}H360${times(10, (i) => `M${18 + i * 38} ${q + 2}v10M${36 + i * 38} ${q + 12}v11M${14 + i * 38} ${q + 23}v11`).join("")}`} stroke={b} strokeWidth="1.5" />
      <path d={`M0 ${q - 4}H360V${q + 3}Q340 ${q + 7} 322 ${q + 3}T282 ${q + 3}T240 ${q + 4}T196 ${q + 2}T150 ${q + 4}T104 ${q + 2}T58 ${q + 4}T0 ${q + 2}Z`} fill={edge} />
    </g>
  );
}

// ── города ──
// main — главная достопримечательность справа; up — дополнительный рисунок из приложения
const main = (art, artId, w, h, right = 10, bottom = 222) => <g id={artId} transform={`translate(${360 - right - w - 16} ${bottom - h})`}>{art}</g>;

const CITIES = {
  odesa: { g: "sea", walk: "wood", art: [128, 139], draw: () => (<>
    {sun(176, 132)}{clouds([[120, 104], [210, 92]])}{birds([[96, 134], [150, 110], [196, 152]])}{skyline("#5f8fb0", [26, 34, 22, 30, 18, 24, 20, 28], 0.35)}
    {/* Оперный театр */}
    <rect x="26" y="180" width="82" height="38" fill="#f4e2c4" /><path d="M42 180Q67 138 92 180Z" fill="#6fae9a" /><circle cx="67" cy="151" r="4" fill="#ffd23f" />{times(8, (i) => <path key={i} d={`M${31 + i * 10} 218v-22a3.500 3.500 0 017 0v22z`} fill="#8a6a5a" />)}<path d="M24 180H110M24 190H110" stroke="#c9a77c" strokeWidth="2.5" />
    {/* Потёмкинская лестница */}
    {times(7, (i) => <rect key={i} x={138 - i * 6} y={186 + i * 4.6} width={28 + i * 12} height="4.6" fill={i % 2 ? "#e8dcc4" : "#c9bba0"} />)}<circle cx="152" cy="180" r="4" fill="#4a5a6a" /><path d="M152 184v4" stroke="#4a5a6a" strokeWidth="4" />
    {/* Воронцовский маяк */}
    <path d="M196 218L200 162H210L214 218Z" fill="#fff" stroke="#9aa8bd" /><path d="M199 178h12M198 196h14" stroke="#e0533a" strokeWidth="5" /><rect x="198" y="153" width="14" height="9" fill="#ffe9a0" stroke="#5a6a86" /><path d="M196 153l9-9 9 9z" fill="#e0533a" />
    {palm(18, 220, 0.9)}{palm(122, 222, 0.75)}
  </>), front: () => (<>{ship(196, 244, 0.95)}{sailboat(116, 238, 0.6)}</>) },

  kyiv: { g: "river", walk: "cobble", art: [120, 183], right: 4, draw: () => (<>
    {sun(132, 150, 22)}{clouds([[96, 112], [186, 134]])}{birds([[120, 126], [168, 104]], "#5a3a4a")}
    {mountain("M0 218V184Q50 156 110 180T220 184T360 168V218Z", "#4f8a5a")}{skyline("#8a6a9a", [30, 22, 38, 20, 16, 24, 18, 20], 0.25)}
    {/* Лавра: колокольня и золотые купола */}
    <rect x="34" y="150" width="20" height="58" fill="#fbf4e4" /><rect x="37" y="128" width="14" height="24" fill="#fbf4e4" /><path d="M39 134h4v10h-4zM46 134h4v10h-4zM37 160h5v14h-5zM47 160h5v14h-5z" fill="#6a7a9a" />{onion(44, 128, 10)}
    <rect x="58" y="176" width="70" height="36" fill="#fbf4e4" />{[70, 93, 116].map((x, i) => <g key={x}><rect x={x - 8} y={i === 1 ? 160 : 168} width="16" height="18" fill="#fbf4e4" />{onion(x, i === 1 ? 160 : 168, i === 1 ? 11 : 8)}</g>)}{times(7, (i) => <path key={i} d={`M${63 + i * 9.5} 202v-12a2.500 2.500 0 015 0v12z`} fill="#7a8ab0" />)}
    {tree(20, 218, 1.1, "#2f7a45", "#fff")}{tree(142, 220, 0.95, "#3f8a4f", "#ffc0d0")}{tree(168, 218, 0.7, "#2f7a45", "#fff")}{tree(206, 219, 0.85, "#3f8a4f")}
  </>), front: () => (<>
    {/* мост через Днепр */}
    <path d="M150 240H360" stroke="#e8eef6" strokeWidth="5" /><path d="M262 240V196" stroke="#f2c14e" strokeWidth="4" />{[176, 206, 236, 292, 322, 352].map((x) => <path key={x} d={`M262 198L${x} 240`} stroke="#f4f7ff" strokeWidth="1" />)}{[190, 250, 310].map((x) => <path key={x} d={`M${x} 240v14`} stroke="#c9ced8" strokeWidth="5" />)}
    {ship(210, 260, 0.6, "#fff", "#2a6fd6")}{sailboat(124, 250, 0.55)}
  </>) },

  minsk: { g: "river", walk: "stone", art: [134, 138], draw: () => (<>
    {sun(170, 128, 16)}{clouds([[60, 110], [200, 96], [268, 122]])}{birds([[140, 120], [164, 134]], "#3a4a6a")}{skyline("#6a86b0", [24, 40, 30, 46, 22, 34, 26, 30], 0.35)}
    {/* Ворота Минска */}
    {[24, 82].map((x) => <g key={x}>{tower(x, 218, 26, 66, "#e8d4b0", "#6a5a4a")}<rect x={x + 5} y="138" width="16" height="16" fill="#e8d4b0" /><path d={`M${x + 4} 138l9-14 9 14z`} fill="#b8864a" /></g>)}<circle cx="37" cy="163" r="6" fill="#fff" stroke="#6a5a4a" />
    {/* Троицкое предместье */}
    {house(126, 218, 22, 30, "#ffd27a", "#c0503a")}{house(150, 218, 24, 38, "#ff9a8a", "#8a3a3a")}{house(176, 218, 20, 28, "#a8d8a0", "#c0503a")}{house(198, 218, 22, 34, "#a8c8f0", "#7a4a3a")}
    {tree(14, 220, 0.9)}{tree(68, 220, 0.75, "#4f9a55")}{pine(228, 218, 1.1)}
  </>), front: () => (<>{gondola(200, 248, 0.8)}{sailboat(280, 240, 0.55)}<path d="M104 244q20-16 40 0" fill="none" stroke="#c8b8a0" strokeWidth="6" /></>) },

  moscow: { g: "square", walk: "cobble", art: [104, 147], draw: ({ back }) => (<>
    {sun(182, 118, 14, "#ffe2b0")}{clouds([[140, 104], [60, 128]])}{birds([[120, 122], [176, 140], [218, 106]], "#5a2430")}
    {/* ГУМ */}
    <rect x="4" y="178" width="84" height="40" fill="#e8d8c0" />{times(4, (i) => <path key={i} d={`M${6 + i * 21} 178q10-14 20 0z`} fill="#8fb3d4" />)}{windows(4, 178, 84, 40, "#c4871a")}
    <g transform="translate(88 104)">{back}</g>
    <path d="M190 190H260V218H190Z" fill="#b5402f" />{times(6, (i) => <path key={i} d={`M${192 + i * 12} 190v-9l3 3 3-3v9z`} fill="#b5402f" />)}
    {pine(206, 222, 1.2)}{pine(228, 220, 0.9)}{lamp(76, 226)}
  </>), front: () => (<>{lamp(214, 262)}{lamp(340, 262)}{car(226, 262, "#2a2f3a", 0.9)}{pine(300, 268, 1.1)}</>) },

  helsinki: { g: "sea", walk: "wood", art: [134, 130], draw: () => (<>
    {sun(52, 140, 16)}{clouds([[110, 100], [180, 128], [262, 90]])}{birds([[150, 108], [122, 142], [206, 150]], "#3a5a7a")}{skyline("#7a9ac0", [22, 28, 20, 32, 24, 18, 22, 26], 0.35)}
    {/* Успенский собор */}
    <rect x="24" y="170" width="58" height="48" fill="#b5503f" />{windows(24, 176, 58, 40, "#ffe9a0")}<rect x="43" y="150" width="20" height="22" fill="#b5503f" />{onion(53, 150, 11)}{onion(30, 170, 6)}{onion(76, 170, 6)}
    {/* рыночная площадь: палатки */}
    {[100, 134, 168, 200].map((x, i) => <g key={x}><path d={`M${x} 203l14-14 14 14z`} fill={i % 2 ? "#fff" : "#ff8a2a"} /><rect x={x + 3} y="203" width="22" height="15" fill="#f3e4d2" /><circle cx={x + 9} cy="210" r="3" fill="#e8243c" /><circle cx={x + 19} cy="211" r="3" fill="#5fbf4a" /></g>)}
    {pine(12, 220)}{pine(92, 220, 0.8)}
  </>), front: () => (<>{ship(214, 250, 1.05, "#fff", "#2a6fd6")}{sailboat(128, 236, 0.5)}</>) },

  stockholm: { g: "sea", walk: "cobble", art: [112, 136], draw: () => (<>
    {sun(176, 140, 22)}{clouds([[100, 108], [196, 94]])}{birds([[130, 124], [170, 108]], "#5a3a2a")}{skyline("#9a6a5a", [20, 30, 24, 28, 18, 22, 20, 24], 0.3)}
    {/* Гамла Стан */}
    {house(14, 218, 22, 48, "#e0a040", "#6a3a2a")}{house(37, 218, 20, 60, "#b8493a", "#4a2a2a")}{house(58, 218, 24, 42, "#f0c860", "#7a4a2a")}{house(83, 218, 20, 54, "#6a9a6a", "#3a4a3a")}{house(104, 218, 22, 38, "#d8704a", "#5a2a2a")}
    {/* шпиль церкви */}
    <rect x="150" y="164" width="18" height="54" fill="#c8624a" /><path d="M148 164L159 112l11 52z" fill="#3a6a6a" /><path d="M159 112v-8M155 108h8" stroke="#ffd23f" strokeWidth="1.8" /><circle cx="159" cy="178" r="5" fill="#fff" />
    {house(172, 218, 26, 30, "#f0d890", "#8a4a2a")}{tree(134, 220, 0.7)}{tree(212, 220, 0.8, "#c8842a")}
  </>), front: () => (<>{sailboat(218, 248, 1, "#ff8a5a")}{sailboat(298, 240, 0.65)}{gondola(112, 240, 0.6)}</>) },

  berlin: { g: "street", walk: "stone", art: [150, 128], draw: () => (<>
    {clouds([[40, 112], [150, 94], [270, 116]])}{birds([[190, 130], [220, 114]], "#2a3448")}{skyline("#5a6a84", [34, 26, 44, 30, 36, 24, 32, 28], 0.4)}
    {/* телебашня */}
    <path d="M60 218L63 116h4l3 102z" fill="#c9d2e0" /><circle cx="65" cy="122" r="15" fill="#dfe6f0" stroke="#8a97ac" /><path d="M50 122h30M53 115h24M53 129h24" stroke="#8a97ac" /><path d="M65 107V78" stroke="#e0533a" strokeWidth="2.5" />
    {house(8, 218, 30, 48, "#d8b898", "#7a4a3a", "flat")}{house(84, 218, 28, 36, "#c8d0a8", "#5a6a3a")}
    {/* кусок стены с граффити */}
    <path d="M116 218v-30q6-7 13 0v30zM130 218v-34q6-7 13 0v34zM144 218v-28q6-7 13 0v28zM158 218v-32q6-7 13 0v32z" fill="#dfe3ea" stroke="#9aa2b4" /><path d="M119 206q12-22 22-6t28-12M124 212q16-6 38 2" fill="none" stroke="#ff4d8a" strokeWidth="4" /><circle cx="150" cy="200" r="5" fill="#2ac0e0" /><path d="M162 196l5 5-5 5-5-5z" fill="#ffd23f" />
    {tree(190, 220, 0.9, "#6a8a4a")}{lamp(100, 224)}
  </>), front: () => (<>{bus(236, 264, "#ffd23f", 1.05)}{car(128, 248, "#3f7fd6", 0.75)}</>) },

  paris: { g: "river", walk: "stone", art: [112, 150], draw: ({ back }) => (<>
    {sun(160, 150, 20, "#ffe0d0")}{clouds([[120, 104], [196, 128]])}{birds([[110, 132], [150, 112], [192, 98]], "#4a2a5a")}{skyline("#8a5a8a", [22, 28, 24, 20, 26, 22, 18, 20], 0.35)}
    {/* Нотр-Дам */}
    <rect x="14" y="158" width="18" height="60" fill="#e8dcc8" /><rect x="48" y="158" width="18" height="60" fill="#e8dcc8" /><rect x="32" y="176" width="16" height="42" fill="#f2e8d6" /><circle cx="40" cy="186" r="7" fill="#7a5aa8" stroke="#fff" /><path d="M19 166v16M27 166v16M53 166v16M61 166v16" stroke="#6a5a7a" strokeWidth="3" /><path d="M36 218v-14a4 4 0 018 0v14z" fill="#6a4a3a" /><path d="M40 176l-3-40 3-8 3 8z" fill="#8a8aa0" />
    <g transform="translate(74 132)">{back}</g>
    {house(166, 218, 28, 34, "#f3dcc0", "#5a6a86", "dome")}{house(196, 218, 30, 28, "#f8e6cc", "#5a6a86", "flat")}
    {tree(70, 220, 0.7, "#e889b0")}{tree(160, 220, 0.75, "#e889b0", "#fff")}{lamp(112, 222)}{lamp(214, 224)}
  </>), front: () => (<>
    <path d="M196 262V236H360V262H340Q340 244 320 244T300 262H268Q268 244 248 244T228 262Z" fill="#d8c8b0" stroke="#a8947a" /><path d="M196 236H360" stroke="#fff3da" strokeWidth="4" />
    {ship(110, 252, 0.6, "#fff", "#e0533a")}
  </>) },

  london: { g: "river", walk: "stone", art: [106, 150], draw: () => (<>
    {clouds([[20, 110], [90, 92], [170, 118], [250, 96]])}{birds([[140, 142], [200, 150]], "#3a4150")}{skyline("#5a6478", [24, 36, 28, 22, 30, 26, 34, 20], 0.4)}
    {/* колесо обозрения */}
    <circle cx="64" cy="158" r="40" fill="none" stroke="#f4f7ff" strokeWidth="3" />{times(12, (i) => { const a = (i * Math.PI) / 6; return <g key={i}><path d={`M64 158l${40 * Math.cos(a)} ${40 * Math.sin(a)}`} stroke="#f4f7ff" strokeWidth=".8" /><circle cx={64 + 40 * Math.cos(a)} cy={158 + 40 * Math.sin(a)} r="4" fill={i % 2 ? "#e0533a" : "#dff1ff"} /></g>; })}<path d="M64 158L46 218M64 158L82 218" stroke="#f4f7ff" strokeWidth="3" />
    {/* Тауэрский мост */}
    {[128, 190].map((x) => <g key={x}><rect x={x} y="158" width="20" height="62" fill="#c8b89a" /><path d={`M${x - 1} 158l11-20 11 20z`} fill="#4a6a8a" /><path d={`M${x + 6} 170v12M${x + 14} 170v12`} stroke="#4a3a3a" strokeWidth="3" /></g>)}
    <path d="M148 168H190M148 174H190" stroke="#4a8ad6" strokeWidth="3" /><path d="M104 214Q120 186 128 180M210 180Q220 190 234 214" fill="none" stroke="#4a8ad6" strokeWidth="3" /><path d="M100 214H240" stroke="#e8e0d0" strokeWidth="6" />
    {lamp(20, 224)}
  </>), front: () => (<>{bus(240, 254, "#d8232f", 1)}{ship(112, 246, 0.65)}</>) },

  rome: { g: "street", walk: "cobble", art: [152, 120], draw: () => (<>
    {sun(178, 122, 24, "#fff0b0")}{clouds([[100, 100], [240, 112]])}{birds([[130, 130], [200, 96]], "#6a3a1a")}{mountain("M0 218V190Q60 168 140 192T280 182T360 188V218Z", "#c07a4a", 0.6)}
    {/* собор Святого Петра */}
    <rect x="20" y="178" width="74" height="40" fill="#f0dcb8" /><rect x="38" y="160" width="38" height="20" fill="#f0dcb8" /><path d="M38 161q0-34 19-34t19 34z" fill="#8fb0b8" /><path d="M48 158q0-22 9-30M66 158q0-22-9-30" stroke="#5a8088" fill="none" /><path d="M57 127v-12M53 119h8" stroke="#c4871a" strokeWidth="2" />{times(7, (i) => column(23 + i * 10.5, 218, 26))}
    {/* руины форума */}
    {column(112, 218, 50)}{column(128, 218, 50)}{column(144, 218, 50)}<rect x="108" y="159" width="46" height="6" fill="#f1e8d6" />{column(166, 218, 24)}{column(188, 218, 36)}
    {cypress(10, 220)}{cypress(102, 220, 0.8)}{cypress(208, 220, 1.1)}
  </>), front: () => (<>
    {/* фонтан */}
    <g transform="translate(290 258)"><ellipse rx="42" ry="9" fill="#e8dcc4" /><ellipse rx="34" ry="6" fill="#6fc0e8" /><rect x="-5" y="-22" width="10" height="22" fill="#e8dcc4" /><ellipse cy="-22" rx="16" ry="4" fill="#e8dcc4" /><path d="M0-22q-2-18-14-6M0-22q2-18 14-6M0-22v-18" fill="none" stroke="#bfe8ff" strokeWidth="2" /></g>
    {car(176, 254, "#d8433a", 0.8)}
  </>) },

  athens: { g: "park", walk: "path", art: [152, 118], draw: () => (<>
    {sun(52, 130, 20, "#fff6b8")}{clouds([[130, 108], [230, 90]])}{birds([[150, 134], [196, 118]], "#3a6a9a")}{mountain("M0 218L60 162 110 196 160 170 240 206 300 176 360 196V218Z", "#a8a890", 0.6)}
    {/* белые дома с синими крышами */}
    {house(16, 218, 26, 28, "#fff", "#2a7fd6", "dome")}{house(44, 218, 22, 40, "#fff", "#2a7fd6", "flat")}{house(68, 218, 28, 24, "#fff", "#2a7fd6", "flat")}{house(98, 218, 22, 32, "#fff", "#2a7fd6", "dome")}
    {/* храм на холме */}
    <path d="M118 218Q150 172 204 218Z" fill="#c8b890" /><rect x="128" y="190" width="58" height="5" fill="#f1e8d6" />{times(5, (i) => column(131 + i * 12, 190, 26))}<rect x="126" y="156" width="62" height="5" fill="#f1e8d6" /><path d="M126 156l31-14 31 14z" fill="#f1e8d6" stroke="#c9bb9a" />
    {cypress(122, 222, 0.8)}{tree(18, 226, 0.8, "#8aa86a")}{tree(206, 222, 0.9, "#8aa86a")}
  </>), front: () => (<>{tree(232, 260, 1.1, "#8aa86a", "#3a4a2a")}{tree(330, 268, 0.9, "#8aa86a", "#3a4a2a")}{column(270, 270, 30)}<rect x="284" y="262" width="26" height="8" rx="4" fill="#f1e8d6" stroke="#c9bb9a" />{cypress(160, 258, 0.7)}</>) },

  istanbul: { g: "sea", walk: "cobble", art: [144, 124], draw: () => (<>
    {sun(180, 160, 26, "#ffe090")}{clouds([[96, 108], [210, 100]])}{birds([[130, 128], [160, 110], [218, 140]], "#3a2f5a")}{skyline("#6a3f6a", [22, 30, 26, 34, 20, 26, 22, 28], 0.45)}
    {/* Галатская башня */}
    <rect x="36" y="146" width="28" height="72" fill="#d8b890" /><rect x="33" y="140" width="34" height="8" fill="#b89870" />{windows(36, 150, 28, 40, "#6a4a3a")}<path d="M34 140l16-30 16 30z" fill="#7a5a6a" /><path d="M50 110v-8" stroke="#ffd23f" strokeWidth="2" />
    {house(6, 218, 28, 34, "#e8a878", "#a8453a")}{house(68, 218, 24, 26, "#f0d8a8", "#a8453a")}{house(94, 218, 26, 36, "#d88a7a", "#8a3a3a")}
    {/* мост через Босфор */}
    <path d="M122 206H228" stroke="#fff" strokeWidth="3" /><path d="M140 206v-42M200 206v-42" stroke="#fff" strokeWidth="3.500" /><path d="M122 206Q132 190 140 165Q170 212 200 165Q210 190 228 206" fill="none" stroke="#fff" strokeWidth="1.500" />{[152, 162, 172, 182, 190].map((x) => <path key={x} d={`M${x} 206v-16`} stroke="#fff" strokeWidth=".8" />)}
  </>), front: () => (<>{ship(232, 248, 0.95, "#fff", "#ff8a2a")}{sailboat(122, 240, 0.55, "#ffd23f")}</>) },

  dubai: { g: "sand", walk: "sand", art: [108, 150], draw: () => (<>
    {sun(52, 128, 24, "#fff6c0")}{clouds([[150, 100]])}{birds([[120, 132], [168, 118]], "#5a4a2a")}
    {tower(8, 218, 18, 58, "#7aa8c8", "#fff")}{tower(30, 218, 22, 86, "#5f8fb8", "#ffe9a0")}{tower(56, 218, 16, 48, "#a8c0d8", "#fff")}{tower(76, 218, 20, 70, "#6a9ac0", "#ffe9a0")}<path d="M76 148q10-18 20 0z" fill="#6a9ac0" />
    {/* отель-парус */}
    <path d="M118 218V134Q172 152 170 218Z" fill="#f8fbff" stroke="#8fb3d4" strokeWidth="1.5" /><path d="M118 134V120" stroke="#8fb3d4" strokeWidth="2.5" />{times(6, (i) => <path key={i} d={`M118 ${150 + i * 11}h${30 + i * 3}`} stroke="#8fb3d4" strokeWidth="1.4" />)}
    {tower(184, 218, 18, 44, "#8ab0cc", "#fff")}{tower(206, 218, 20, 62, "#5a86ac", "#ffe9a0")}
    {palm(106, 222, 0.9)}{palm(178, 222, 0.7)}
  </>), front: () => (<>{camel(214, 260, 0.9)}{camel(280, 252, 0.7)}{palm(340, 272, 1)}</>) },

  delhi: { g: "park", walk: "path", art: [146, 116], draw: () => (<>
    {sun(178, 136, 24, "#fff0a8")}{clouds([[90, 104], [240, 92]])}{birds([[140, 112], [190, 96], [120, 140]], "#7a3a2a")}{skyline("#b8704a", [18, 24, 20, 26, 16, 22, 18, 20], 0.35)}
    {/* Ворота Индии */}
    <path d="M26 218V140H88V218H70V180Q57 160 44 180V218Z" fill="#d8a870" stroke="#9a6a3a" /><rect x="22" y="132" width="70" height="9" fill="#e8bc84" /><rect x="32" y="122" width="50" height="10" fill="#d8a870" /><path d="M32 158h8M74 158h8M30 146h56" stroke="#9a6a3a" strokeWidth="2" />
    {/* храм Лотоса */}
    <g transform="translate(150 218)"><path d="M0 0Q-8-40 0-54 8-40 0 0Z" fill="#fff" stroke="#c9b8c8" /><path d="M-2 0Q-28-18-24-46-6-30-2 0ZM2 0Q28-18 24-46 6-30 2 0Z" fill="#f8f0f4" stroke="#c9b8c8" /><path d="M-4 0Q-40-4-44-28-18-22-4 0ZM4 0Q40-4 44-28 18-22 4 0Z" fill="#fff" stroke="#c9b8c8" /></g>
    {palm(12, 222)}{tree(104, 220, 0.8)}{palm(206, 220, 0.9)}
    <path d="M0 112q30 22 60 0t60 0" fill="none" stroke="#ff9a1a" strokeWidth="5" strokeDasharray="1 7" strokeLinecap="round" />
  </>), front: () => (<>{elephant(222, 264, 1.05)}{tree(330, 262, 1, "#3f8a4f", "#ff9a1a")}{tuktuk(130, 250, 0.7)}</>) },

  bangkok: { g: "river", walk: "wood", art: [136, 122], draw: () => (<>
    {sun(52, 132, 22, "#fff0a8")}{clouds([[110, 102], [200, 90]])}{birds([[140, 126], [186, 138]], "#2a6a4a")}{skyline("#3f8a7a", [20, 34, 28, 40, 22, 30, 18, 26], 0.35)}
    {/* ступы храма */}
    {[[40, 100, 30], [82, 66, 20], [116, 80, 22], [12, 62, 16]].map(([x, h, w]) => <g key={x}><path d={`M${x - w / 2} 218L${x - w / 4} ${218 - h * 0.55}L${x} ${218 - h}L${x + w / 4} ${218 - h * 0.55}L${x + w / 2} 218Z`} fill="#ffcf3a" stroke="#b8801a" /><path d={`M${x - w * 0.4} 200h${w * 0.8}M${x - w * 0.3} 184h${w * 0.6}M${x} ${218 - h}v-10`} stroke="#b8801a" strokeWidth="2" /></g>)}
    {/* крыша храма */}
    <rect x="144" y="188" width="56" height="30" fill="#fff4dc" /><path d="M138 188L172 158 206 188Z" fill="#d1433a" /><path d="M146 172L172 144 198 172Z" fill="#d1433a" stroke="#ffcf3a" strokeWidth="2.5" /><path d="M138 188l-7-9M206 188l7-9M172 144v-12" stroke="#ffcf3a" strokeWidth="3" strokeLinecap="round" />{[152, 168, 184].map((x) => <rect key={x} x={x} y="196" width="8" height="22" fill="#b8801a" />)}
    {palm(140, 222, 0.75)}{palm(212, 220, 1)}
  </>), front: () => (<>{gondola(214, 244, 1.05)}{gondola(118, 238, 0.7, "#6a4a2a")}{gondola(270, 268, 0.75, "#a8502a")}</>) },

  singapore: { g: "sea", walk: "wood", art: [146, 124], draw: () => (<>
    {sun(178, 124, 18)}{clouds([[100, 100], [230, 96]])}{birds([[130, 138], [196, 110]], "#1f6a5a")}{skyline("#3f8a9a", [30, 52, 38, 44, 24, 34, 26, 30], 0.35)}
    {/* Марина Бэй Сэндс */}
    {[30, 58, 86].map((x) => <g key={x}>{tower(x, 218, 18, 74, "#b8d0e0", "#fff")}</g>)}<path d="M18 146Q70 128 122 142L116 150H26Z" fill="#f4f7ff" stroke="#6a8aa8" />{tree(44, 142, 0.25)}{tree(72, 139, 0.25)}{tree(98, 141, 0.25)}
    {/* супердеревья */}
    {[[140, 62], [168, 82], [198, 52]].map(([x, h]) => <g key={x}><path d={`M${x - 4} 218Q${x} ${218 - h * 0.5} ${x - 2} ${218 - h}H${x + 2}Q${x} ${218 - h * 0.5} ${x + 4} 218Z`} fill="#8a4a7a" /><path d={`M${x - 18} ${212 - h}Q${x} ${222 - h} ${x + 18} ${212 - h}Q${x} ${206 - h} ${x - 18} ${212 - h}Z`} fill="#d878b0" /><path d={`M${x} ${218 - h}l-14-7M${x} ${218 - h}l14-7M${x} ${218 - h}l-6-9M${x} ${218 - h}l6-9`} stroke="#8a4a7a" strokeWidth="1.5" /></g>)}
    {palm(12, 222, 0.8)}{palm(122, 222, 0.7)}
  </>), front: () => (<>
    {/* мерлион */}
    <g transform="translate(316 262)"><ellipse rx="26" ry="6" fill="#dfe6ee" /><path d="M-10 0Q-14-20-2-30Q-12-50 8-50Q22-46 18-34L8-30Q14-14 8 0Z" fill="#fff" stroke="#8a97ac" /><circle cx="10" cy="-42" r="1.6" fill="#1f2430" /><path d="M18-36Q40-34 46-6" fill="none" stroke="#cfefff" strokeWidth="3" /></g>
    {sailboat(210, 250, 0.7, "#ff7a8a")}
  </>) },

  beijing: { g: "square", walk: "stone", art: [154, 118], draw: () => (<>
    {sun(52, 132, 22, "#fff0c0")}{clouds([[140, 104], [238, 116]])}{birds([[150, 132], [200, 108]], "#6a2a2a")}
    {mountain("M0 218V170L36 150 80 180 130 146 188 184 250 160 310 186 360 162V218Z", "#7a8a5a", 0.75)}
    {/* Великая стена */}
    <path d="M0 176L36 156 80 186 130 152 188 190 232 174" fill="none" stroke="#e0c8a0" strokeWidth="7" strokeDasharray="6 2" />{[[36, 156], [130, 152]].map(([x, y]) => <g key={x}><rect x={x - 8} y={y - 12} width="16" height="16" fill="#e0c8a0" /><path d={`M${x - 8} ${y - 12}v-4h4v4h4v-4h4v4h4`} fill="#e0c8a0" /></g>)}
    {/* пагода */}
    {[0, 1, 2, 3].map((i) => <g key={i}><rect x={62 + i * 4} y={196 - i * 20} width={36 - i * 8} height="20" fill="#c8433a" /><path d={`M${50 + i * 5} ${199 - i * 20}q30-14 ${60 - i * 10} 0l-8-9h-${44 - i * 10}z`} fill="#3a6a5a" stroke="#ffcf3a" /></g>)}<path d="M80 128v-14" stroke="#ffcf3a" strokeWidth="3" />
    {tree(24, 222, 1, "#ff9ec0", "#fff")}{tree(166, 220, 0.9, "#ff9ec0", "#fff")}{tree(206, 220, 0.7, "#3f8a4f")}{lanterns(106)}
  </>), front: () => (<>{tree(236, 266, 1.1, "#ffb0cc", "#fff")}{tuktuk(280, 262, 1)}{lamp(210, 262)}</>) },

  tokyo: { g: "street", walk: "stone", art: [108, 150], draw: () => (<>
    {sun(180, 130, 16, "#ff7a8a")}{clouds([[36, 104], [196, 92]])}{birds([[200, 140], [140, 106]], "#3a3a6a")}
    {/* Фудзи */}
    <path d="M10 218L100 122Q108 116 116 122L206 218Z" fill="#6a7ab8" /><path d="M100 122Q108 116 116 122L138 146 126 142 118 152 108 142 98 150 90 142 78 146Z" fill="#fff" />
    {skyline("#4a4a7a", [18, 26, 14, 10, 12, 22, 30, 24], 0.55)}
    {/* тории */}
    <path d="M26 218V170M70 218V170" stroke="#e0433a" strokeWidth="7" /><path d="M14 166Q48 176 82 166" fill="none" stroke="#e0433a" strokeWidth="8" /><path d="M22 184H74" stroke="#e0433a" strokeWidth="5" />
    {[0, 1, 2].map((i) => <g key={i}><rect x={156 + i * 3} y={198 - i * 18} width={28 - i * 6} height="20" fill="#f3e4d2" /><path d={`M${146 + i * 4} ${201 - i * 18}q24-12 ${48 - i * 8} 0l-7-9h-${34 - i * 8}z`} fill="#4a4a6a" /></g>)}
    {tree(108, 220, 1.1, "#ff9ec8", "#fff")}{tree(200, 220, 0.9, "#ffb8d8", "#fff")}
    {[[60, 130], [130, 190], [220, 150], [90, 96], [180, 180]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.6" fill="#ffc8de" />)}
  </>), front: () => (<>{train(218, 246)}{car(140, 262, "#fff", 0.7)}{tree(338, 276, 0.9, "#ff9ec8", "#fff")}</>) },

  sydney: { g: "sea", walk: "wood", art: [158, 108], draw: () => (<>
    {sun(52, 130, 20)}{clouds([[110, 100], [220, 116], [270, 90]])}{birds([[150, 132], [120, 150], [196, 104]], "#2a5a7a")}{skyline("#4a8aaa", [30, 48, 36, 54, 22, 16, 14, 12], 0.4)}
    {/* мост Харбор-Бридж */}
    <path d="M8 196H220" stroke="#4a5a6a" strokeWidth="5" /><path d="M20 196Q112 100 204 196" fill="none" stroke="#5a6a7a" strokeWidth="6" /><path d="M34 196Q112 122 190 196" fill="none" stroke="#5a6a7a" strokeWidth="3" />{times(11, (i) => { const t = (i + 1) / 12; const x = 20 + 184 * t; return <path key={i} d={`M${x} ${196 - 184 * t * (1 - t) * 1.04}V218`} stroke="#5a6a7a" strokeWidth="1.5" />; })}{[14, 200].map((x) => <rect key={x} x={x} y="176" width="16" height="42" fill="#d8c8a8" />)}
    {palm(48, 222, 0.8)}{tree(176, 220, 0.6)}
  </>), front: () => (<>{ship(214, 248, 0.9, "#1f6a4a", "#ffd23f")}{sailboat(122, 244, 0.65)}{sailboat(310, 266, 0.5, "#ff8a5a")}</>) },

  la: { g: "street", walk: "stone", art: [146, 120], draw: () => (<>
    {sun(176, 172, 40, "#ffe27a")}{clouds([[60, 106], [220, 96]])}{birds([[110, 130], [230, 140]], "#2a2a5a")}
    {mountain("M0 218V176Q40 140 100 158T200 150T290 190T360 184V218Z", "#5a3a6a")}
    <text x="62" y="170" fontSize="15" fontWeight="900" letterSpacing="2" fill="#fff" fontFamily="Arial, sans-serif">HOLLYWOOD</text>
    {skyline("#2a2a5a", [14, 20, 18, 26, 34, 40, 28, 22], 0.8)}
    {palm(28, 222, 1.6)}{palm(52, 222, 0.8)}{palm(184, 222, 1.4)}{palm(208, 222, 0.9)}
  </>), front: () => (<>{car(236, 258, "#ff4d6a", 1.15)}{car(140, 244, "#2ac0c0", 0.8)}{car(292, 278, "#ffd23f", 0.7)}</>) },

  nyc: { g: "sea", walk: "wood", art: [100, 150], right: 16, draw: () => (<>
    {sun(52, 150, 18, "#ffd8a0")}{clouds([[130, 98], [236, 112]])}{birds([[196, 128], [224, 150]], "#1f2a4a")}{skyline("#3a4a7a", [46, 60, 40, 72, 52, 34, 20, 24], 0.45)}
    {tower(10, 218, 22, 60, "#2a3a62")}{tower(36, 218, 20, 88, "#34487a")}<path d="M40 130h12v-10h-4v-16h-4v16h-4z" fill="#34487a" />{tower(60, 218, 24, 52, "#2a3a62")}{tower(88, 218, 18, 100, "#3f5a90")}<path d="M88 118l9-22 9 22z" fill="#c9d2e0" />{tower(110, 218, 22, 70, "#2a3a62")}
    {/* Бруклинский мост */}
    <path d="M128 204H236" stroke="#d8b890" strokeWidth="4" />{[150, 206].map((x) => <g key={x}><path d={`M${x - 9} 218V158H${x + 9}V218H${x + 4}V184a4 7 0 00-8 0V218Z`} fill="#c8a478" /></g>)}<path d="M128 204Q142 190 150 160Q178 210 206 160Q214 190 236 204" fill="none" stroke="#f0dcc0" strokeWidth="1.6" />
  </>), front: () => (<>{ship(132, 246, 0.8, "#ff8a1a", "#1f2a4a")}{sailboat(262, 250, 0.6)}<g transform="translate(0 2)">{car(292, 272, "#ffd23f", 0.9, true)}</g><path d="M286 274H360" stroke="#5a4a3a" strokeWidth="5" /></>) },

  rio: { g: "sea", walk: "sand", art: [152, 120], draw: () => (<>
    {sun(52, 124, 22, "#fff6b0")}{clouds([[120, 98], [230, 86]])}{birds([[150, 116], [186, 138]], "#2a6a4a")}
    {/* Сахарная голова и канатная дорога */}
    <path d="M14 218Q34 196 40 152Q58 112 84 140Q100 166 108 218Z" fill="#3f7a55" /><path d="M96 218Q120 170 140 184Q156 196 166 218Z" fill="#4f9a65" /><path d="M64 128L136 184" stroke="#4a4a5a" strokeWidth="1.5" /><rect x="94" y="154" width="15" height="12" rx="3" fill="#e0533a" /><path d="M101 154v-4" stroke="#4a4a5a" />{windows(94, 150, 15, 14, "#fff")}
    {mountain("M150 218Q190 180 220 196T290 176T360 190V218Z", "#2f6a48", 0.9)}
    {palm(16, 222)}{palm(150, 222, 0.8)}{palm(196, 220, 1.05)}
  </>), front: () => (<><path d="M0 266Q90 250 180 266T360 262V300H0Z" fill="#f4d897" />{umbrella(218, 270, "#e8243c")}{umbrella(272, 264, "#2a8fd6")}{umbrella(330, 272, "#ffb01a")}{sailboat(120, 236, 0.55)}{sailboat(278, 232, 0.45)}</>) },

  cape: { g: "sea", walk: "sand", art: [160, 106], draw: () => (<>
    {sun(52, 128, 20, "#fff0b0")}{clouds([[140, 110], [200, 96], [270, 118]])}{birds([[130, 136], [180, 130]], "#3a5a4a")}
    {mountain("M0 218L40 166Q46 158 60 158H176Q192 158 198 166L240 218Z", "#6a7a6a")}{mountain("M196 218Q250 150 272 172T360 204V218Z", "#5a6a5a", 0.8)}
    {/* цветные дома Бо-Каап */}
    {house(12, 218, 24, 28, "#ff6a9a", "#fff", "flat")}{house(38, 218, 24, 34, "#ffd23f", "#fff", "flat")}{house(64, 218, 24, 26, "#3fc0d0", "#fff", "flat")}{house(90, 218, 24, 32, "#8ad85a", "#fff", "flat")}{house(116, 218, 24, 27, "#b878e0", "#fff", "flat")}
    {/* маяк */}
    <path d="M168 218l4-46h10l4 46z" fill="#fff" stroke="#9aa8bd" /><path d="M171 186h12M169 202h16" stroke="#e0433a" strokeWidth="6" /><rect x="170" y="163" width="14" height="9" fill="#ffe9a0" /><path d="M168 163l9-9 9 9z" fill="#e0433a" />
    {tree(150, 220, 0.7)}
  </>), front: () => (<><path d="M196 272Q206 250 234 254T292 258Q330 248 360 262V290H196Z" fill="#9a9488" />{penguin(230, 258)}{penguin(252, 264, 0.75)}{penguin(318, 256, 1.1)}{penguin(340, 262, 0.7)}{sailboat(120, 244, 0.65)}</>) },

  cairo: { g: "sand", walk: "sand", art: [158, 108], draw: () => (<>
    {sun(176, 128, 26, "#fff6c0")}{clouds([[80, 100]])}{birds([[130, 130], [220, 100]], "#7a5220")}
    {mountain("M-4 218L46 142 96 218Z", "#d8a858", 0.9)}<path d="M46 142L96 218H62Z" fill="#b8863a" opacity=".7" />
    {/* минарет и мечеть */}
    <rect x="192" y="146" width="9" height="72" fill="#e8d0a0" /><rect x="189" y="164" width="15" height="4" fill="#b89058" /><path d="M191 146q5.500-14 11 0z" fill="#b89058" /><path d="M196.500 134v-8" stroke="#b89058" strokeWidth="2" /><rect x="202" y="192" width="30" height="26" fill="#e8d0a0" /><path d="M202 193q15-30 30 0z" fill="#c8a468" />
    {palm(14, 222, 0.9)}{palm(100, 222, 0.75)}
  </>), front: () => (<>
    {/* Нил с фелукой */}
    <path d="M100 244Q180 232 260 244T360 240V260Q300 270 220 260T100 260Z" fill="#3f9ac8" />{sailboat(128, 244, 0.7, "#fff6dc")}{camel(240, 274, 0.85)}{palm(338, 272, 0.9)}
  </>) },

  finish: { g: "park", walk: "path", art: [112, 130], draw: () => (<>
    {/* праздник: салют, флаги, шары и мир вокруг */}
    {[[150, 120, "#ffd23f"], [206, 150, "#ff4d6a"], [96, 142, "#4ac0ff"]].map(([x, y, c]) => <g key={x} stroke={c} strokeWidth="2.4" strokeLinecap="round">{times(10, (i) => { const a = (i * Math.PI) / 5; return <path key={i} d={`M${x + 8 * Math.cos(a)} ${y + 8 * Math.sin(a)}L${x + 22 * Math.cos(a)} ${y + 22 * Math.sin(a)}`} />; })}</g>)}
    {skyline("#c06a8a", [24, 32, 26, 38, 22, 28, 20, 26], 0.35)}
    <path d="M22 218L36 152 50 218M27 194h18M31 174h10" fill="none" stroke="#7a4a6a" strokeWidth="3" />{onion(76, 188, 13)}<rect x="64" y="188" width="24" height="30" fill="#c84a36" /><path d="M96 218L122 174 148 218Z" fill="#e0b060" />{tower(154, 218, 16, 60, "#6a8ab8")}{column(182, 218, 36)}{column(196, 218, 36)}<path d="M176 182l17-12 17 12z" fill="#f1e8d6" />
    {flagsLine(104)}
    {[[62, 128, "#e8243c"], [78, 142, "#2a8fd6"], [220, 120, "#3fae5f"]].map(([x, y, c]) => <g key={x}><path d={`M${x} ${y + 12}q-6 14 2 26`} fill="none" stroke="#fff" /><ellipse cx={x} cy={y} rx="9" ry="12" fill={c} /></g>)}
  </>), front: () => (<>
    <g transform="translate(262 268)"><rect x="-44" y="-16" width="28" height="16" fill="#cfd6e0" /><rect x="-16" y="-28" width="30" height="28" fill="#ffd23f" /><rect x="14" y="-11" width="28" height="11" fill="#d8904a" /><path d="M-7-29v-8h-4q0-13 10-13t10 13h-4v8z" fill="#ffcf3a" stroke="#a8761a" /></g>
    {[[170, 240], [206, 256], [318, 236], [344, 264], [140, 262], [230, 232]].map(([x, y], i) => <rect key={x} x={x} y={y} width="6" height="4" fill={["#ffd23f", "#ff4d6a", "#4ac0ff"][i % 3]} transform={`rotate(${i * 40} ${x} ${y})`} />)}
  </>) },
};

// достопримечательности и транспорт города без неба и земли — для открыток
export function sceneParts(id, back) {
  const city = CITIES[id];
  if (!city) return null;
  night = true;
  const parts = { behind: city.draw({ back }), front: city.front() };
  night = false;
  return parts;
}

export default function CityScene({ id, lift = 0, art, artId, back }) {
  const city = CITIES[id];
  if (!city) return null;
  const H = 310 + lift;
  const [w, h] = city.art;
  return (
    <svg viewBox={`0 0 360 ${H}`} preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0, display: "block" }}>
      {city.draw({ back })}
      <Ground id={id} type={city.g} walk={city.walk} H={H} />
      {/* главная достопримечательность стоит на своём берегу поверх земли */}
      {main(art, artId, w, h, city.right)}
      <g transform={`translate(0 ${lift * 0.4})`}>{city.front()}</g>
    </svg>
  );
}

// размеры главной достопримечательности — нужны открыткам для пазлов
export const artSize = (id) => (CITIES[id] ? CITIES[id].art : [104, 153]);
