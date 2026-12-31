// Живые картинки: цыплёнок в разной обуви для карт за шаги и для «воспоминаний» о городах.
import { useId } from "react";

const Spin = ({ from, to, dur }) => <animateTransform attributeName="transform" type="rotate" from={from} to={to} dur={dur} repeatCount="indefinite" />;
const Move = ({ values, dur, begin = "0s" }) => <animateTransform attributeName="transform" type="translate" values={values} dur={dur} begin={begin} repeatCount="indefinite" />;

// ---------- обувь (начало координат — низ ноги) ----------
const INK = "#33261a";
const SHOES = {
  sandal: () => (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-12 3q0-4 6-4h14q8 0 8 4v3h-28z" fill="#c98a4a" />
      <path d="M-6-1q6-9 12 0M4-1l8-4" fill="none" stroke="#2f9e73" strokeWidth="3.5" />
    </g>
  ),
  sneaker: () => (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-11-9h11q4 7 14 8 5 1 5 6h-30z" fill="#2f7fe0" />
      <path d="M-11 5h30v4h-30z" fill="#fff" />
      <path d="M-2-6l5 4M2-8l5 4" stroke="#fff" />
    </g>
  ),
  boot: () => (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-11-16h13v11q14 1 16 8v3h-29z" fill="#8a5a2e" />
      <path d="M-12-18h15v5h-15z" fill="#e0b070" />
      <path d="M-11 6h29v4h-5l-2-2-2 2h-4l-2-2-2 2h-4l-2-2-2 2h-2z" fill="#3b2a1c" />
      <path d="M-4-10l8 4M-4-5l8 3" stroke="#ffd36b" />
    </g>
  ),
  flipflop: () => (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <rect x="-13" y="2" width="31" height="7" rx="3.5" fill="#ff5a7a" />
      <path d="M-7 2L4-5 12 2M4-5v3" fill="none" stroke="#1fb6c9" strokeWidth="3.2" />
    </g>
  ),
  spikes: () => (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-11-7h10q6 7 16 6 8 0 7 8h-33z" fill="#ff3d7f" />
      <path d="M-11 5h33v4h-33z" fill="#ffe23f" />
      <path d="M-7 9l2 4 2-4M3 9l2 4 2-4M13 9l2 4 2-4" fill="#ddd" />
      <path d="M-9-2l18 4" stroke="#fff" strokeWidth="2.5" />
    </g>
  ),
  skate: () => (
    <g stroke={INK} strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-11-13h12v9q14 1 16 8v1h-28z" fill="#22e0d0" />
      <path d="M-11 5h28v3h-28z" fill="#7a2fd0" />
      {[-7, 1, 9].map((x) => <circle key={x} cx={x} cy="11" r="3.6" fill="#ffef5a" />)}
    </g>
  ),
  winged: () => (
    <g stroke="#8a5a08" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M-11-12h12q3 9 14 10 6 1 5 9h-31z" fill="#ffcf3a" />
      <path d="M-11 5h31v4h-31z" fill="#fff3c0" />
      <path d="M-9-8q-16-2-20-14 9 2 13 1-5-4-6-9 13 3 16 13z" fill="#fff" />
    </g>
  ),
};

