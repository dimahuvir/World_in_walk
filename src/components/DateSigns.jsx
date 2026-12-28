// Три деревянные таблички на верёвках: день недели, число и месяц.
// Шрифт Forum (SIL Open Font License), встроены только нужные буквы и цифры.
const FONT_CSS =
  "@font-face{font-family:WiwSign;src:url(data:font/woff2;base64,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);unicode-range:U+0400-04FF}" +
  "@font-face{font-family:WiwSign;src:url(data:font/woff2;base64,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);unicode-range:U+0030-005A}";

const DAYS = { ru: ["ВС", "ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ"], en: ["SU", "MO", "TU", "WE", "TH", "FR", "SA"] };
const W = 46;
const H = 40;
const TOP = 14;

// одинаковые «случайные» неровности досок при каждом запуске
const jitter = (seed) => {
  let value = seed * 9301 + 49297;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return (value / 233280) * 3.2 - 1.6;
  };
};

function Rope({ x, to }) {
  const twists = [];
  for (let y = -4; y < to - 2; y += 4.2) {
    twists.push(
      <g key={y} fill="none">
        <path d={`M${x - 2.4} ${y + 3.4}Q${x} ${y + 2.6} ${x + 2.4} ${y}`} stroke="#6b4a1f" strokeWidth="1.1" />
        <path d={`M${x - 2.2} ${y + 4.8}L${x + 1.4} ${y + 2.6}`} stroke="#e3c288" strokeWidth=".8" />
      </g>
    );
  }
  return (
    <g>
      <path d={`M${x} -4V${to}`} stroke="#5a3c17" strokeWidth="5" />
      <path d={`M${x} -4V${to}`} stroke="#b98d4c" strokeWidth="3.4" />
      {twists}
    </g>
  );
}

function Knot({ x, y }) {
  return (
    <g transform={`translate(${x} ${y}) scale(.66)`}>
      <ellipse cy="1.6" rx="7" ry="5.6" fill="#000" opacity=".35" />
      <ellipse rx="6.6" ry="5.4" fill="#b38646" stroke="#53370f" />
      <path d="M-5 4Q-5 -2 -.5 -4M-1.8 4Q-1.8 -2 2.7 -4M1.4 4Q1.4 -2 5.9 -4" stroke="#6b4a1f" fill="none" />
      <path d="M-4 -2.5Q0 -5 4 -2.5" stroke="#e8ca92" fill="none" />
    </g>
  );
}

function Board({ index, x }) {
  const random = jitter(index + 1);
  const plank = H / 3;
  return (
    <g>
      {[0, 1, 2].map((row) => {
        const y = TOP + row * plank;
        const d = `M${x + random()} ${y + 1}L${x + W * 0.35} ${y + 0.6}L${x + W * 0.7} ${y + 1.2}L${x + W + random()} ${y + 0.8}L${x + W + random() - 1} ${y + plank * 0.5}L${x + W + random()} ${y + plank - 0.6}L${x + W * 0.55} ${y + plank - 0.3}L${x + random()} ${y + plank - 0.6}L${x + random() + 1.5} ${y + plank * 0.55}Z`;
        const clip = `wiwsign-${index}-${row}`;
        return (
          <g key={row}>
            <path d={d} transform="translate(0 2)" fill="#000" opacity=".35" />
            <clipPath id={clip}>
              <path d={d} />
            </clipPath>
            <g clipPath={`url(#${clip})`}>
              <rect x={x - 4} y={y - 2} width={W + 8} height={plank + 4} fill={["#8a5a2e", "#996536", "#7f5129"][row]} />
              <rect x={x - 4} y={y - 2} width={W + 8} height={plank + 4} filter={`url(#wiwgrain-${index})`} />
              <rect x={x - 4} y={y - 1} width={W + 8} height="2.6" fill="#d9a566" opacity=".45" />
              <rect x={x - 4} y={y + plank - 2.4} width={W + 8} height="4" fill="#2a1505" opacity=".55" />
            </g>
            <path d={d} fill="none" stroke="#3b200b" strokeWidth=".8" />
          </g>
        );
      })}
    </g>
  );
}

