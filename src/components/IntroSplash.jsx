// Заставка при запуске: чёткий векторный птенец подпрыгивает и чирикает. Нажми на него — подпрыгнет ещё раз.
import { useEffect, useRef, useState } from "react";

let introShown = false;   // один раз за запуск приложения

const CSS = `
@keyframes wiw-intro-jump{0%{transform:translateY(0) scale(1,1)}14%{transform:translateY(0) scale(1.14,.84)}42%{transform:translateY(-78px) scale(.92,1.1)}68%{transform:translateY(0) scale(1.16,.82)}82%{transform:translateY(-20px) scale(.97,1.04)}100%{transform:translateY(0) scale(1,1)}}
@keyframes wiw-intro-shadow{0%,14%,68%,100%{transform:scaleX(1);opacity:.28}42%{transform:scaleX(.55);opacity:.12}82%{transform:scaleX(.85);opacity:.22}}
@keyframes wiw-intro-wing{0%,14%,68%,100%{transform:rotate(0)}30%,52%{transform:rotate(48deg)}42%{transform:rotate(14deg)}}
@keyframes wiw-intro-in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;

function Chick() {
  const wing = (
    <g style={{ transformOrigin: "62px 142px", animation: "wiw-intro-wing 1s ease-in-out" }}>
      <path d="M64 134C38 134 22 156 27 180C36 176 40 179 45 174C50 180 55 176 58 170C68 168 76 158 74 144Z" fill="url(#wi-wing)" stroke="#8a5208" strokeWidth="3" strokeLinejoin="round" />
    </g>
  );
  const shoe = (
    <g>
      <path d="M82 204v14" stroke="#f08a1d" strokeWidth="8" strokeLinecap="round" />
      <path d="M62 236c0-15 8-21 22-21h8c9 2 15 9 16 21Z" fill="#fff" stroke="#24304a" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M67 229l24-7M73 235l18-6" stroke="#4d7fe0" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M59 233h52c3 9-1 14-8 14H66c-7 0-10-5-7-14Z" fill="#c8f467" stroke="#24304a" strokeWidth="3.5" strokeLinejoin="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 240 260" width="220" height="238" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      <defs>
        <radialGradient id="wi-body" cx=".38" cy=".3" r=".75">
          <stop offset="0" stopColor="#fff2a8" />
          <stop offset=".55" stopColor="#ffd23f" />
          <stop offset="1" stopColor="#ef9d16" />
        </radialGradient>
        <radialGradient id="wi-belly" cx=".45" cy=".35" r=".7">
          <stop offset="0" stopColor="#fffdf0" />
          <stop offset="1" stopColor="#ffe9a6" />
        </radialGradient>
        <linearGradient id="wi-wing" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd84a" />
          <stop offset="1" stopColor="#e88f10" />
        </linearGradient>
      </defs>
      {shoe}
      <g transform="translate(240 0) scale(-1 1)">{shoe}</g>
      <path d="M108 50C96 34 98 18 108 14c2 12 8 18 12 24C118 22 126 8 138 10c-8 8-8 18-6 28c6-10 16-14 24-10c-12 4-18 14-20 26Z" fill="url(#wi-wing)" stroke="#8a5208" strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="120" cy="128" rx="76" ry="82" fill="url(#wi-body)" stroke="#8a5208" strokeWidth="3.5" />
      <ellipse cx="120" cy="163" rx="47" ry="40" fill="url(#wi-belly)" />
      {wing}
      <g transform="translate(240 0) scale(-1 1)">{wing}</g>
      <ellipse cx="72" cy="131" rx="12" ry="8" fill="#ff7f95" opacity=".65" />
      <ellipse cx="168" cy="131" rx="12" ry="8" fill="#ff7f95" opacity=".65" />
      {[92, 148].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy="106" rx="18" ry="20" fill="#fff" stroke="#8a5208" strokeWidth="2.5" />
          <circle cx={x + (x < 120 ? 3 : -3)} cy="108" r="11.5" fill="#1f2740" />
          <circle cx={x + (x < 120 ? 7 : 1)} cy="103" r="4.2" fill="#fff" />
          <circle cx={x + (x < 120 ? -1 : -7)} cy="113" r="2" fill="#fff" />
        </g>
      ))}
      <path d="M103 125Q120 116 137 125Q129 134 120 143Q111 134 103 125Z" fill="#ff9a2e" stroke="#8a4a08" strokeWidth="3" strokeLinejoin="round" />
      <path d="M105 126Q120 132 135 126" fill="none" stroke="#8a4a08" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function IntroSplash({ lang = "ru", onChirp }) {
  const [visible, setVisible] = useState(() => !introShown);
  const [leaving, setLeaving] = useState(false);
  const [jump, setJump] = useState(0);
  const timers = useRef([]);

  const later = (fn, ms) => timers.current.push(window.setTimeout(fn, ms));
  const close = () => {
    setLeaving(true);
    later(() => setVisible(false), 320);
  };
  const plan = (delay) => {
    timers.current.forEach(window.clearTimeout);
    timers.current = [];
    later(close, delay);
  };

  useEffect(() => {
    if (!visible) return undefined;
    introShown = true;
    // сначала птенец стоит, потом два прыжка — когда экран уже точно виден
    const jumps = [600, 1750].map((ms) => window.setTimeout(() => {
      setJump((value) => value + 1);
      onChirp && onChirp();
    }, ms));
    plan(3200);
    return () => {
      jumps.forEach(window.clearTimeout);
      timers.current.forEach(window.clearTimeout);
    };
  }, []);

  if (!visible) return null;
  return (
    <div
      onClick={close}
      style={{ position: "fixed", inset: 0, zIndex: 200, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg,#bfe4ff,#eaf6ff 55%,#f5f7fb)", opacity: leaving ? 0 : 1, transition: "opacity .3s" }}
    >
      <style>{CSS}</style>
      <button
        aria-label={lang === "ru" ? "Подпрыгнуть" : "Jump"}
        onClick={(event) => {
          event.stopPropagation();
          setLeaving(false);
          setJump((value) => value + 1);
          onChirp && onChirp();
          plan(1600);
        }}
        style={{ padding: 0, border: 0, background: "none", cursor: "pointer" }}
      >
        <div key={jump} style={{ transformOrigin: "50% 100%", animation: jump ? "wiw-intro-jump 1s cubic-bezier(.35,.1,.4,1) both" : "none" }}>
          <Chick key={jump} />
        </div>
      </button>
      <div key={`shadow-${jump}`} style={{ width: 140, height: 16, marginTop: -4, borderRadius: "50%", background: "#24406e", opacity: 0.28, animation: jump ? "wiw-intro-shadow 1s both" : "none" }} />
      <div style={{ marginTop: 26, fontSize: 28, fontWeight: 800, color: "#1f3a72", animation: "wiw-intro-in .5s .3s both" }}>World in Walk</div>
      <div style={{ marginTop: 4, fontSize: 13, fontWeight: 700, color: "#5d7299", animation: "wiw-intro-in .5s .5s both" }}>{lang === "ru" ? "Шагай и открывай мир" : "Walk and discover the world"}</div>
    </div>
  );
}