// ---------- цыплёнок: ноги стоят в точке (0,0) ----------
export function Chick({ shoe = "sneaker", pose = "idle", hat = null, scale = 1 }) {
  const id = `chick-${useId().replace(/:/g, "")}`;
  const Shoe = SHOES[shoe];
  const run = pose === "run";
  const fly = pose === "fly";
  const up = pose === "cheer" || fly;
  return (
    <g transform={`scale(${scale})`}>
      <defs>
        <radialGradient id={id} cx=".38" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff6b0" />
          <stop offset=".6" stopColor="#ffd23f" />
          <stop offset="1" stopColor="#f0a114" />
        </radialGradient>
      </defs>
      {!fly && <ellipse cx="2" cy="7" rx="34" ry="6" fill="#000" opacity=".18" />}
      <g>
        <Move values={fly ? "0 0; 0 -8; 0 0" : run ? "0 0; 0 -6; 0 0" : "0 0; 0 -2.5; 0 0"} dur={run ? ".45s" : "1.6s"} />
        {/* ноги и обувь */}
        <g transform={run ? "translate(-18 -6) rotate(28)" : "translate(-13 -5)"}>
          <path d="M0-16V0" stroke="#f08a1c" strokeWidth="5" strokeLinecap="round" />
          <Shoe />
        </g>
        <g transform={run ? "translate(17 -12) rotate(-22)" : "translate(13 -5)"}>
          <path d="M0-16V0" stroke="#f08a1c" strokeWidth="5" strokeLinecap="round" />
          <Shoe />
        </g>
        <g transform={run ? "rotate(9 0 -40)" : undefined}>
          {/* крылья */}
          <g transform="translate(-28 -46)">
            <path d={up ? "M4 4C-16 4-30-12-32-30c10 8 18 6 24 4-2 6 8 16 14 16z" : "M2-4C-16 2-18 18-10 28c3-8 8-9 14-8z"} fill="#f5b120" stroke="#b97408" strokeWidth="1.5">
              <animateTransform attributeName="transform" type="rotate" values={up || run ? "-8 4 2; 14 4 2; -8 4 2" : "0 4 2; 5 4 2; 0 4 2"} dur={fly ? ".6s" : run ? ".45s" : "1.8s"} repeatCount="indefinite" />
            </path>
          </g>
          <ellipse cx="0" cy="-44" rx="34" ry="32" fill={`url(#${id})`} stroke="#c9860c" strokeWidth="1.6" />
          <ellipse cx="4" cy="-32" rx="20" ry="16" fill="#fff3b8" opacity=".7" />
          <path d="M-4-75q-8-12 2-16 0 8 4 10 1-10 11-10-5 6-3 15z" fill="#ffd23f" stroke="#c9860c" strokeWidth="1.4" />
          {/* глаза, клюв, щёки */}
          {[-7, 17].map((x) => (
            <g key={x}>
              <ellipse cx={x} cy="-53" rx="6.5" ry="8" fill="#2a1c12">
                <animate attributeName="ry" values="8;8;1;8" keyTimes="0;.92;.95;1" dur="3.6s" repeatCount="indefinite" />
              </ellipse>
              <circle cx={x + 2.2} cy="-56" r="2.6" fill="#fff" />
            </g>
          ))}
          <path d="M1-43q10-5 17 1-5 3-8 3t-9-4z" fill="#ff9a1f" stroke="#b35e06" strokeWidth="1.2" />
          <path d="M5-39q5 8 9 0z" fill="#d9481c" />
          <ellipse cx="-15" cy="-41" rx="6" ry="4" fill="#ff7a8a" opacity=".65" />
          <ellipse cx="27" cy="-42" rx="5" ry="4" fill="#ff7a8a" opacity=".65" />
          {/* правое крыло */}
          <path d={up ? "M26-44c16 0 28-14 30-30-8 7-16 6-22 5 2 6-8 13-14 13z" : "M28-46c14 6 16 18 8 28-2-8-8-10-13-9z"} fill="#f5b120" stroke="#b97408" strokeWidth="1.5" />
          {/* головной убор */}
          {hat === "santa" && (
            <g>
              <path d="M-22-68Q-8-100 22-90q10 4 14 18-8-8-14-6z" fill="#e0243a" />
              <rect x="-26" y="-74" width="52" height="11" rx="5.5" fill="#fff" />
              <circle cx="36" cy="-71" r="7" fill="#fff" />
            </g>
          )}
          {hat === "cap" && <path d="M-20-69q4-20 24-19t20 17q16-1 20 5-12 4-24 1z" fill="#e8443c" stroke="#8a1c16" strokeWidth="1.4" />}
          {hat === "band" && <path d="M-27-66q29-12 56 1l-2 8q-26-11-52-1z" fill="#2f7fe0" />}
          {hat === "laurel" && <g fill="#4aa84a">{[-24, -14, -3, 9, 20, 28].map((x, i) => <ellipse key={x} cx={x} cy={-70 - (i === 2 || i === 3 ? 6 : i === 1 || i === 4 ? 3 : 0)} rx="7" ry="3.5" transform={`rotate(${(i - 2.5) * 16} ${x} -70)`} />)}</g>}
          {hat === "crown" && <path d="M-17-70l-5-24 13 11 10-17 10 17 13-11-5 24z" fill="#ffd23f" stroke="#a86f00" strokeWidth="1.6" strokeLinejoin="round" />}
        </g>
      </g>
    </g>
  );
}

