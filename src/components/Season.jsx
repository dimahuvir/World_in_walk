// Праздничный и сезонный стиль приложения: цвета главной карточки, украшения,
// падающие частицы и шапочка на аватарке. Всё выбирается по дате.

export const SEASONS = {
  newyear: { name: ["Новый год", "New Year"], hero: "linear-gradient(150deg,#0d2a4f 0%,#1d5a63 55%,#7a1f3d 100%)", parts: ["❄", "❄", "❅", "✦"], color: "#9fd6ff", hat: "santa" },
  winter: { name: ["Зима", "Winter"], hero: "linear-gradient(150deg,#17325e 0%,#3d6ea5 100%)", parts: ["❄", "❅", "❆"], color: "#a9d4f5", hat: "beanie" },
  valentine: { name: ["День влюблённых", "Valentine's Day"], hero: "linear-gradient(150deg,#5a1a45 0%,#c23b6b 100%)", parts: ["❤", "💗", "❤"], color: "#ff6f91", hat: "heart" },
  women: { name: ["8 Марта", "March 8"], hero: "linear-gradient(150deg,#4b2767 0%,#b9528f 100%)", parts: ["🌷", "🌸", "🌼"], color: "#ff8fb0", hat: "flower" },
  spring: { name: ["Весна", "Spring"], hero: "linear-gradient(150deg,#1d4f5c 0%,#3f8f5f 100%)", parts: ["🌸", "🌸", "🍃"], color: "#ffb3cc", hat: "flower" },
  easter: { name: ["Пасха", "Easter"], hero: "linear-gradient(150deg,#3b3a86 0%,#7a5fb0 55%,#c9884a 100%)", parts: ["🥚", "🌸", "🌼"], color: "#ffd75e", hat: "bunny" },
  summer: { name: ["Лето", "Summer"], hero: "linear-gradient(150deg,#0b4f8a 0%,#1592a8 60%,#d9963a 100%)", parts: ["✦", "🦋", "✦"], color: "#ffd75e", hat: "cap" },
  autumn: { name: ["Осень", "Autumn"], hero: "linear-gradient(150deg,#46234a 0%,#9a4a2b 100%)", parts: ["🍂", "🍁", "🍂"], color: "#e8903a", hat: "leaf" },
  halloween: { name: ["Хэллоуин", "Halloween"], hero: "linear-gradient(150deg,#1c1030 0%,#5a2a6e 60%,#c75a14 100%)", parts: ["🎃", "🦇", "🍂"], color: "#ff9b30", hat: "witch" },
};

// православная Пасха (по юлианскому календарю + 13 дней)
function orthodoxEaster(year) {
  const d = (19 * (year % 19) + 15) % 30;
  const e = (2 * (year % 4) + 4 * (year % 7) - d + 34) % 7;
  return new Date(year, Math.floor((d + e + 114) / 31) - 1, ((d + e + 114) % 31) + 1 + 13);
}

export function seasonFor(date = new Date()) {
  const m = date.getMonth() + 1;
  const day = date.getDate();
  const md = m * 100 + day;
  if (md >= 1201 || md <= 114) return "newyear";
  if (md >= 212 && md <= 215) return "valentine";
  if (md >= 306 && md <= 309) return "women";
  const today = new Date(date.getFullYear(), m - 1, day);
  if (Math.abs((today - orthodoxEaster(date.getFullYear())) / 86400000) <= 7.5) return "easter";
  if (md >= 1028 && md <= 1101) return "halloween";
  if (m <= 2) return "winter";
  if (m <= 5) return "spring";
  if (m <= 8) return "summer";
  return "autumn";
}

export function SeasonParticles({ season }) {
  const theme = SEASONS[season];
  if (!theme) return null;
  return (
    <div aria-hidden="true" style={{ position: "fixed", inset: 0, zIndex: 40, pointerEvents: "none", overflow: "hidden" }}>
      <style>{`@keyframes wiw-fall{0%{transform:translate3d(0,-30px,0) rotate(0)}50%{transform:translate3d(18px,50vh,0) rotate(160deg)}100%{transform:translate3d(-8px,104vh,0) rotate(320deg)}}
@media (prefers-reduced-motion: reduce){.wiw-fall{display:none}}`}</style>
      {Array.from({ length: 16 }, (_, i) => (
        <span key={i} className="wiw-fall" style={{ position: "absolute", top: 0, left: `${(i * 61 + 7) % 100}%`, fontSize: 9 + ((i * 7) % 9), color: theme.color, opacity: 0.6, textShadow: "0 0 3px rgba(40,90,160,.45)", animation: `wiw-fall ${9 + ((i * 5) % 8)}s linear ${-((i * 3.7) % 14)}s infinite` }}>
          {theme.parts[i % theme.parts.length]}
        </span>
      ))}
    </div>
  );
}

