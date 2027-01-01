// Открытки для пазлов: вечер и ночь в городе. Детали есть по всей картинке, чтобы каждый кусочек пазла можно было узнать.
// Рисуются кодом. Если положить свою картинку в public/puzzles/<id>.jpg — пазл соберётся из неё.
import { memo, useState } from "react";
import { artSize, sceneParts } from "./CityScenes";

const SKIES = [
  ["#0d1448", "#4b2f86", "#ff8f6b"], ["#06223f", "#11618a", "#7fe0c0"], ["#2a0f4a", "#a0327a", "#ffc36b"], ["#081030", "#27408f", "#b58cff"],
];
const WATER = [["#3a2a6a", "#0c1030"], ["#0f4a6a", "#04182c"], ["#6a2a5a", "#170a2c"], ["#1f3272", "#070c26"]];

// одинаковые «случайные» числа для одного и того же города
const randomFor = (text) => {
  let seed = [...text].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 2147483647, 7);
  return () => {
    seed = (seed * 48271) % 2147483647;
    return seed / 2147483647;
  };
};

const balloon = (x, y, s, a, b) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0-30C22-30 28-8 18 6L6 22H-6L-18 6C-28-8-22-30 0-30Z" fill={a} />
    <path d="M0-30C10-24 12-2 4 22H-4C-12-2-10-24 0-30Z" fill={b} />
    <path d="M-5 22L-4 31M5 22L4 31" stroke="#f3e4d2" strokeWidth="1" />
    <rect x="-6" y="30" width="12" height="9" rx="2" fill="#a8662a" />
  </g>
);
const firework = (x, y, r, c) => (
  <g stroke={c} strokeWidth="2.6" strokeLinecap="round">
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6;
      return <path key={i} d={`M${x + r * 0.35 * Math.cos(a)} ${y + r * 0.35 * Math.sin(a)}L${x + r * Math.cos(a)} ${y + r * Math.sin(a)}`} />;
    })}
    {Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6 + 0.26;
      return <circle key={`d${i}`} cx={x + r * 1.25 * Math.cos(a)} cy={y + r * 1.25 * Math.sin(a)} r="1.6" fill={c} stroke="none" />;
    })}
  </g>
);