const cloud = (x, y, s, dur) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" opacity=".85">
    <g>
      <Move values="0 0; 16 0; 0 0" dur={dur} />
      <path d="M0 16q4-13 18-8 7-14 22-6 15-3 15 14z" />
    </g>
  </g>
);
const tree = (x, y, s, a = "#3f9a4a", b = "#57bd5a") => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-4 0V-26h8V0z" fill="#7a5230" />
    <circle cx="0" cy="-42" r="21" fill={a} />
    <circle cx="-8" cy="-48" r="12" fill={b} />
  </g>
);
const flower = (x, y, c) => (
  <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
    <path d="M0 0v9" stroke="#2f7f3a" strokeWidth="1.6" />
    {[0, 72, 144, 216, 288].map((r) => <ellipse key={r} cy="-3.5" rx="2.4" ry="3.6" fill={c} transform={`rotate(${r})`} />)}
    <circle r="2" fill="#ffd23f" />
  </g>
);

// ---------- семь карт за шаги: у каждой своё место, обувь и настроение ----------
const GOAL_SCENES = {
  1000: {
    sky: ["#ffd9a0", "#bdeaff"],
    draw: () => (
      <>
        <g transform="translate(58 62)"><g fill="#fff2a8" opacity=".7">{[0, 45, 90, 135, 180, 225, 270, 315].map((r) => <path key={r} d="M-4-30L0-48l4 18z" transform={`rotate(${r})`} />)}<Spin from="0" to="360" dur="24s" /></g><circle r="24" fill="#ffd23f" /></g>
        {cloud(196, 26, 1.1, "7s")}
        <path d="M0 168Q80 128 170 164T320 150V230H0z" fill="#8fd46a" />
        <path d="M0 196Q100 170 200 194T320 184V230H0z" fill="#5fb94e" />
        {[[30, 200, "#ff6f91"], [62, 214, "#fff"], [262, 202, "#b77cff"], [292, 214, "#ff8a3a"], [236, 218, "#fff"]].map(([x, y, c]) => flower(x, y, c))}
        {/* скорлупа: первый шаг после яйца */}
        <path d="M222 196q0 24 26 24t26-24l-9 7-8-9-9 9-9-9-8 9z" fill="#fffaf0" stroke="#d8c8a8" strokeWidth="1.5" />
        <g transform="translate(150 196)"><Chick shoe="sandal" scale={1.05} /></g>
      </>
    ),
  },
  3000: {
    sky: ["#7cc8ff", "#e4f5ff"],
    draw: () => (
      <>
        {cloud(30, 30, 0.9, "8s")}{cloud(220, 18, 1.2, "10s")}
        <path d="M0 150V92h30V70h26v40h22V56h34v60h18V84h30v66zM186 150V74h24V50h30v38h22V66h28v34h30v50z" fill="#9db9e8" />
        <g fill="#fff3b0">{[[38, 80], [86, 66], [98, 80], [170, 94], [216, 60], [270, 76], [292, 108]].map(([x, y]) => <rect key={x} x={x} y={y} width="6" height="8" />)}</g>
        <rect y="150" width="320" height="80" fill="#6b7590" />
        <rect y="150" width="320" height="16" fill="#c9cfdd" />
        <g fill="#fff">{[14, 66, 118, 170, 222, 274].map((x) => <path key={x} d={`M${x} 196h30l-6 10h-30z`} />)}</g>
        {tree(36, 164, 1)}{tree(288, 164, 0.85)}
        <g transform="translate(156 200)"><Chick shoe="sneaker" hat="cap" pose="run" scale={1.05} /></g>
        <path d="M70 160h30M60 176h36M74 192h24" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
      </>
    ),
  },
  5000: {
    sky: ["#ffb36b", "#ffe9b8"],
    draw: () => (
      <>
        <circle cx="240" cy="70" r="28" fill="#fff0b0" />
        <path d="M-10 170L76 62l56 66 46-78 96 120z" fill="#8a6bb8" />
        <path d="M76 62L58 85l12-4 8 9 9-9 8 6zM178 50l-19 32 13-6 9 10 8-10 11 3z" fill="#fff" />
        <path d="M0 158q80-24 160 0t160-6v78H0z" fill="#4f8a3f" />
        {[[22, 176, 1], [52, 168, 0.75], [276, 172, 1.1], [306, 182, 0.8]].map(([x, y, s]) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-56l18 26h-9l15 22h-10l12 18h-52l12-18h-10l15-22h-9z" fill="#2c5f34" />)}
        <path d="M120 230q70-30 30-50t30-26" fill="none" stroke="#e8c48a" strokeWidth="22" strokeLinecap="round" />
        <g transform="translate(236 148)"><path d="M0 0v34" stroke="#7a5230" strokeWidth="4" /><path d="M-20-2h34l8 8-8 8h-34z" fill="#d9a45a" stroke="#6a4420" /><text x="-3" y="10" textAnchor="middle" fontSize="10" fontWeight="900" fill="#4a2c10">5 км</text></g>
        <g transform="translate(140 206)">
          <rect x="-52" y="-62" width="26" height="36" rx="10" fill="#c8462f" stroke="#7a2416" strokeWidth="2" />
          <Chick shoe="boot" hat="cap" scale={1.05} />
          <path d="M42 6L52-60" stroke="#7a5230" strokeWidth="4" strokeLinecap="round" />
        </g>
      </>
    ),
  },
  8000: {
    sky: ["#ff7aa8", "#ffd27a"],
    draw: () => (
      <>
        <circle cx="160" cy="118" r="46" fill="#fff0a0" />
        <path d="M0 122h320v66H0z" fill="#2f8fc0" />
        <g stroke="#ffe9a0" strokeWidth="3" strokeLinecap="round" opacity=".85"><Move values="0 0; 8 0; 0 0" dur="3s" /><path d="M128 134h64M140 146h40M122 158h50M146 170h34M40 140h26M250 152h30M62 168h20" /></g>
        <path d="M0 178q40-12 80 0t80 0 80 0 80 0v52H0z" fill="#ffe0a0" />
        <path d="M0 178q40-12 80 0t80 0 80 0 80 0" fill="none" stroke="#fff" strokeWidth="5" />
        <g transform="translate(272 190)"><path d="M0 0q10-50-4-92" fill="none" stroke="#8a5a2e" strokeWidth="9" strokeLinecap="round" /><g transform="translate(-4 -92)" fill="#2f9a52">{[-150, -100, -40, 20, 70].map((r) => <path key={r} d="M0 0q22-18 48-2-24-2-48 2z" transform={`rotate(${r})`} />)}<circle cx="-4" cy="6" r="6" fill="#8a5a2e" /><circle cx="7" cy="8" r="6" fill="#8a5a2e" /></g></g>
        <path d="M24 208l6-12 6 12 13 1-10 9 3 13-12-7-12 7 3-13-10-9z" fill="#ff7a4a" />
        <g transform="translate(140 206)"><Chick shoe="flipflop" pose="cheer" scale={1.05} /></g>
        <g transform="translate(226 190)"><path d="M-10 0h20l-3 26h-14z" fill="#8fe8ff" stroke="#2a6a8a" strokeWidth="1.5" /><path d="M2 0l8-18" stroke="#ff4a6a" strokeWidth="3" /><circle cx="-9" cy="0" r="7" fill="#ffb02e" /></g>
      </>
    ),
  },
  10000: {
    sky: ["#3a57c8", "#a8d0ff"],
    draw: () => (
      <>
        <g fill="#c9d6ee">{Array.from({ length: 34 }, (_, i) => <circle key={i} cx={8 + i * 9.6} cy={104 + (i % 3) * 7} r="7" fill={["#ffcf6b", "#ff8aa0", "#8fe0c0", "#c9a8ff"][i % 4]} />)}</g>
        <rect y="122" width="320" height="20" fill="#24366f" />
        <path d="M0 142h320v88H0z" fill="#d9603a" />
        <path d="M0 162h320M0 188h320M0 214h320" stroke="#fff" strokeWidth="2.5" opacity=".8" />
        <path d="M30 142V36M290 142V36" stroke="#fff" strokeWidth="8" />
        <rect x="24" y="30" width="272" height="34" rx="6" fill="#ffd23f" stroke="#7a5200" strokeWidth="2" />
        <text x="160" y="55" textAnchor="middle" fontSize="22" fontWeight="900" fill="#3a2600" letterSpacing="4">ФИНИШ</text>
        <g transform="translate(160 208)"><Chick shoe="spikes" hat="band" pose="run" scale={1.1} />
          <path d="M-13-30L2-14 16-30" fill="none" stroke="#e0243a" strokeWidth="4" /><circle cx="2" cy="-12" r="9" fill="#ffd23f" stroke="#a86f00" strokeWidth="2" /><text x="2" y="-8.5" textAnchor="middle" fontSize="10" fontWeight="900" fill="#7a5200">1</text>
        </g>
        <path d="M28 168q60 10 90 2M292 168q-60 10-86 2" fill="none" stroke="#fff" strokeWidth="5" />
        {Array.from({ length: 18 }, (_, i) => (
          <g key={i} transform={`translate(${(i * 53) % 310 + 5} ${70 + ((i * 29) % 60)})`}><rect width="6" height="10" fill={["#ff4a6a", "#ffd23f", "#4ad6aa", "#fff", "#b894ff"][i % 5]} transform={`rotate(${i * 37})`}><Move values="0 -14; 0 46" dur={`${1.8 + (i % 5) * 0.35}s`} begin={`${-(i % 7) * 0.3}s`} /></rect></g>
        ))}
      </>
    ),
  },
  12000: {
    sky: ["#0d1238", "#3b2a78"],
    draw: () => (
      <>
        {[[24, 28], [66, 52], [112, 22], [158, 48], [204, 18], [292, 60], [250, 92], [36, 90]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="1.8" fill="#fff"><animate attributeName="opacity" values="1;.2;1" dur={`${1.4 + i * 0.3}s`} repeatCount="indefinite" /></circle>)}
        <path d="M258 26a22 22 0 1 0 24 34 26 26 0 0 1-24-34z" fill="#ffe9a0" />
        <path d="M0 160V104h26V76h30v50h22V92h34v68zM196 160V96h28V66h34v44h28V84h34v76z" fill="#1b1f52" />
        <g>{[[8, 116], [34, 90], [44, 108], [92, 104], [206, 108], [234, 80], [244, 100], [300, 98], [300, 122]].map(([x, y], i) => <rect key={`${x}${y}`} x={x} y={y} width="7" height="9" fill={["#ffe27a", "#4af0ff", "#ff6ad0"][i % 3]} />)}</g>
        <path d="M0 160h320v70H0z" fill="#232659" />
        <g fill="none" strokeWidth="4" strokeLinecap="round"><path d="M-10 178H120" stroke="#ff4ad0" strokeDasharray="34 16"><animate attributeName="stroke-dashoffset" from="0" to="100" dur=".8s" repeatCount="indefinite" /></path><path d="M-10 196H96" stroke="#4af0ff" strokeDasharray="22 12"><animate attributeName="stroke-dashoffset" from="0" to="68" dur=".6s" repeatCount="indefinite" /></path><path d="M-10 214H128" stroke="#ffe23f" strokeDasharray="40 20"><animate attributeName="stroke-dashoffset" from="0" to="120" dur="1s" repeatCount="indefinite" /></path></g>
        <path d="M0 162h320" stroke="#4af0ff" strokeWidth="2" opacity=".7" />
        <g transform="translate(186 204)"><ellipse cx="0" cy="6" rx="46" ry="9" fill="#4af0ff" opacity=".35" /><Chick shoe="skate" hat="band" pose="run" scale={1.12} /></g>
      </>
    ),
  },
  20000: {
    sky: ["#ff5a7a", "#ffd86b"],
    draw: () => (
      <>
        <g transform="translate(160 108)"><g fill="#fff6c0" opacity=".45">{Array.from({ length: 14 }, (_, i) => <path key={i} d="M-9-180h18L0 0z" transform={`rotate(${i * (360 / 14)})`} />)}<Spin from="0" to="360" dur="30s" /></g></g>
        {cloud(-6, 160, 2, "9s")}{cloud(210, 168, 2.1, "11s")}
        <path d="M0 200q30-24 64-4 26-24 62-2 34-26 70 0 36-20 62 4 34-18 62 2v30H0z" fill="#fff" />
        <g transform="translate(160 172)">
          <g fill="#fff" stroke="#d9a83f" strokeWidth="1.5">
            <path d="M-30-46C-70-44-108-72-122-108c22 12 40 14 54 10-16-8-22-18-24-30 36 6 70 34 80 66z" />
            <path d="M30-46c40 2 78-26 92-62-22 12-40 14-54 10 16-8 22-18 24-30-36 6-70 34-80 66z" />
            <animateTransform attributeName="transform" type="scale" values="1 1; 1 .92; 1 1" dur="1.2s" repeatCount="indefinite" />
          </g>
          <Chick shoe="winged" hat="crown" pose="fly" scale={1.15} />
        </g>
        {[[34, 44], [282, 38], [250, 132], [60, 126], [112, 30], [214, 24]].map(([x, y], i) => <path key={x} d="M0-9l2.500 6.500L9 0 2.500 2.500 0 9-2.500 2.500-9 0-2.500-2.500z" fill="#fff" transform={`translate(${x} ${y})`}><animate attributeName="opacity" values="1;.15;1" dur={`${1 + i * 0.25}s`} repeatCount="indefinite" /></path>)}
      </>
    ),
  },
};

export function GoalArt({ steps, label }) {
  const scene = GOAL_SCENES[steps] || GOAL_SCENES[1000];
  const id = `goal-${useId().replace(/:/g, "")}`;
  const Draw = scene.draw;
  return (
    <svg viewBox="0 0 320 230" width="100%" role="img" aria-label={label} style={{ display: "block", borderRadius: 14, border: "2px solid rgba(255,255,255,.85)", boxSizing: "border-box" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={scene.sky[0]} />
          <stop offset=".75" stopColor={scene.sky[1]} />
        </linearGradient>
      </defs>
      <rect width="320" height="230" fill={`url(#${id})`} />
      <Draw />
    </svg>
  );
}

// ---------- что мы делали в каждом городе ----------
// [заголовок, рассказ], предмет, обувь, поза, головной убор, что летает в воздухе
const m = (ru, en, ruText, enText, prop, shoe = "sneaker", pose = "idle", hat = null, air = null) => ({ title: [ru, en], text: [ruText, enText], prop, shoe, pose, hat, air });
export const CITY_MEMORIES = {
  odesa: m("Гуляли у моря", "A walk by the sea", "Начали путь: ели мороженое и спускались по Потёмкинской лестнице.", "The journey began: ice cream and the Potemkin Stairs.", "🍦", "flipflop", "cheer", "cap"),
  kyiv: m("Собирали каштаны", "Collecting chestnuts", "Прошли по Крещатику и набрали полные крылья каштанов.", "We walked along Khreshchatyk and gathered chestnuts.", "🌰", "sneaker", "idle", "cap", "🍂"),
  minsk: m("Читали в библиотеке", "Reading at the library", "Забрались в библиотеку-алмаз и читали книги о путешествиях.", "We read travel books inside the diamond-shaped library.", "📚"),
  moscow: m("Катались на коньках", "Ice skating", "Кружили по катку на Красной площади под снегом.", "We skated on Red Square in the falling snow.", "⛸️", "boot", "cheer", "santa", "❄️"),
  spb: m("Встречали алые паруса", "The Scarlet Sails", "Стояли на набережной Невы, пока разводили мосты.", "We watched the bridges open over the Neva.", "🔭", "boot", "idle", "santa", "✨"),
  helsinki: m("Пили какао у порта", "Cocoa by the harbour", "Приплыли на пароме и согрелись горячим какао.", "We arrived by ferry and warmed up with cocoa.", "☕", "boot", "idle", "santa", "❄️"),
  stockholm: m("Смотрели смену караула", "Changing of the guard", "Маршировали рядом с гвардейцами у королевского дворца.", "We marched next to the guards at the royal palace.", "👑", "boot", "run"),
  berlin: m("Катались на велосипеде", "A bike ride", "Объехали город и нашли кусочек знаменитой стены.", "We rode around and found a piece of the famous wall.", "🚲", "sneaker", "run", "cap"),
  paris: m("Ели круассаны", "Croissants", "Устроили пикник под Эйфелевой башней.", "A picnic under the Eiffel Tower.", "🥐", "sneaker", "cheer", null, "🎈"),
  london: m("Гуляли под зонтом", "Under an umbrella", "Шлёпали по лужам и ждали, когда пробьёт Биг-Бен.", "We splashed in puddles and waited for Big Ben.", "☂️", "boot", "idle", null, "💧"),
  rome: m("Ели джелато", "Gelato", "Бросили монетку в фонтан и заглянули в Колизей.", "We tossed a coin in the fountain and saw the Colosseum.", "🍨", "sandal", "cheer", "laurel"),
  athens: m("Примерили лавровый венок", "The laurel wreath", "Поднялись к Парфенону, как олимпийские чемпионы.", "We climbed to the Parthenon like Olympic champions.", "🏺", "sandal", "cheer", "laurel"),
  istanbul: m("Пили чай на Босфоре", "Tea on the Bosphorus", "Смотрели на паромы и торговались на большом базаре.", "We watched ferries and bargained at the bazaar.", "🍵", "sandal"),
  dubai: m("Катались по пустыне", "Into the desert", "Познакомились с верблюдом и встретили закат в дюнах.", "We met a camel and watched the sunset on the dunes.", "🐪", "boot", "cheer", "cap"),
  delhi: m("Праздновали Холи", "Festival of colours", "Осыпали друг друга яркими красками.", "We threw bright colours at each other.", "🎨", "sandal", "cheer", null, "🌸"),
  bangkok: m("Мчались на тук-туке", "A tuk-tuk ride", "Прокатились по городу и попробовали манго.", "We zipped around town and tried mango.", "🛺", "flipflop", "run", "cap"),
  singapore: m("Гуляли в садах", "Gardens by the bay", "Бродили под огромными светящимися деревьями.", "We wandered under giant glowing trees.", "🌺", "sneaker", "idle", null, "✨"),
  beijing: m("Запускали змея", "Flying a kite", "Прошли по Великой стене и запустили воздушного змея.", "We walked the Great Wall and flew a kite.", "🪁", "sneaker", "run"),
  tokyo: m("Смотрели на сакуру", "Cherry blossoms", "Сидели под розовыми лепестками и ели данго.", "We sat under pink petals eating dango.", "🍡", "sneaker", "cheer", null, "🌸"),
  sydney: m("Катались на волнах", "Surfing", "Встали на доску и помахали коале.", "We stood on a surfboard and waved to a koala.", "🏄", "flipflop", "cheer", "band", "💧"),
  la: m("Снимались в кино", "Making a movie", "Сыграли главную роль под холмами Голливуда.", "We played the lead below the Hollywood hills.", "🎬", "sneaker", "cheer", "cap", "⭐"),
  nyc: m("Ели хот-дог", "A hot dog", "Прокатились на жёлтом такси мимо статуи Свободы.", "We took a yellow cab past the Statue of Liberty.", "🌭", "sneaker", "idle", "cap"),
  rio: m("Танцевали на карнавале", "Carnival dance", "Танцевали самбу до самого вечера.", "We danced samba until evening.", "🥁", "flipflop", "cheer", "crown", "🎉"),
  cape: m("Дружили с пингвинами", "Penguin friends", "Встретили на пляже целую пингвинью семью.", "We met a whole penguin family on the beach.", "🐧", "flipflop", "cheer"),
  cairo: m("Искали сокровища", "Treasure hunting", "Обошли пирамиды и нашли древний папирус.", "We walked around the pyramids and found a papyrus.", "📜", "boot", "idle", "cap"),
  finish: m("Праздновали победу", "Victory party", "Весь мир пройден пешком. Мы это сделали!", "We walked around the whole world. We did it!", "🏆", "winged", "cheer", "crown", "🎉"),
};

// цыплёнок с предметом и летающими мелочами поверх картинки города (высота ground — полоса земли)
export function MemoryLayer({ city }) {
  const memory = CITY_MEMORIES[city];
  return (
    <svg viewBox="0 0 320 240" preserveAspectRatio="xMidYMax meet" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0 }}>
      {memory.air && Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${(i * 71) % 300 + 10} ${20 + ((i * 47) % 130)})`}>
          <g><Move values="0 -18; 8 24; 0 62" dur={`${3 + (i % 4)}s`} begin={`${-i * 0.45}s`} /><text fontSize={11 + (i % 3) * 3} textAnchor="middle">{memory.air}</text></g>
        </g>
      ))}
      <g transform="translate(104 224)"><Chick shoe={memory.shoe} pose={memory.pose} hat={memory.hat} scale={1.15} /></g>
      <g transform="translate(188 208)">
        <g><Move values="0 0; 0 -6; 0 0" dur="1.8s" /><text fontSize="46" textAnchor="middle">{memory.prop}</text></g>
      </g>
    </svg>
  );
}