// украшение по верхнему краю главной карточки
export function SeasonTop({ season }) {
  const theme = SEASONS[season];
  if (!theme) return null;
  const lights = season === "newyear";
  const colors = ["#ff5a5a", "#ffd23f", "#6fe06a", "#4ab5f5", "#d58bff"];
  const points = Array.from({ length: 13 }, (_, i) => ({ x: 6 + i * 29, y: 5 + 8 * Math.abs(Math.sin((i * Math.PI) / 3)) }));
  return (
    <svg aria-hidden="true" viewBox="0 0 360 34" preserveAspectRatio="none" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: 34, pointerEvents: "none" }}>
      {lights && <style>{`@keyframes wiw-blink{0%,100%{opacity:1}50%{opacity:.35}}`}</style>}
      <path d={`M0 2 ${points.map((p) => `L${p.x} ${p.y}`).join(" ")} L360 2`} fill="none" stroke={lights ? "#2f7d4a" : "rgba(255,255,255,.35)"} strokeWidth={lights ? 3 : 1.5} />
      {points.map((p, i) =>
        lights ? (
          <g key={i} style={{ animation: `wiw-blink 1.6s ${(i % 3) * 0.4}s infinite` }}>
            <circle cx={p.x} cy={p.y + 8} r="7" fill={colors[i % 5]} opacity=".3" />
            <ellipse cx={p.x} cy={p.y + 8} rx="3.600" ry="5" fill={colors[i % 5]} />
            <rect x={p.x - 2} y={p.y} width="4" height="4" fill="#c9a24a" />
          </g>
        ) : (
          <text key={i} x={p.x} y={p.y + 10} fontSize="11" textAnchor="middle" fill={theme.color}>{theme.parts[i % theme.parts.length]}</text>
        )
      )}
    </svg>
  );
}

// шапочка или значок на аватарке
export function SeasonHat({ season }) {
  const hat = SEASONS[season]?.hat;
  if (!hat) return null;
  const art = {
    santa: <><path d="M6 30C8 12 24 2 40 10C46 14 48 22 48 28L40 22L36 30Z" fill="#e5353f" /><rect x="2" y="27" width="38" height="9" rx="4.500" fill="#fff" /><circle cx="48" cy="30" r="6" fill="#fff" /></>,
    beanie: <><path d="M6 30C6 8 38 8 38 30Z" fill="#3f8fd8" /><rect x="3" y="27" width="38" height="8" rx="4" fill="#dff0ff" /><circle cx="22" cy="10" r="6" fill="#fff" /></>,
    bunny: <><ellipse cx="14" cy="18" rx="6" ry="17" fill="#fff" transform="rotate(-18 14 18)" /><ellipse cx="14" cy="18" rx="2.500" ry="11" fill="#ffa6c1" transform="rotate(-18 14 18)" /><ellipse cx="34" cy="18" rx="6" ry="17" fill="#fff" transform="rotate(16 34 18)" /><ellipse cx="34" cy="18" rx="2.500" ry="11" fill="#ffa6c1" transform="rotate(16 34 18)" /></>,
    flower: <g transform="translate(18 24)">{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cy="-9" rx="6" ry="9" fill="#ff8fb0" transform={`rotate(${a})`} />)}<circle r="6" fill="#ffd23f" /></g>,
    heart: <path d="M22 38C4 26 2 14 11 10C17 8 21 12 22 16C23 12 27 8 33 10C42 14 40 26 22 38Z" fill="#ff4d77" stroke="#fff" strokeWidth="2" />,
    cap: <><path d="M6 30C8 10 36 10 38 30Z" fill="#ffc531" /><path d="M34 26Q50 24 52 33L34 32Z" fill="#f08a24" /><circle cx="22" cy="15" r="3" fill="#f08a24" /></>,
    leaf: <path d="M20 40L22 30L8 32L14 25L4 17L15 17L14 6L23 14L30 4L31 17L43 14L36 24L44 29L28 29L23 33Z" fill="#f0872a" stroke="#fff" strokeWidth="1.500" />,
    witch: <><path d="M10 30L24 0L34 30Z" fill="#3a2158" /><ellipse cx="22" cy="31" rx="22" ry="6" fill="#3a2158" /><path d="M13 24H32L33 29H11Z" fill="#ff9b30" /></>,
  };
  return (
    <svg aria-hidden="true" width="46" height="35" viewBox="0 0 56 42" style={{ position: "absolute", left: -12, top: -15, zIndex: 4, pointerEvents: "none", transform: "rotate(-14deg)", filter: "drop-shadow(0 2px 3px rgba(0,0,0,.3))" }}>
      {art[hat]}
    </svg>
  );
}