// Украшение сверху таблички — по празднику или сезону
function Decor({ cx, season }) {
  const leaf = (key, x, y, angle, color, size = 1) => <ellipse key={key} cx={x} cy={y} rx={2.7 * size} ry={7 * size} transform={`rotate(${angle} ${x} ${y})`} fill={color} stroke="#2c3d12" strokeWidth=".5" />;
  const vine = (colors) => [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5].map((i) => leaf(i, i * 7, Math.abs(i) * 0.5, i * 14 + (i % 2 ? 70 : 110), colors[Math.abs(i) % 2]));
  const flower = (x, y, color, size = 1) => (
    <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-4.5" rx="3.2" ry="4.5" fill={color} stroke="#7a2a4a" strokeWidth=".4" transform={`rotate(${a})`} />)}
      <circle r="2.6" fill="#ffd23f" />
    </g>
  );
  const heart = (x, y, size) => <path key={x} transform={`translate(${x} ${y}) scale(${size})`} d="M0 6C-9 0-8-7-4-7Q-1-7 0-4Q1-7 4-7C8-7 9 0 0 6Z" fill="#ff4d77" stroke="#8a1234" strokeWidth=".7" />;
  const egg = (x, color) => (
    <g key={x} transform={`translate(${x} -1)`}>
      <ellipse rx="5" ry="6.5" fill={color} stroke="#5a3a12" strokeWidth=".6" />
      <path d="M-4.6 0L-2.3-2L0 0L2.3-2L4.6 0" stroke="#fff" strokeWidth="1.2" fill="none" />
    </g>
  );
  const maple = (x, color, angle) => <path key={x} transform={`translate(${x} 0) rotate(${angle}) scale(.42)`} d="M0 18L2 8L-16 10L-11 3L-20-5L-9-5L-10-18L-3-11L0-22L4-11L13-18L11-5L21-5L12 3L17 10L4 8Z" fill={color} stroke="#7a3208" strokeWidth="1.6" />;
  const pumpkin = (x, size) => (
    <g key={x} transform={`translate(${x} 0) scale(${size})`}>
      <path d="M0-6V-10" stroke="#3f6b1f" strokeWidth="2" />
      <ellipse rx="8" ry="6.5" fill="#f08a1f" stroke="#8a4208" strokeWidth=".7" />
      <ellipse rx="3.5" ry="6.5" fill="none" stroke="#b85a0e" strokeWidth=".8" />
    </g>
  );
  let art;
  if (season === "newyear") {
    art = (
      <>
        {vine(["#3f9457", "#2f7a45"])}
        {[-5, 4, 0].map((dx) => <circle key={dx} cx={dx} cy={dx ? 3 : -2} r="3.4" fill="#d5382f" stroke="#7a130e" strokeWidth=".6" />)}
        {[[-22, 7], [21, 8], [-9, 5], [11, 4]].map(([dx, rx]) => <ellipse key={dx} cx={dx} cy="-5" rx={rx} ry="2" fill="#fff" />)}
      </>
    );
  } else if (season === "winter") {
    art = (
      <>
        <path d="M-38 6Q-36-4-25-3Q-20-11-8-7Q2-13 12-6Q24-10 29-3Q38-3 38 6Q30 2 26 7Q22 11 18 4Q8 1 0 3Q-6 10-12 3Q-24 1-38 6Z" fill="#ffffff" stroke="#a9c8e8" strokeWidth=".8" />
        {[[-24, 11], [20, 13]].map(([x, h]) => <path key={x} d={`M${x - 2.5} 3L${x} ${h}L${x + 2.5} 3Z`} fill="#dff0ff" />)}
      </>
    );
  } else if (season === "valentine") {
    art = <>{vine(["#5aa04a", "#3f7d34"])}{[[-20, 0, 0.9], [0, -2, 1.3], [20, 0, 0.9]].map(([x, y, k]) => heart(x, y, k))}</>;
  } else if (season === "spring" || season === "women") {
    const c = season === "women" ? ["#ff6f91", "#ff9fc0", "#e8457a"] : ["#ffffff", "#ffb3cc", "#ffffff"];
    art = <>{vine(["#8fd06a", "#5cae48"])}{flower(-20, 1, c[0], 0.9)}{flower(0, -1, c[1], 1.25)}{flower(20, 1, c[2], 0.9)}</>;
  } else if (season === "easter") {
    art = <>{vine(["#8fd06a", "#5cae48"])}{egg(-16, "#ff8a5c")}{egg(0, "#8b7ff0")}{egg(16, "#4fc3c9")}</>;
  } else if (season === "summer") {
    art = <>{vine(["#4fbf5a", "#2f9a48"])}{flower(-19, 1, "#ff7a3d", 0.9)}{flower(0, -1, "#ffe14d", 1.3)}{flower(19, 1, "#ff5a8a", 0.9)}</>;
  } else if (season === "autumn") {
    art = <>{maple(-22, "#d94f1e", -30)}{maple(22, "#e8a01c", 30)}{maple(-8, "#f0872a", -8)}{maple(10, "#c23b22", 14)}</>;
  } else if (season === "halloween") {
    art = <>{vine(["#6b4a8a", "#4a2e66"])}{pumpkin(-17, 0.8)}{pumpkin(0, 1.15)}{pumpkin(17, 0.8)}</>;
  } else {
    art = <>{vine(["#c4971f", "#e3b93e"])}{[-5, 4, 0].map((dx) => <circle key={dx} cx={dx} cy={dx ? 3 : -2} r="3.4" fill="#d5382f" stroke="#7a130e" strokeWidth=".6" />)}</>;
  }
  return <g transform={`translate(${cx} ${TOP + 1}) scale(.54)`}>{art}</g>;
}