function Postcard({ id, index, title, flag, art, back }) {
  const [photo, setPhoto] = useState(false);
  const rnd = randomFor(id);
  const sky = SKIES[index % SKIES.length];
  const water = WATER[index % WATER.length];
  const [w, h] = artSize(id);
  const scale = Math.min(1.5, 186 / h, 220 / w);
  const parts = sceneParts(id, back);
  // главная достопримечательность стоит там же, где в картине города, чтобы не закрывать остальные
  const left = parts ? true : index % 2 === 0;
  const artX = left ? 344 - w * scale : 20;
  const uid = `pc-${id}`;
  const balloons = [["#ff4d6a", "#ffd23f"], ["#2ac0c0", "#fff"], ["#ffb01a", "#b86adf"]];
  const houses = [];
  for (let x = 0, k = 0; x < 360; k += 1) {
    const width = 20 + rnd() * 18;
    const height = 24 + rnd() * 48;
    const y = 258 - height;
    houses.push(
      <g key={k}>
        <rect x={x} y={y} width={width} height={height} fill={["#2c2458", "#3a2a66", "#22305e", "#43305c"][k % 4]} />
        {k % 3 === 0 && <path d={`M${x - 1} ${y}l${width / 2 + 1} -${width * 0.5} ${width / 2 + 1} ${width * 0.5}z`} fill={["#8a3a5a", "#2f6a6a", "#7a5a2a"][k % 3]} />}
        {Array.from({ length: Math.floor(height / 11) }, (_, r) =>
          Array.from({ length: Math.floor(width / 8) }, (__, c) =>
            rnd() > 0.38 ? <rect key={`${r}-${c}`} x={x + 3 + c * 8} y={y + 5 + r * 11} width="4" height="5" fill={rnd() > 0.2 ? "#ffd76a" : "#9ae0ff"} /> : null))}
      </g>
    );
    x += width;
  }
  return (
    <div style={{ position: "relative", width: "100%", height: "100%", overflow: "hidden" }}>
      <svg viewBox="0 0 360 360" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style={{ display: "block" }}>
        <defs>
          <linearGradient id={`${uid}-s`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset=".6" stopColor={sky[1]} /><stop offset="1" stopColor={sky[2]} /></linearGradient>
          <linearGradient id={`${uid}-w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={water[0]} /><stop offset="1" stopColor={water[1]} /></linearGradient>
        </defs>
        <rect width="360" height="258" fill={`url(#${uid}-s)`} />
        {Array.from({ length: 70 }, (_, i) => <circle key={i} cx={rnd() * 360} cy={rnd() * 170} r={0.6 + rnd() * 1.5} fill="#fff" opacity={0.5 + rnd() * 0.5} />)}
        {/* луна */}
        <g transform={`translate(${left ? 62 : 298} 52)`}><circle r="34" fill="#fff3c4" opacity=".18" /><circle r="22" fill="#fff3c4" /><circle cx="-7" cy="-5" r="5" fill="#e6d69a" /><circle cx="8" cy="7" r="3.5" fill="#e6d69a" /><circle cx="6" cy="-9" r="2.5" fill="#e6d69a" /></g>
        {firework(left ? 138 : 222, 44 + rnd() * 20, 24, "#ffd23f")}
        {firework(left ? 196 : 160, 98 + rnd() * 20, 18, "#ff6a9a")}
        {firework(left ? 30 : 330, 120, 15, "#6ae0ff")}
        {balloon(left ? 86 : 274, 124 + rnd() * 18, 1.15, ...balloons[index % 3])}
        {balloon(left ? 150 : 206, 158, 0.6, ...balloons[(index + 1) % 3])}
        {[[20, 40], [180, 20], [318, 100], [112, 82]].map(([x, y], i) => <path key={i} d={`M${x} ${y}q9-14 24-7 10-12 24-2 14-2 14 11z`} fill="#fff" opacity=".14" />)}
        {/* свои дома, храмы и мосты у каждого города */}
        {parts ? <g transform="translate(0 40)" style={{ filter: "brightness(.82) saturate(1.1)" }}>{parts.behind}</g> : houses}
        {/* достопримечательность крупно */}
        <g transform={`translate(${artX} ${258 - h * scale}) scale(${scale})`}>{art}</g>
        {/* набережная с гирляндой */}
        <rect y="256" width="360" height="8" fill="#c8b8a0" />
        <path d={`M0 246${Array.from({ length: 9 }, (_, i) => `Q${i * 40 + 20} 258 ${i * 40 + 40} 246`).join("")}`} fill="none" stroke="#f3e4d2" strokeWidth="1" />
        {Array.from({ length: 27 }, (_, i) => <circle key={i} cx={7 + i * 13.4} cy={249 + (i % 3 === 1 ? 4 : 1)} r="2.8" fill={["#ffd23f", "#ff6a7a", "#6ae0ff", "#8ae05a"][i % 4]} />)}
        <rect y="264" width="360" height="96" fill={`url(#${uid}-w)`} />
        {/* отражения огней */}
        {Array.from({ length: 46 }, (_, i) => <rect key={i} x={rnd() * 344} y={268 + rnd() * 86} width={8 + rnd() * 22} height="2.2" rx="1" fill={["#ffd76a", "#ff8ab0", "#8ad8ff", "#fff"][i % 4]} opacity={0.25 + rnd() * 0.4} />)}
        <g transform={`translate(${artX} 264) scale(${scale} ${-scale * 0.45}) translate(0 ${-h})`} opacity=".22">{art}</g>
        {parts ? <g transform="translate(0 52)">{parts.front}</g> : (
          <>
        {/* корабль с огнями и лодка */}
        <g transform={`translate(${left ? 46 : 206} 300)`}>
          <path d="M0 0H108L94 20H12Z" fill="#f4f0ff" /><path d="M4 5H104" stroke="#e0433a" strokeWidth="3" /><rect x="20" y="-16" width="62" height="16" fill="#fff" /><rect x="34" y="-28" width="30" height="12" fill="#fff" /><rect x="44" y="-40" width="9" height="12" fill="#e0433a" />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={24 + i * 8.4} y="-11" width="5" height="6" fill="#ffc52e" />)}
          {[12, 30, 48, 66, 84].map((x) => <circle key={x} cx={x} cy="12" r="2.6" fill="#2a3a6a" />)}
        </g>
        <g transform={`translate(${left ? 252 : 60} 336)`}><path d="M0 0H56L46 12H10Z" fill="#b0603a" /><path d="M28 0V-36" stroke="#f3e4d2" strokeWidth="2" /><path d="M30-34Q52-18 50-4H30Z" fill="#ffd23f" /><path d="M26-30Q10-16 8-4H26Z" fill="#ff6a7a" /></g>
          </>
        )}
        {/* название */}
        <g transform="translate(180 352)"><rect x="-84" y="-18" width="168" height="23" rx="11" fill="#fff" opacity=".93" /><text textAnchor="middle" y="-2" fontSize="13" fontWeight="800" fill="#1d2735" fontFamily="Inter, Arial, sans-serif">{flag} {title}</text></g>
      </svg>
      <img src={`/puzzles/${id}.jpg`} alt="" onLoad={() => setPhoto(true)} onError={(event) => { event.currentTarget.style.display = "none"; }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", opacity: photo ? 1 : 0 }} />
    </div>
  );
}

// картинка города не меняется, поэтому не перерисовываем её на каждый новый шаг
export default memo(Postcard, (a, b) => a.id === b.id && a.title === b.title);