const burnt = (x, y, text, size) => (
  <g textAnchor="middle" fontFamily="WiwSign, Georgia, serif" fontSize={size} strokeWidth=".7">
    <text x={x} y={y + 1.3} fill="#e8b878" stroke="#e8b878" opacity=".55">{text}</text>
    <text x={x} y={y - 0.6} fill="#1c0d03" stroke="#1c0d03" opacity=".8">{text}</text>
    <text x={x} y={y} fill="#fff0cf" stroke="#fff0cf">{text}</text>
  </g>
);

export default function DateSigns({ date = new Date(), lang = "ru", season = "" }) {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const texts = [DAYS[lang === "ru" ? "ru" : "en"][date.getDay()], String(day), String(month).padStart(2, "0")];
  return (
    <svg viewBox="0 0 154 58" width="154" height="58" role="img" aria-label={date.toLocaleDateString(lang === "ru" ? "ru-RU" : "en-US", { weekday: "long", day: "numeric", month: "long" })} style={{ display: "block", overflow: "visible" }}>
      <style>{FONT_CSS}</style>
      <defs>
        {[0, 1, 2].map((s) => (
          <filter key={s} id={`wiwgrain-${s}`} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
            <feTurbulence type="fractalNoise" baseFrequency="0.022 0.36" numOctaves="4" seed={s * 7 + 9} />
            <feColorMatrix type="matrix" values="0 0 0 0 0.17  0 0 0 0 0.08  0 0 0 0 0.02  3 0 0 0 -1.3" />
          </filter>
        ))}
      </defs>
      {texts.map((text, index) => {
        const x = 2 + index * 52;
        const size = index === 1 ? 23 : 21;
        return (
          <g key={index}>
            <Rope x={x + 8} to={TOP + 6} />
            <Rope x={x + W - 8} to={TOP + 6} />
            <Board index={index} x={x} />
            {[x + 8, x + W - 8].map((kx) => (
              <g key={kx}>
                <Knot x={kx} y={TOP + 6} />
                <Knot x={kx} y={TOP + H - 5} />
              </g>
            ))}
            {burnt(x + W / 2, TOP + H / 2 + size * 0.34 + 0.5, text, size)}
            <Decor cx={x + W / 2} season={season} />
          </g>
        );
      })}
    </svg>
  );
}
