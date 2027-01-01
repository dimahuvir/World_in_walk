/** @jsxImportSource ./themed */
import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import "./styles.css";
import WeekChart from "./components/WeekChart";
import PetStage3D from "./components/PetStage3D";
import CityScene from "./components/CityScenes";
import Rest from "./components/Rest";
import Postcard from "./components/Postcards";
import DateSigns from "./components/DateSigns";
import IntroSplash from "./components/IntroSplash";
import { GoalArt, CITY_MEMORIES } from "./components/Scenes";
import { TITLES, TITLE_GROUPS, RARITY, TitleBadge } from "./components/Titles";
import PetScene, { PET_DECOR } from "./components/PetScene";
import { SEASONS, seasonFor, SeasonParticles, SeasonTop, SeasonHat } from "./components/Season";
import { setDarkMode } from "./themeColors";
import { signIn, saveScore, removeScore, loadTop, makeThumb, TOP_LIMIT } from "./leaderboard";

const WEEK_DAYS = {
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

const paths = {
  trophy: <><path d="M8 4h8v6a4 4 0 0 1-8 0V4Z"/><path d="M8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6"/></>,
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  chart: <><path d="M4 19V5M4 19h17m-14-4 3-4 3 2 5-7"/></>,
  market: <><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></>,
  gift: <><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8H8.5a2.5 2.5 0 1 1 2.5-2.5V8Zm0 0h3.5a2.5 2.5 0 1 0-2.5-2.5V8Z"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  flame: <path d="M12 22c4.5 0 7-3.2 7-7.1 0-3.2-2-5.5-4.8-7.9.2 2.2-.5 3.5-1.7 4.4.2-4.2-2.6-7.5-5.2-8.4.4 3.2-2.3 5.3-2.3 9.2C5 18.8 7.8 22 12 22Z"/>,
  shoe: <><path d="M4 17c3.4 0 4.8-1.2 6.7-4.6l1.1-2c.7-1.2 2.4-1.6 3.6-.8l5.5 3.6c1.4.9.7 3.8-1 3.8H4.8A1.8 1.8 0 0 1 4 17Z"/><path d="m11 11.5 3 1.5M8.8 14l2.6 1.5"/></>,
  feet: <><path d="M8.5 4.5c1.2 2.6 1.1 5.5-.2 8.1-.9 1.8-2.7 2.8-4 1.8-1.4-1-.9-3 .1-4.8C5.7 7.3 6 5.4 5.3 3.8c-.4-1.1.3-2.1 1.4-2.1 1 0 1.4 1.3 1.8 2.8Z"/><path d="M16.3 5.8c.8 2.8.2 5.6-1.8 7.7-1.3 1.3-3.3 1.6-4.1.2-.8-1.5.4-3.1 1.6-4.5 1.7-2 2.2-3.8 1.8-5.5-.2-1.2.8-2 1.8-1.6.8.3.6 1.9.7 3.7Z"/></>,
  route: <><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 17c3-1 2-4 4-5s3 1 4-4"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m15 9-3 3"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  battery: <><rect x="3" y="8" width="16" height="9" rx="2"/><path d="M21 11v3"/><path d="M8 11.5v2"/></>,
  heart: <><path d="M12 21s-7-4.4-9.3-9C1.2 8.8 3 5.5 6.3 5.5c2 0 3.2 1.1 3.7 2 .5-.9 1.7-2 3.7-2 3.3 0 5.1 3.3 3.6 6.5C19 16.6 12 21 12 21z"/></>,
  save: <><path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/></>,
  pencil: <><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z"/></>,
  globe: <><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 010 18 14 14 0 010-18z"/></>,
  refresh: <><path d="M3 12a9 9 0 0115.5-6.3L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 01-15.5 6.3L3 16"/><path d="M3 21v-5h5"/></>,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M4 5.5v16M8 7h8M8 11h8"/></>,
  wheel: <><circle cx="12" cy="12" r="9"/><path d="m12 3 1.8 6.2L18 12l-4.2 2.8L12 21l-1.8-6.2L6 12l4.2-2.8L12 3Z"/></>,
};

function Icon({ name, size = 22 }) {
  return (
    <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  );
}

// Цвет надетой обуви: передаётся всем логотипам в приложении
const SkinContext = createContext("none");

function WingedLogo({ walking = false, className = "", style }) {
  const skin = useContext(SkinContext);
  const filter = `${skin && skin !== "none" ? `${skin} ` : ""}drop-shadow(0 2px 2px #172d5a35)`;
  return <img className={`winged-logo ${walking ? "walking" : ""} ${className}`} style={{ ...style, filter }} src="/cards/winged-mint.png" alt="Winged sandals" />;
}

function ProgressRing({ progress, lang = "ru", walking = false }) {
  const r = 92;
  const c = 2 * Math.PI * r;
  return (
    <div className="ring-wrap">
      <svg className="progress-ring" viewBox="0 0 220 220">
        <circle className="ring-track" cx="110" cy="110" r={r} />
        <circle className="ring-value" cx="110" cy="110" r={r} strokeDasharray={c} strokeDashoffset={c - Math.min(progress, 100) / 100 * c} />
      </svg>
      <div className="ring-content">
        <span className="ring-number">{Math.round(progress)}%</span>
        <span className="ring-caption">{lang === "ru" ? "цель дня" : "daily goal"}</span>
        <WingedLogo walking={walking} className="ring-winged-logo" />
      </div>
    </div>
  );
}

function CoinWW({ size = 80 }) {
  const beads = Array.from({ length: 40 }, (_, i) => {
    const a = (i * 9 * Math.PI) / 180;
    return [50 + 45.2 * Math.cos(a), 50 + 45.2 * Math.sin(a)];
  });
  const leaves = [];
  [-1, 1].forEach((side) => {
    for (let i = 0; i < 7; i += 1) {
      const deg = 90 + side * (22 + i * 20);
      const rad = (deg * Math.PI) / 180;
      const grow = side === 1 ? deg + 90 : deg - 90;
      [[30.5, side === 1 ? -32 : 32], [35.5, side === 1 ? 32 : -32]].forEach(([r, tilt], k) => {
        leaves.push({
          key: `${side}-${i}-${k}`,
          x: 50 + r * Math.cos(rad),
          y: 50 + r * Math.sin(rad),
          rot: grow + tilt,
        });
      });
    }
  });
  return (
    <div className="coin-ww" aria-label="WW coin" style={{ width: size, height: size, flex: "none", border: 0, borderRadius: "50%", background: "none", boxShadow: "none", overflow: "visible", filter: size < 40 ? "drop-shadow(0 1px 1px rgba(5,14,40,.4))" : "drop-shadow(0 6px 6px rgba(5,14,40,.45))" }}>
      <svg viewBox="0 0 100 100" aria-hidden="true" style={{ width: "100%", height: "100%", display: "block" }}>
        <defs>
          <radialGradient id="coinFace" cx="34%" cy="28%" r="85%">
            <stop offset="0" stopColor="#fff3b8" />
            <stop offset=".35" stopColor="#f0c04a" />
            <stop offset=".75" stopColor="#c58b22" />
            <stop offset="1" stopColor="#8d5d12" />
          </radialGradient>
          <linearGradient id="coinRim" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fff0a8" />
            <stop offset=".5" stopColor="#d9a031" />
            <stop offset="1" stopColor="#7a4e0e" />
          </linearGradient>
          <radialGradient id="coinCenter" cx="40%" cy="32%" r="80%">
            <stop offset="0" stopColor="#f9dc7c" />
            <stop offset="1" stopColor="#b97f1d" />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="49" fill="url(#coinRim)" />
        <circle cx="50" cy="50" r="47.5" fill="url(#coinFace)" stroke="#6f470b" strokeWidth=".8" />
        {beads.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.35" fill="#8a5a10" opacity=".85" />
        ))}
        <circle cx="50" cy="50" r="41" fill="none" stroke="#7a4e0e" strokeWidth="1.1" />
        <circle cx="50" cy="50" r="39.6" fill="none" stroke="#ffe99a" strokeWidth=".7" opacity=".8" />
        {leaves.map((leaf) => (
          <ellipse key={leaf.key} cx={leaf.x} cy={leaf.y} rx="4.4" ry="1.9" transform={`rotate(${leaf.rot} ${leaf.x} ${leaf.y})`} fill="#8a5a10" stroke="#ffe08a" strokeWidth=".35" />
        ))}
        <circle cx="50" cy="50" r="24" fill="url(#coinCenter)" stroke="#6f470b" strokeWidth="1" />
        <circle cx="50" cy="50" r="21.5" fill="none" stroke="#fff0a8" strokeWidth=".6" opacity=".8" />
        <text x="50.8" y="57.6" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="20" fontWeight="900" fill="#fff0a8" opacity=".75" letterSpacing="-1.5">WW</text>
        <text x="50" y="56.8" textAnchor="middle" fontFamily="Georgia, 'Times New Roman', serif" fontSize="20" fontWeight="900" fill="#5e3a08" letterSpacing="-1.5">WW</text>
        <path d="M44.5 33l2.4 2 3.1-2.7 3.1 2.7 2.4-2-1.2 4h-8.6z" fill="#6f470b" />
        <path d="M12 22C24 8 38 4 50 4" fill="none" stroke="#fff6c8" strokeWidth="2.2" strokeLinecap="round" opacity=".55" />
      </svg>
    </div>
  );
}

function SneakerPair({ walking, variant = "" }) {
  return (
    <div className={`sneaker-pair ${walking ? "walking" : ""} ${variant ? `sneaker-${variant}` : ""}`} aria-label="Two sneakers">
      <svg className="sneaker sneaker-one" viewBox="0 0 44 32">
        <path d="M8 5c4 1 7 7 12 12l15 4c3 1 4 5 0 6H8c-5 0-7-4-4-7l7-6-3-7c-1-2-1-3 0-2Z" fill="#f8fbff" />
        <path d="m16 16 8 4M21 20l6 2" stroke="#7198d7" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 26h29" stroke="#c8f467" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <svg className="sneaker sneaker-two" viewBox="0 0 44 32">
        <path d="M8 5c4 1 7 7 12 12l15 4c3 1 4 5 0 6H8c-5 0-7-4-4-7l7-6-3-7c-1-2-1-3 0-2Z" fill="#eef4ff" />
        <path d="m16 16 8 4M21 20l6 2" stroke="#7198d7" strokeWidth="2" strokeLinecap="round" />
        <path d="M5 26h29" stroke="#c8f467" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

// Слоганы на главном экране: для каждого диапазона шагов по 3 разных.
// Какой из трёх показать, зависит от прогресса внутри диапазона (первая, вторая или последняя треть).
const SLOGANS = [
  { from: 0, items: [
    ["Двигайся в своём ритме", "Move at your own pace"],
    ["Каждый шаг — это начало", "Every step is a start"],
    ["Разогрей ноги, день ждёт", "Warm up, the day awaits"],
  ] },
  { from: 1000, items: [
    ["Ты уже в движении", "You're already moving"],
    ["Хороший темп — так держать", "Nice pace — keep it up"],
    ["Шаг за шагом к цели", "Step by step to the goal"],
  ] },
  { from: 3000, items: [
    ["Ты набираешь ход", "You're picking up speed"],
    ["Ноги в ритме, голова свободна", "Legs in rhythm, mind free"],
    ["Отличный день для прогулки", "A great day for a walk"],
  ] },
  { from: 5000, items: [
    ["Отличный темп, продолжай", "Great tempo, keep going"],
    ["Ты в потоке — не сбавляй", "You're in the flow"],
    ["Ещё немного — и разгон", "A bit more and you fly"],
  ] },
  { from: 7000, items: [
    ["Ты сегодня в форме", "You're in great shape today"],
    ["Сила в каждом шаге", "Strength in every step"],
    ["Тебя уже не остановить", "You're unstoppable"],
  ] },
  { from: 9000, items: [
    ["Финишная прямая близко", "The finish line is near"],
    ["Цель уже видно", "The goal is in sight"],
    ["Давай, ещё чуть-чуть", "Come on, just a little more"],
  ] },
  { from: 12000, items: [
    ["Ты сегодня чемпион", "You're a champion today"],
    ["Вот это шагов!", "That's a lot of steps!"],
    ["Легенда ходьбы", "A walking legend"],
  ] },
  { from: 15000, items: [
    ["Крылья на ногах", "Wings on your feet"],
    ["Рекордный день", "A record-breaking day"],
    ["Ты просто машина", "You're a machine"],
  ] },
];

function sloganFor(steps, lang) {
  const value = Math.max(0, Number(steps) || 0);
  let index = 0;
  SLOGANS.forEach((range, i) => {
    if (value >= range.from) index = i;
  });
  const start = SLOGANS[index].from;
  const end = SLOGANS[index + 1] ? SLOGANS[index + 1].from : start + 3000;
  const part = Math.min(2, Math.floor(((value - start) / (end - start)) * 3));
  return SLOGANS[index].items[part][lang === "ru" ? 0 : 1];
}

function dayKeyOf(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

// ---------- Звуки и вибрация ----------
// Звуки синтезируются прямо в приложении (файлов не нужно). Включаются и выключаются в профиле.
let audioContext = null;
let soundEnabled = true;
let vibrationEnabled = true;

function setFeedback(sound, vibration) {
  soundEnabled = sound;
  vibrationEnabled = vibration;
}

function ensureAudio() {
  try {
    if (!audioContext) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioContext = new Ctx();
    }
    if (audioContext && audioContext.state === "suspended") audioContext.resume();
  } catch (error) {
    /* звук недоступен */
  }
  return audioContext;
}

function tone(frequency, start, duration, type = "sine", volume = 0.09) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const begin = ctx.currentTime + start;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, begin);
  gain.gain.setValueAtTime(0.0001, begin);
  gain.gain.exponentialRampToValueAtTime(volume, begin + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, begin + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(begin);
  oscillator.stop(begin + duration + 0.03);
}

// скользящий тон (чирикание): частота плавно меняется от from к to
function glide(from, to, start, duration, type = "sine", volume = 0.08) {
  const ctx = ensureAudio();
  if (!ctx) return;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  const begin = ctx.currentTime + start;
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(from, begin);
  oscillator.frequency.exponentialRampToValueAtTime(to, begin + duration);
  gain.gain.setValueAtTime(0.0001, begin);
  gain.gain.exponentialRampToValueAtTime(volume, begin + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, begin + duration);
  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(begin);
  oscillator.stop(begin + duration + 0.03);
}

// Звуки питомца: чем больше нажатий подряд, тем богаче звук
function playPetSound(level) {
  if (!soundEnabled) return;
  if (level <= 1) glide(1900, 2700, 0, 0.1);
  else if (level === 2) { glide(2100, 3000, 0, 0.08); glide(2500, 3400, 0.11, 0.1); }
  else if (level === 3) [0, 0.1, 0.2].forEach((t, i) => glide(2000 + i * 350, 2800 + i * 400, t, 0.08));
  else if (level === 4) for (let i = 0; i < 7; i += 1) glide(i % 2 ? 3100 : 2400, i % 2 ? 2500 : 3200, i * 0.06, 0.06, "triangle", 0.07);
  else if (level === 5) [[1047, 0], [1319, 0.1], [1568, 0.2], [2093, 0.3]].forEach(([f, t]) => glide(f, f * 1.12, t, 0.14, "triangle", 0.08));
  else {
    [[1047, 0], [1319, 0.09], [1568, 0.18], [2093, 0.27], [2637, 0.38]].forEach(([f, t]) => glide(f, f * 1.1, t, 0.16, "triangle", 0.085));
    glide(3000, 4200, 0.55, 0.22, "sine", 0.06);
  }
}

const SOUND_PATTERNS = {
  tick: [[1500, 0, 0.025, "square", 0.025]],
  coin: [[988, 0, 0.07, "square", 0.05], [1319, 0.07, 0.2, "square", 0.05]],
  reward: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.32]],
  win: [[659, 0, 0.1], [880, 0.09, 0.22]],
  winRare: [[659, 0, 0.1], [880, 0.09, 0.1], [1109, 0.18, 0.28]],
  winEpic: [[523, 0, 0.1], [659, 0.09, 0.1], [784, 0.18, 0.1], [1047, 0.27, 0.12], [1319, 0.4, 0.4]],
};

function playSound(kind) {
  if (!soundEnabled) return;
  (SOUND_PATTERNS[kind] || []).forEach(([frequency, start, duration, type, volume]) => tone(frequency, start, duration, type, volume));
}

function buzz(pattern) {
  if (!vibrationEnabled) return;
  try {
    if (navigator.vibrate) navigator.vibrate(pattern);
  } catch (error) {
    /* вибрация недоступна */
  }
}

function localDay() {
  return dayKeyOf(new Date());
}

// Шаги без бонусов колеса: именно они идут в рекорды, серии, задания и карточки
function realStepsFor(day, total) {
  const bonus = readJson("wiw_bonus_steps", { day: "", value: 0 });
  return bonus.day === day ? Math.max(0, total - bonus.value) : total;
}

function addDays(key, amount) {
  const [y, m, d] = key.split("-").map(Number);
  return dayKeyOf(new Date(y, m - 1, d + amount));
}

function readJson(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

// Точка на скруглённом квадрате вокруг аватара (для венков и цветов)
function framePoint(t, size = 88, radius = 30) {
  const straight = size - 2 * radius;
  const arc = (Math.PI * radius) / 2;
  const half = size / 2;
  const segments = [
    { len: straight / 2, line: true, x: 50, y: 50 - half, dx: 1, dy: 0 },
    { len: arc, cx: 50 + straight / 2, cy: 50 - straight / 2, a0: -90 },
    { len: straight, line: true, x: 50 + half, y: 50 - straight / 2, dx: 0, dy: 1 },
    { len: arc, cx: 50 + straight / 2, cy: 50 + straight / 2, a0: 0 },
    { len: straight, line: true, x: 50 + straight / 2, y: 50 + half, dx: -1, dy: 0 },
    { len: arc, cx: 50 - straight / 2, cy: 50 + straight / 2, a0: 90 },
    { len: straight, line: true, x: 50 - half, y: 50 + straight / 2, dx: 0, dy: -1 },
    { len: arc, cx: 50 - straight / 2, cy: 50 - straight / 2, a0: 180 },
    { len: straight / 2, line: true, x: 50 - straight / 2, y: 50 - half, dx: 1, dy: 0 },
  ];
  const total = segments.reduce((sum, item) => sum + item.len, 0);
  let distance = (((t % 1) + 1) % 1) * total;
  for (const item of segments) {
    if (distance <= item.len) {
      if (item.line) {
        return { x: item.x + item.dx * distance, y: item.y + item.dy * distance, tx: item.dx, ty: item.dy, nx: item.dy, ny: -item.dx };
      }
      const angle = ((item.a0 + (distance / radius) * (180 / Math.PI)) * Math.PI) / 180;
      return { x: item.cx + radius * Math.cos(angle), y: item.cy + radius * Math.sin(angle), tx: -Math.sin(angle), ty: Math.cos(angle), nx: Math.cos(angle), ny: Math.sin(angle) };
    }
    distance -= item.len;
  }
  return { x: 50, y: 6, tx: 1, ty: 0, nx: 0, ny: -1 };
}

// Питомец «Вингс»: растёт от суммарных шагов (стадии 0–4), настроение зависит от активности сегодня.
// Он живой: дышит, моргает, смотрит по сторонам, машет крыльями; когда ты идёшь — переваливается и семенит.
const PET_BODY = ["#fff4dc", "#ffe27a", "#ffc94a", "#f6a53b", "#ffd23f"];

// Маленькое кольцо-показатель (км и калории рядом с числом шагов)
function MiniRing({ value, label, progress, color, size = 46 }) {
  const r = 19;
  const c = 2 * Math.PI * r;
  return (
    <span style={{ position: "relative", flex: "none", width: size, height: size, display: "inline-block" }}>
      <svg viewBox="0 0 46 46" width={size} height={size} aria-hidden="true" style={{ display: "block", transform: "rotate(-90deg)" }}>
        <circle cx="23" cy="23" r={r} fill="none" stroke="rgba(255,255,255,.2)" strokeWidth="4" />
        <circle cx="23" cy="23" r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(1, Math.max(0.02, progress)))} style={{ transition: "stroke-dashoffset .6s" }} />
      </svg>
      <span style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", lineHeight: 1.05, color: "#ffffff" }}>
        <b style={{ fontSize: 11, fontWeight: 800 }}>{value}</b>
        <small style={{ margin: 0, fontSize: 7.5, fontWeight: 700, color: "#bac6df" }}>{label}</small>
      </span>
    </span>
  );
}

const shadeHex = (hex, amount) => {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c) => Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  const r = mix((n >> 16) & 255);
  const g = mix((n >> 8) & 255);
  const b = mix(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
};

// Объём: несколько тёмных «срезов» позади питомца + плавное покачивание, поэтому при повороте видно толщину
function Pet3D({ stage = 1, size = 80, sway = true, children }) {
  const s = Math.max(0, Math.min(4, stage));
  const r = [0, 22, 25, 28, 30][s];
  const cy = 62 - (s >= 3 ? 2 : 0);
  const depth = 0.26 * size;
  const count = 16;
  // купол из срезов: чем глубже, тем меньше радиус (как половинка шара) и темнее цвет — сбоку виден круглый бок, а не стопка кругов
  const slices = Array.from({ length: count }, (_, i) => {
    const t = (i + 1) / (count + 1);
    return { z: -t * depth, k: Math.sqrt(1 - t * t), color: shadeHex(s === 0 ? "#f1dfb4" : PET_BODY[s], -0.04 - 0.3 * t) };
  });
  return (
    <span className="pet-anim" style={{ display: "block", position: "relative", width: size, height: size, transformStyle: "preserve-3d", animation: sway ? "wiw-sway 7s ease-in-out infinite" : undefined }}>
      {slices.map((slice, i) => (
        <svg key={i} viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, overflow: "visible", transform: `translateZ(${slice.z.toFixed(1)}px)` }}>
          {s === 0
            ? <g transform={`translate(50 56) scale(${slice.k.toFixed(3)}) translate(-50 -56)`}><path d="M50 12C68 12 79 44 79 62c0 17-12 28-29 28S21 79 21 62C21 44 32 12 50 12z" fill={slice.color} /></g>
            : <ellipse cx="50" cy={cy} rx={r * slice.k} ry={r * 1.02 * slice.k} fill={slice.color} />}
        </svg>
      ))}
      <span style={{ display: "block", position: "relative", transform: "translateZ(0.5px)" }}>{children}</span>
    </span>
  );
}

function PetArt({ stage = 1, mood = "normal", size = 80, alive = true, active = false, outfit = 0 }) {
  const s = Math.max(0, Math.min(4, stage));
  const parts = [];
  const move = (name, seconds, extra = "") => (alive ? { transformBox: "fill-box", transformOrigin: "50% 100%", animation: `${name} ${seconds}s ${extra || "ease-in-out"} infinite` } : {});
  const moveAt = (name, seconds, origin, extra = "") => (alive ? { transformBox: "fill-box", transformOrigin: origin, animation: `${name} ${seconds}s ${extra || "ease-in-out"} infinite` } : {});
  parts.push(<ellipse key="shadow" cx="50" cy="92" rx={s === 0 ? 20 : 15 + s * 2} ry="3.6" fill="rgba(20,30,60,.16)" style={alive && active ? moveAt("wiw-shadow", 0.5, "50% 50%") : undefined} />);

  const baseC = PET_BODY[s];
  parts.push(
    <defs key="shade">
      <radialGradient id={`pb${s}`} cx=".34" cy=".28" r=".85">
        <stop offset="0" stopColor={shadeHex(baseC, 0.55)} />
        <stop offset=".45" stopColor={baseC} />
        <stop offset="1" stopColor={shadeHex(baseC, -0.3)} />
      </radialGradient>
      <radialGradient id={`pl${s}`} cx=".4" cy=".3" r=".9">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor={shadeHex(s === 4 ? "#fff9e0" : "#fff3c9", -0.12)} />
      </radialGradient>
      <linearGradient id={`pw${s}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor={shadeHex(s === 4 ? "#ffb81f" : s === 3 ? "#e8902a" : "#f3b73e", 0.35)} />
        <stop offset="1" stopColor={shadeHex(s === 4 ? "#ffb81f" : s === 3 ? "#e8902a" : "#f3b73e", -0.18)} />
      </linearGradient>
    </defs>
  );
  if (s === 0) {
    const eggBody = [];
    eggBody.push(<path key="egg" d="M50 12C68 12 79 44 79 62c0 17-12 28-29 28S21 79 21 62C21 44 32 12 50 12z" fill={`url(#pb0)`} stroke="#e0c99a" strokeWidth="1.6" />);
    [[40, 46, 4.5], [58, 58, 5.5], [44, 72, 4], [62, 40, 3.2], [34, 62, 3]].forEach(([x, y, r], i) => eggBody.push(<circle key={`spot${i}`} cx={x} cy={y} r={r} fill="#f1cf8f" />));
    eggBody.push(<path key="shine" d="M36 36c2-8 7-13 12-15" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".85" />);
    if (mood === "happy" || mood === "good" || active) eggBody.push(<path key="crack" d="M38 56l6 5 5-6 6 6 5-5" fill="none" stroke="#c9a867" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />);
    parts.push(
      <g key="eggwrap" className="pet-anim" style={mood === "sleepy" ? undefined : move(active ? "wiw-wobble-fast" : "wiw-wobble", active ? 0.45 : 3.4)}>
        {eggBody}
      </g>
    );
    if (mood === "sleepy") parts.push(<text key="z" x="66" y="26" fontSize="14" fontWeight="800" fill="#8da3c7" className="pet-anim" style={alive ? { animation: "wiw-zfloat 3s ease-in-out infinite" } : undefined}>z</text>);
  } else {
    const r = [0, 22, 25, 28, 30][s];
    const cy = 62 - (s >= 3 ? 2 : 0);
    const wing = [0, [7, 11], [9, 14], [13, 20], [16, 24]][s];
    const wingColor = s === 4 ? "#ffb81f" : s === 3 ? "#e8902a" : "#f3b73e";
    const sleepy = mood === "sleepy";
    const flapSpeed = active ? 0.32 : mood === "happy" ? 0.9 : 2.8;
    if (s === 4) {
      parts.push(<ellipse key="halo" cx="50" cy={cy - r - 7} rx="13" ry="4" fill="none" stroke="#ffe27a" strokeWidth="2.6" className="pet-anim" style={alive ? { animation: "wiw-twinkle 2.4s ease-in-out infinite" } : undefined} />);
      [[18, 28], [84, 34], [14, 62], [88, 66]].forEach(([x, y], i) => parts.push(<path key={`sp${i}`} d={`M${x} ${y - 4}l1.4 2.6 2.6 1.4-2.6 1.4L${x} ${y + 4}l-1.4-2.6-2.6-1.4 2.6-1.4z`} fill="#fff3a6" className="pet-anim" style={alive ? { animation: `wiw-twinkle ${1.8 + i * 0.4}s ease-in-out ${i * 0.3}s infinite` } : undefined} />));
    }
    // тело целиком: качается при ходьбе, дышит в покое
    const body = [];
    [[-1, -22], [1, 22]].forEach(([side, rot]) => {
      const x = 50 + side * (r - 1);
      const flap = (
        <g key={`wg${side}`} className="pet-anim" style={sleepy ? undefined : moveAt(side < 0 ? "wiw-flap-l" : "wiw-flap-r", flapSpeed, side < 0 ? "90% 20%" : "10% 20%")}>
          <ellipse cx={x} cy={cy + 2} rx={wing[0]} ry={wing[1]} fill={`url(#pw${s})`} transform={`rotate(${rot} ${x} ${cy + 2})`} />
          {s >= 3 && <ellipse cx={x + side * 3} cy={cy + 9} rx={wing[0] - 3} ry={wing[1] - 6} fill={s === 4 ? "#ffd23f" : "#f3b73e"} transform={`rotate(${rot * 1.6} ${x + side * 3} ${cy + 9})`} />}
        </g>
      );
      body.push(flap);
    });
    [-1, 1].forEach((side) => {
      // крылатые кроссовки на лапках: носок смотрит наружу, на пятке маленькое крылышко
      const gx = 50 + side * 11;
      const gy = cy + r - 2;
      const foot = (
        <g key={`ft${side}`} className="pet-anim" style={active ? { transformBox: "fill-box", transformOrigin: "50% 100%", animation: `wiw-step 0.36s ease-in-out ${side < 0 ? 0 : 0.18}s infinite` } : undefined}>
          <g transform={`translate(${gx} ${gy}) scale(${side < 0 ? 1 : -1} 1)`}>
            <path d="M0 -2v5" stroke="#ff9a3c" strokeWidth="2.6" strokeLinecap="round" />
            <path d="M4 3.5c3-1 6-5 8-8c-1 5-3 7-6 9z" fill="#ffffff" stroke="#2b3347" strokeWidth=".6" strokeLinejoin="round" />
            <path d="M-7.5 8.2Q-7.5 3.6 -3 3.2L2.6 3.2Q5.8 3.4 6 8.2Z" fill="#ffffff" stroke="#2b3347" strokeWidth=".8" strokeLinejoin="round" />
            <path d="M-6.4 6.6L-1 5.4" stroke="#6b91dc" strokeWidth="1.5" strokeLinecap="round" />
            <rect x="-8" y="7.6" width="14.4" height="2.6" rx="1.3" fill="#c8f467" stroke="#2b3347" strokeWidth=".6" />
          </g>
        </g>
      );
      body.push(foot);
    });
    body.push(<ellipse key="body" cx="50" cy={cy} rx={r} ry={r * 1.02} fill={`url(#pb${s})`} />);
    body.push(<ellipse key="spec" cx={50 - r * 0.38} cy={cy - r * 0.55} rx={r * 0.3} ry={r * 0.16} fill="#ffffff" opacity=".5" transform={`rotate(-28 ${50 - r * 0.38} ${cy - r * 0.55})`} />);
    body.push(<ellipse key="belly" cx="50" cy={cy + r * 0.28} rx={r * 0.6} ry={r * 0.62} fill={`url(#pl${s})`} />);
    const capOn = outfit >= 2;
    // шарфик: растёт вместе с птенцом, меняет цвет
    if (s >= 2) {
      const scarf = ["", "", "#4fc36d", "#ff6b6b", "#8b5cf6"][s];
      const sy = cy + r * 0.4;
      body.push(<path key="scarf" d={`M${50 - r * 0.8} ${sy - 1} Q50 ${sy + r * 0.3} ${50 + r * 0.8} ${sy - 1}`} fill="none" stroke={scarf} strokeWidth={5 + s * 0.4} strokeLinecap="round" />);
      body.push(
        <g key="scarftail" className="pet-anim" style={alive ? moveAt("wiw-tuft", active ? 0.5 : 1.8, "0% 0%") : undefined}>
          <path d={`M${50 + r * 0.55} ${sy + 3} l${5 + s} ${9 + s} l-6 -1 l-3 -4z`} fill={scarf} stroke="rgba(0,0,0,.12)" strokeWidth=".6" />
        </g>
      );
    }
    if (s >= 2 && !capOn) {
      body.push(<ellipse key="tuft0" cx="50" cy={cy - r - 1} rx="3" ry="7" fill={PET_BODY[s]} className="pet-anim" style={alive ? moveAt("wiw-tuft", 3.2, "50% 100%") : undefined} />);
      if (s >= 3) {
        body.push(<ellipse key="tuft1" cx="44" cy={cy - r + 1} rx="2.6" ry="6" fill={PET_BODY[s]} transform={`rotate(-28 44 ${cy - r + 1})`} />);
        body.push(<ellipse key="tuft2" cx="56" cy={cy - r + 1} rx="2.6" ry="6" fill={PET_BODY[s]} transform={`rotate(28 56 ${cy - r + 1})`} />);
      }
    }
    if (s === 4 && !capOn) body.push(<path key="crown" d={`M41 ${cy - r + 2}l2-9 5 5 2-8 2 8 5-5 2 9z`} fill="#ffcf3a" stroke="#c4871a" strokeWidth="1" strokeLinejoin="round" />);
    // лицо
    const ex = r * 0.38;
    const ey = cy - r * 0.18;
    const eyes = [];
    if (mood === "happy" || mood === "good") {
      [-1, 1].forEach((side) => eyes.push(<path key={`e${side}`} d={`M${50 + side * ex - 4} ${ey + 1}q4-6 8 0`} fill="none" stroke="#2b3347" strokeWidth="2.4" strokeLinecap="round" />));
      [-1, 1].forEach((side) => eyes.push(<circle key={`b${side}`} cx={50 + side * (ex + 6)} cy={ey + 8} r="3.4" fill="#ff8fa3" opacity=".55" />));
    } else if (sleepy) {
      [-1, 1].forEach((side) => eyes.push(<path key={`e${side}`} d={`M${50 + side * ex - 4} ${ey}h8`} stroke="#2b3347" strokeWidth="2.4" strokeLinecap="round" />));
    } else {
      const open = [];
      [-1, 1].forEach((side) => {
        open.push(<circle key={`e${side}`} cx={50 + side * ex} cy={ey} r="4.4" fill="#fff" />);
        open.push(
          <circle key={`p${side}`} cx={50 + side * ex + (mood === "sad" ? 0 : 0.6)} cy={ey + (mood === "sad" ? 1.4 : 0.4)} r="2.6" fill="#2b3347" className="pet-anim" style={alive ? { animation: "wiw-look 7s ease-in-out infinite" } : undefined} />
        );
      });
      eyes.push(<g key="blink" className="pet-anim" style={alive ? moveAt("wiw-blink", 4.8, "50% 50%", "linear") : undefined}>{open}</g>);
      [-1, 1].forEach((side) => {
        if (mood === "sad") eyes.push(<path key={`br${side}`} d={`M${50 + side * ex - side * 5} ${ey - 7}l${side * 9} 3`} stroke="#2b3347" strokeWidth="1.8" strokeLinecap="round" />);
      });
      if (mood === "sad") eyes.push(<path key="tear" d={`M${50 - ex - 2} ${ey + 6}c-2 4-2 6 0 7 2-1 2-3 0-7z`} fill="#7ec4f5" className="pet-anim" style={alive ? { animation: "wiw-tear 2.6s ease-in infinite" } : undefined} />);
    }
    body.push(...eyes);
    body.push(<path key="beak" d={`M46.5 ${cy - 0.5}h7l-3.5 5z`} fill="#ff9a3c" stroke="#e57b1f" strokeWidth=".6" strokeLinejoin="round" className="pet-anim" style={alive && mood === "happy" ? moveAt("wiw-chirp", 1.3, "50% 0%") : undefined} />);
    // наряд дня: меняется по ходу шагов
    const hy = cy - r * 0.55;
    const hw = r * 0.83;
    if (outfit === 1) {
      body.push(<path key="band" d={`M${50 - hw} ${hy} Q50 ${hy + 5} ${50 + hw} ${hy}`} fill="none" stroke="#ff5a5f" strokeWidth="3.6" strokeLinecap="round" />);
      body.push(
        <g key="bandtail" className="pet-anim" style={alive ? moveAt("wiw-tuft", active ? 0.4 : 1.6, "0% 50%") : undefined}>
          <path d={`M${50 + hw} ${hy} l7 -3 l-1 5 l6 1 l-8 3z`} fill="#ff5a5f" />
        </g>
      );
    }
    if (capOn) {
      const cw = r * 0.82;
      const cyc = cy - r * 0.55 - 1;
      body.push(<path key="cap" d={`M${50 - cw} ${cyc} C${50 - cw} ${cyc - r * 1.05} ${50 + cw} ${cyc - r * 1.05} ${50 + cw} ${cyc}Z`} fill="#3a66d4" stroke="#27479b" strokeWidth=".8" />);
      body.push(<path key="capstripe" d={`M50 ${cyc - r * 0.72} V${cyc}`} stroke="#ffffff" strokeWidth="2.2" opacity=".85" />);
      body.push(<circle key="capbtn" cx="50" cy={cyc - r * 0.74} r="2" fill="#ffd23f" />);
      body.push(<ellipse key="visor" cx="50" cy={cyc + 1.5} rx={cw + 4} ry="3.4" fill="#27479b" />);
    }
    if (outfit >= 3) {
      const gy = ey;
      [-1, 1].forEach((side) => body.push(<rect key={`gl${side}`} x={50 + side * ex - 5.8} y={gy - 4.2} width="11.6" height="8.4" rx="3.4" fill="#1d2735" opacity=".94" />));
      body.push(<path key="glb" d={`M${50 - ex + 5.8} ${gy - 1}h${2 * ex - 11.6}`} stroke="#1d2735" strokeWidth="1.6" />);
      [-1, 1].forEach((side) => body.push(<path key={`gg${side}`} d={`M${50 + side * ex - 3.6} ${gy - 2.4}l2.4 0`} stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" opacity=".8" />));
    }
    if (outfit >= 4) {
      const my = cy + r * 0.62;
      body.push(<path key="rib" d={`M${50 - 5} ${cy + r * 0.45}L50 ${my}L${50 + 5} ${cy + r * 0.45}`} fill="none" stroke="#e0245e" strokeWidth="2.2" />);
      body.push(<circle key="med" cx="50" cy={my + 3} r="5" fill="#ffd23f" stroke="#c4871a" strokeWidth="1" />);
      body.push(<path key="medstar" d={`M50 ${my + 0.2}l1 2 2.2.3-1.6 1.5.4 2.2-2-1-2 1 .4-2.2-1.6-1.5 2.2-.3z`} fill="#fff" />);
    }
    // за спиной: рюкзак (с 3 стадии) и плащ героя (4 стадия)
    if (s >= 3) body.unshift(<ellipse key="pack" cx={50 + r * 0.92} cy={cy + r * 0.3} rx="6.5" ry="9.5" fill="#a0612f" stroke="#7a4520" strokeWidth=".8" />);
    if (s === 4) body.unshift(<path key="cape" d={`M${50 - r * 0.75} ${cy - r * 0.2} L${50 - r * 1.25} ${cy + r * 1.05} Q50 ${cy + r * 1.3} ${50 + r * 1.25} ${cy + r * 1.05} L${50 + r * 0.75} ${cy - r * 0.2}Z`} fill="#d9355f" stroke="#a31f45" strokeWidth=".8" />);
    const bodyAnim = !alive ? undefined : active
      ? moveAt("wiw-waddle", 0.5, "50% 100%")
      : sleepy ? moveAt("wiw-breathe-slow", 4.6, "50% 100%")
      : mood === "happy" ? moveAt("wiw-hop-small", 1.2, "50% 100%", "ease-out")
      : mood === "sad" ? moveAt("wiw-droop", 4.2, "50% 100%")
      : moveAt("wiw-breathe", 3, "50% 100%");
    parts.push(<g key="bird" className="pet-anim" style={alive && !active && !sleepy && mood !== "happy" ? moveAt("wiw-tilt", 9, "50% 100%") : undefined}><g className="pet-anim" style={bodyAnim}>{body}</g></g>);
    if (sleepy) parts.push(<text key="z" x={50 + r * 0.7} y={cy - r + 4} fontSize="13" fontWeight="800" fill="#8da3c7" className="pet-anim" style={alive ? { animation: "wiw-zfloat 3s ease-in-out infinite" } : undefined}>z</text>);
    if (alive && (mood === "happy") && !active) {
      [[28, 30, 0], [72, 26, 1.2]].forEach(([x, y, delay], i) => parts.push(<text key={`h${i}`} x={x} y={y} fontSize="11" className="pet-anim" style={{ animation: `wiw-heart 2.6s ease-out ${delay}s infinite`, opacity: 0 }}>❤</text>));
    }
  }
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {parts}
    </svg>
  );
}

// Стадии питомца: растёт от суммарных реальных шагов
const PET_STAGES = [
  { steps: 0, name: ["Яйцо", "Egg"], coins: 0 },
  { steps: 10000, name: ["Птенец", "Chick"], coins: 15 },
  { steps: 50000, name: ["Подросток", "Teen"], coins: 40 },
  { steps: 100000, name: ["Взрослая птица", "Grown bird"], coins: 100 },
  { steps: 200000, name: ["Легенда", "Legend"], coins: 250 },
];

// Значки титулов (рисованные)


// Рисованные рамки вокруг аватара: лавр, дуб, цветы, розы, крылья
function FrameArt({ art }) {
  if (!art) return null;
  const factor = art === "wings" ? 1.5 : 1.32;
  const offset = -((factor - 1) / 2) * 100;
  const parts = [];

  if (art === "laurel" || art === "oak") {
    const colors = art === "laurel" ? ["#dcaa30", "#f7d66f", "#7a5410"] : ["#4d8a3a", "#86bf5e", "#2b5420"];
    const count = 24;
    for (let i = 0; i < count; i += 1) {
      const t = 0.045 + (i / (count - 1)) * 0.91;
      const p = framePoint(t);
      const dir = t < 0.5 ? -1 : 1;           // листья растут снизу вверх по обеим сторонам
      const gx = p.tx * dir;
      const gy = p.ty * dir;
      const base = (Math.atan2(gy, gx) * 180) / Math.PI;
      const sign = gx * p.ny - gy * p.nx > 0 ? 1 : -1;
      [[1.7, base + sign * 38, colors[0]], [-1.3, base - sign * 38, colors[1]]].forEach(([shift, rot, fill], k) => {
        const x = p.x + p.nx * shift;
        const y = p.y + p.ny * shift;
        parts.push(<ellipse key={`l${i}-${k}`} cx={x} cy={y} rx="5.2" ry="2.3" fill={fill} stroke={colors[2]} strokeWidth=".45" transform={`rotate(${rot} ${x} ${y})`} />);
      });
      if (art === "oak" && i % 6 === 3) {
        const x = p.x + p.nx * 5;
        const y = p.y + p.ny * 5;
        parts.push(<circle key={`a${i}`} cx={x} cy={y} r="2.5" fill="#a0702f" stroke="#5b3a17" strokeWidth=".5" />);
        parts.push(<circle key={`c${i}`} cx={x + p.nx * 0.9} cy={y + p.ny * 0.9} r="1.7" fill="#5b3a17" />);
      }
    }
    const knot = framePoint(0.5);
    parts.push(<circle key="knot" cx={knot.x} cy={knot.y + 1} r="2.6" fill="#c0392b" stroke="#7a1f16" strokeWidth=".5" />);
    parts.push(<path key="tail1" d={`M${knot.x} ${knot.y + 2} l-4 5 l2.2 -.3 z`} fill="#c0392b" />);
    parts.push(<path key="tail2" d={`M${knot.x} ${knot.y + 2} l4 5 l-2.2 -.3 z`} fill="#c0392b" />);
  }

  if (typeof art === "string" && art.startsWith("emoji:")) {
    const icons = art.slice(6).split(",");
    const count = 18;
    for (let i = 0; i < count; i += 1) {
      const p = framePoint((i + 0.5) / count);
      parts.push(
        <text key={`em${i}`} x={p.x + p.nx * 1.2} y={p.y + p.ny * 1.2} fontSize={i % 2 ? 8 : 10} textAnchor="middle" dominantBaseline="central">
          {icons[i % icons.length]}
        </text>
      );
    }
  }

  if (art === "flowers") {
    const petals = ["#ff9ebb", "#ffffff", "#ffc7a6", "#f5a6e6"];
    const count = 16;
    for (let i = 0; i < count; i += 1) {
      const p = framePoint((i + 0.5) / count);
      const q = framePoint((i + 1) / count);
      const rot = (Math.atan2(q.ty, q.tx) * 180) / Math.PI;
      parts.push(<ellipse key={`leaf${i}`} cx={q.x} cy={q.y} rx="4.6" ry="1.9" fill="#5fae5a" stroke="#357a34" strokeWidth=".4" transform={`rotate(${rot + 40} ${q.x} ${q.y})`} />);
      parts.push(
        <g key={`f${i}`} transform={`translate(${p.x} ${p.y}) rotate(${i * 19})`}>
          {[0, 1, 2, 3, 4].map((k) => (
            <circle key={k} cx={3 * Math.cos((k * 72 * Math.PI) / 180)} cy={3 * Math.sin((k * 72 * Math.PI) / 180)} r="2.6" fill={petals[i % petals.length]} stroke="#e07a9a" strokeWidth=".3" />
          ))}
          <circle r="1.7" fill="#ffd23f" stroke="#d99a00" strokeWidth=".3" />
        </g>
      );
    }
  }

  if (art === "roses") {
    const tones = [["#d63a55", "#f06a82", "#9c1f3a"], ["#e9608a", "#f6a0b8", "#b03760"]];
    const count = 13;
    for (let i = 0; i < count; i += 1) {
      const p = framePoint((i + 0.5) / count);
      const q = framePoint((i + 1) / count);
      const rot = (Math.atan2(q.ty, q.tx) * 180) / Math.PI;
      parts.push(<ellipse key={`lf${i}`} cx={q.x} cy={q.y} rx="5.2" ry="2.1" fill="#4f9a4a" stroke="#2e6b2c" strokeWidth=".4" transform={`rotate(${rot + 35} ${q.x} ${q.y})`} />);
      const [outer, mid, dark] = tones[i % 2];
      parts.push(
        <g key={`r${i}`} transform={`translate(${p.x} ${p.y})`}>
          <circle r="4.8" fill={outer} stroke={dark} strokeWidth=".5" />
          <circle r="3.2" fill={mid} stroke={dark} strokeWidth=".35" />
          <circle r="1.7" fill={outer} stroke={dark} strokeWidth=".35" />
          <path d="M-1.6 0.2c.8-1.4 2.4-1.4 3.2 0" fill="none" stroke={dark} strokeWidth=".4" />
        </g>
      );
    }
  }

  if (art === "wings") {
    // перья растут от плеча вверх-наружу; правое крыло — зеркальное отражение левого
    const feather = "M0 0 C 5 -4 17 -4 24 0 C 17 4 5 4 0 0 Z";
    const angles = [252, 232, 212, 192, 172];
    const scales = [0.72, 0.92, 1, 0.9, 0.7];
    [[1, 19, 50], [-1, 81, 50]].forEach(([side, rootX, rootY]) => {
      angles.forEach((angle, i) => {
        const a = side === 1 ? angle : 180 - angle;
        parts.push(<path key={`w${side}-${i}`} d={feather} fill="#ffffff" stroke="#d9b24f" strokeWidth=".6" transform={`translate(${rootX} ${rootY + i * 1.3 - 3}) rotate(${a}) scale(${scales[i]})`} />);
      });
      angles.slice(1, 4).forEach((angle, i) => {
        const a = side === 1 ? angle : 180 - angle;
        parts.push(<path key={`wi${side}-${i}`} d={feather} fill="#fff1c4" stroke="#d9b24f" strokeWidth=".45" transform={`translate(${rootX} ${rootY + i * 1.6}) rotate(${a}) scale(${0.55 * scales[i + 1]})`} />);
      });
    });
  }

  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      style={{ position: "absolute", left: `${offset}%`, top: `${offset}%`, width: `${factor * 100}%`, height: `${factor * 100}%`, pointerEvents: "none", overflow: "visible", zIndex: 2 }}
    >
      {parts}
    </svg>
  );
}

// Награда за ежедневный вход: чем дольше серия, тем больше монет; седьмой день — большой бонус
const DAILY_REWARDS = [2, 3, 4, 5, 6, 8, 15];
// отметка огня: монеты за каждый день и призы за число отметок в неделю
const FIRE_DAY_COINS = 2;
const FIRE_PRIZES = [
  { days: 3, emoji: "🥉", coins: 10 },
  { days: 5, emoji: "🥈", coins: 25, xp: 40 },
  { days: 7, emoji: "🥇", coins: 60, xp: 100, freeze: true },
];

// «Прибавка к жизни» за день — игровая оценка, не медицинский прогноз.
// Ориентир: Veerman и др., BJSM 2024 — час ходьбы у самых малоподвижных людей старше 40 лет
// добавляет до ~6 часов жизни (около 17 шагов на минуту). Берём округлённо 20 шагов = 1 минута.
const STEPS_PER_LIFE_MINUTE = 20;
const LIFE_STEP_CAP = 10000;
const lifeMinutesFor = (value) => Math.floor(Math.min(value, LIFE_STEP_CAP) / STEPS_PER_LIFE_MINUTE);
const LIFE_MAX = LIFE_STEP_CAP / STEPS_PER_LIFE_MINUTE;
const lifeClock = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, "0")}`;
const lifeText = (min, lang) =>
  min >= 60 ? `${Math.floor(min / 60)} ${lang === "ru" ? "ч" : "h"} ${min % 60} ${lang === "ru" ? "мин" : "min"}` : `${min} ${lang === "ru" ? "мин" : "min"}`;

// Стакан: вода колышется; lime — прозрачный лаймовый для кнопки посередине
const WaterGlass = ({ full, id, lime, width = 22 }) => {
  const clip = `wiw-glass-${id}`;
  const water = lime ? "#b6f23a" : "#3f97e8";
  const foam = lime ? "#e9ffb0" : "#9fd2ff";
  return (
    <svg width={width} height={(width * 29) / 22} viewBox="0 0 22 29" aria-hidden="true" style={{ display: "block", overflow: "visible" }}>
      {full && (
        <>
          <clipPath id={clip}>
            <path d="M2.8 3H19.2L17 25.2Q16.9 26.6 15.6 26.6H6.4Q5.1 26.6 5 25.2Z" />
          </clipPath>
          <g clipPath={`url(#${clip})`}>
            <path className="wiw-wave" d="M-16 9q4-3 8 0t8 0t8 0t8 0t8 0V29H-16Z" fill={water} fillOpacity={lime ? 0.5 : 1} />
            <path className="wiw-wave wiw-wave2" d="M-16 9q4 3 8 0t8 0t8 0t8 0t8 0" fill="none" stroke={foam} strokeWidth="1.4" />
            <circle className="wiw-bubble" cx="8" cy="22" r="1.2" fill="#ffffff" />
            <circle className="wiw-bubble wiw-bubble2" cx="14" cy="23" r="0.9" fill="#ffffff" />
          </g>
        </>
      )}
      {lime && <path d="M2 2H20L17.8 25.6Q17.6 27.6 15.6 27.6H6.4Q4.4 27.6 4.2 25.6Z" fill="#c9f25c" fillOpacity=".16" />}
      <path d="M2 2H20L17.8 25.6Q17.6 27.6 15.6 27.6H6.4Q4.4 27.6 4.2 25.6Z" fill="none" stroke={lime ? "#86c80f" : full ? "#2f7fd0" : "#9cc3e8"} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M5.6 5.5L7 22" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity=".75" />
    </svg>
  );
};

// Секундомер минут: заполняется по кругу (part от 0 до 1)
const MinuteDot = ({ part }) => (
  <svg width="22" height="29" viewBox="0 0 22 29" aria-hidden="true" style={{ display: "block" }}>
    <rect x="8.5" y="2" width="5" height="3.5" rx="1" fill={part >= 1 ? "#2f8a4c" : "#a7d6b8"} />
    <circle cx="11" cy="16.5" r="10" fill="none" stroke={part >= 1 ? "#2f8a4c" : "#a7d6b8"} strokeWidth="1.8" />
    <circle cx="11" cy="16.5" r="4" fill="none" stroke="#4fc36d" strokeWidth="8" strokeDasharray={`${Math.max(0, Math.min(1, part)) * 25.13} 25.13`} transform="rotate(-90 11 16.5)" />
    <path d="M11 16.5V11" stroke="#ffffff" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const HEALTH_CSS = `@keyframes wiw-wave{from{transform:translateX(0)}to{transform:translateX(16px)}}
@keyframes wiw-bubble{0%{transform:translateY(0);opacity:0}30%{opacity:.9}100%{transform:translateY(-12px);opacity:0}}
.wiw-wave{animation:wiw-wave 1.5s linear infinite}
.wiw-wave2{animation-duration:1.1s}
.wiw-bubble{animation:wiw-bubble 2.2s ease-in infinite}
.wiw-bubble2{animation-delay:1.1s}
@media (prefers-reduced-motion: reduce){.wiw-wave,.wiw-bubble{animation:none}}`;

// Здоровье: норма воды в стаканах и активные минуты (примерно 100 шагов в минуту — быстрая ходьба)
const WATER_GOAL = 8;
const ACTIVE_GOAL = 30;
const STEPS_PER_MINUTE = 100;
const HEALTH_REWARD = 3;      // монеты за норму воды и за норму минут (раз в день)
const DUEL_REWARD = 5;        // монеты за победу над собой вчерашним
const DUEL_MIN = 1000;        // если вчера почти не ходил, для победы нужно хотя бы столько

// Коллекция: цвет крылатой обуви, рамки аватара и титулы.
// price — цена в монетах; need — условие, при котором предмет открывается сам.
const SKINS = [
  { id: "mint", name: ["Классика", "Classic"], price: 0, filter: "none" },
  { id: "gold", name: ["Золотые", "Gold"], price: 150, filter: "hue-rotate(14deg) saturate(2.3) brightness(1.22)" },
  { id: "pink", name: ["Розовые", "Pink"], price: 200, filter: "hue-rotate(300deg) saturate(1.9) brightness(1.1)" },
  { id: "emerald", name: ["Изумрудные", "Emerald"], price: 200, filter: "hue-rotate(105deg) saturate(1.8)" },
  { id: "fire", name: ["Огненные", "Fire"], price: 250, filter: "hue-rotate(-28deg) saturate(2.8) brightness(.95)" },
  { id: "night", name: ["Ночные", "Night"], need: { type: "streak", value: 7 }, filter: "hue-rotate(195deg) saturate(1.7) brightness(.88)" },
];

const FRAMES = [
  { id: "plain", name: ["Без рамки", "No frame"], price: 0, style: {} },
  { id: "bronze", name: ["Бронза", "Bronze"], price: 100, style: { boxShadow: "0 0 0 3px #b0793a, 0 0 0 5px #f1d9a0" } },
  { id: "gold", name: ["Золото", "Gold"], price: 200, style: { boxShadow: "0 0 0 3px #f5c542, 0 0 0 5px #fff3c4, 0 4px 14px rgba(245,197,66,.45)" } },
  { id: "laurel", name: ["Лавровый венок", "Laurel wreath"], price: 300, art: "laurel", audience: ["для него", "for him"], style: { boxShadow: "0 0 0 2px #e0b23a" } },
  { id: "oak", name: ["Дубовый венок", "Oak wreath"], price: 350, art: "oak", audience: ["для него", "for him"], style: { boxShadow: "0 0 0 2px #4d8a3a" } },
  { id: "flowers", name: ["Цветочный венок", "Flower wreath"], price: 300, art: "flowers", audience: ["для неё", "for her"], style: { boxShadow: "0 0 0 2px #ffb3c9" } },
  { id: "roses", name: ["Розы", "Roses"], price: 350, art: "roses", audience: ["для неё", "for her"], style: { boxShadow: "0 0 0 2px #e9608a" } },
  { id: "wings", name: ["Крылья", "Wings"], price: 450, art: "wings", audience: ["для всех", "for all"], style: { boxShadow: "0 0 0 2px #f3d98a" } },
  { id: "violet", name: ["Аметист", "Amethyst"], price: 250, style: { boxShadow: "0 0 0 3px #a98be0, 0 0 0 5px #efe6ff" } },
  { id: "neon", name: ["Неон", "Neon"], price: 300, style: { boxShadow: "0 0 0 3px #c9f25c, 0 0 16px 4px rgba(201,242,92,.55)" } },
  { id: "fire", name: ["Огонь", "Fire"], need: { type: "streak", value: 3 }, style: { boxShadow: "0 0 0 3px #ff8a3d, 0 0 18px 5px rgba(255,120,40,.5)" } },
  { id: "drops", name: ["Капли", "Droplets"], need: { type: "water", value: 30 }, art: "emoji:💧,✨", style: { boxShadow: "0 0 0 3px #4a9be8, 0 0 14px 3px rgba(74,155,232,.5)" } },
  { id: "energy", name: ["Энергия", "Energy"], need: { type: "active", value: 30 }, art: "emoji:⚡,✨", style: { boxShadow: "0 0 0 3px #ffb21f, 0 0 14px 3px rgba(255,178,31,.55)" } },
  { id: "royal", name: ["Королевская", "Royal"], need: { type: "level", value: 5 }, style: { boxShadow: "0 0 0 3px #f5c542, 0 0 0 6px #6b3fb8, 0 6px 16px rgba(107,63,184,.45)" } },
];


// Сезонные события: короткое окно по датам, за шаги в это время — монеты и эксклюзивные рамка и обувь
// start/end — [месяц, день]; tiers — сколько шагов за событие нужно для 1, 2 и 3 награды
const EVENT_COINS = [20, 40, 80];
const EVENTS = [
  { id: "valentine", emoji: "💝", name: ["Неделя сердец", "Hearts week"], start: [2, 10], end: [2, 16], tiers: [12000, 30000, 55000],
    frame: { name: ["Сердца", "Hearts"], art: "emoji:❤️,💗", ring: "#ff6b8a" }, skin: { name: ["Влюблённые", "Lovebirds"], filter: "hue-rotate(320deg) saturate(2.2) brightness(1.1)" } },
  { id: "spring", emoji: "🌸", name: ["Весеннее пробуждение", "Spring awakening"], start: [3, 20], end: [4, 2], tiers: [20000, 50000, 90000],
    frame: { name: ["Сакура", "Blossom"], art: "emoji:🌸,🌷", ring: "#ffb3c9" }, skin: { name: ["Весенние", "Spring"], filter: "hue-rotate(75deg) saturate(1.7) brightness(1.12)" } },
  { id: "summer", emoji: "☀️", name: ["Летний марафон", "Summer marathon"], start: [6, 21], end: [7, 5], tiers: [20000, 50000, 90000],
    frame: { name: ["Солнечная", "Sunny"], art: "emoji:☀️,🌻", ring: "#ffc933" }, skin: { name: ["Солнечные", "Sunshine"], filter: "hue-rotate(12deg) saturate(2.6) brightness(1.2)" } },
  { id: "autumn", emoji: "🍂", name: ["Золотая осень", "Golden autumn"], start: [9, 22], end: [10, 5], tiers: [20000, 50000, 90000],
    frame: { name: ["Листопад", "Leaf fall"], art: "emoji:🍂,🍁", ring: "#d98a2b" }, skin: { name: ["Осенние", "Autumn"], filter: "hue-rotate(-14deg) saturate(2.1) brightness(.95) sepia(.3)" } },
  { id: "halloween", emoji: "🎃", name: ["Ночь тыкв", "Pumpkin night"], start: [10, 25], end: [11, 2], tiers: [12000, 30000, 55000],
    frame: { name: ["Тыквы", "Pumpkins"], art: "emoji:🎃,🦇", ring: "#ff8a1f" }, skin: { name: ["Призрачные", "Spooky"], filter: "hue-rotate(250deg) saturate(1.9) brightness(.82)" } },
  { id: "newyear", emoji: "🎄", name: ["Новогодняя лесенка", "New Year ladder"], start: [12, 20], end: [1, 20],
    tiers: [2000, 5000, 9000, 14000, 20000, 27000, 35000, 44000, 54000, 65000, 80000, 100000],
    coins: [5, 8, 10, 15, 20, 20, 25, 30, 35, 40, 50, 100], frameAt: 5, skinAt: 8, ladder: true,
    frame: { name: ["Снежная", "Snowy"], art: "emoji:❄️,✨", ring: "#8fd3ff" }, skin: { name: ["Праздничные", "Festive"], filter: "hue-rotate(-35deg) saturate(2.8) brightness(1.02)" } },
];
// эксклюзивные награды событий появляются в «Коллекции» (купить их нельзя)
EVENTS.forEach((event) => {
  FRAMES.push({ id: `ev_${event.id}`, name: event.frame.name, event: event.id, art: event.frame.art, style: { boxShadow: `0 0 0 2px ${event.frame.ring}` } });
  SKINS.push({ id: `ev_${event.id}`, name: event.skin.name, event: event.id, filter: event.skin.filter });
});

// Путешествие по миру: все реальные шаги складываются в маршрут. steps — сколько всего шагов нужно до города.
const JOURNEY = [
  { id: "odesa", emoji: "🏖️", name: ["Одесса (старт)", "Odesa (start)"], steps: 0, coins: 0 },
  { id: "kyiv", emoji: "⛪", name: ["Киев", "Kyiv"], steps: 10000, coins: 5 },
  { id: "minsk", emoji: "📚", name: ["Минск", "Minsk"], steps: 20000, coins: 6 },
  { id: "moscow", emoji: "🏰", name: ["Москва", "Moscow"], steps: 30000, coins: 8 },
  { id: "spb", emoji: "🌉", name: ["Санкт-Петербург", "Saint Petersburg"], steps: 40000, coins: 10 },
  { id: "helsinki", emoji: "⛴️", name: ["Хельсинки", "Helsinki"], steps: 50000, coins: 10 },
  { id: "stockholm", emoji: "👑", name: ["Стокгольм", "Stockholm"], steps: 60000, coins: 12 },
  { id: "berlin", emoji: "🐻", name: ["Берлин", "Berlin"], steps: 70000, coins: 12 },
  { id: "paris", emoji: "🥐", name: ["Париж", "Paris"], steps: 80000, coins: 15 },
  { id: "london", emoji: "🎡", name: ["Лондон", "London"], steps: 90000, coins: 15 },
  { id: "rome", emoji: "🏛️", name: ["Рим", "Rome"], steps: 100000, coins: 18 },
  { id: "athens", emoji: "🏺", name: ["Афины", "Athens"], steps: 110000, coins: 18 },
  { id: "istanbul", emoji: "🕌", name: ["Стамбул", "Istanbul"], steps: 120000, coins: 20 },
  { id: "dubai", emoji: "🏙️", name: ["Дубай", "Dubai"], steps: 130000, coins: 22 },
  { id: "delhi", emoji: "🛕", name: ["Дели", "Delhi"], steps: 140000, coins: 25 },
  { id: "bangkok", emoji: "🐘", name: ["Бангкок", "Bangkok"], steps: 150000, coins: 25 },
  { id: "singapore", emoji: "🦁", name: ["Сингапур", "Singapore"], steps: 160000, coins: 28 },
  { id: "beijing", emoji: "🏯", name: ["Пекин", "Beijing"], steps: 170000, coins: 30 },
  { id: "tokyo", emoji: "🍣", name: ["Токио", "Tokyo"], steps: 180000, coins: 35 },
  { id: "sydney", emoji: "🦘", name: ["Сидней", "Sydney"], steps: 190000, coins: 35 },
  { id: "la", emoji: "🌴", name: ["Лос-Анджелес", "Los Angeles"], steps: 200000, coins: 40 },
  { id: "nyc", emoji: "🗽", name: ["Нью-Йорк", "New York"], steps: 210000, coins: 40 },
  { id: "rio", emoji: "🎭", name: ["Рио-де-Жанейро", "Rio de Janeiro"], steps: 220000, coins: 45 },
  { id: "cape", emoji: "🐧", name: ["Кейптаун", "Cape Town"], steps: 230000, coins: 45 },
  { id: "cairo", emoji: "🐪", name: ["Каир", "Cairo"], steps: 240000, coins: 50 },
  { id: "finish", emoji: "🏆", name: ["Одесса — кругосветка завершена!", "Odesa — around the world!"], steps: 250000, coins: 100 },
];

// Оформление путешествия: регионы, флаги и интересные факты о городах
const JOURNEY_REGIONS = [
  { from: 0, name: ["Европа", "Europe"], emoji: "🌍", from_c: "#6c91da", to_c: "#315da8" },
  { from: 13, name: ["Азия", "Asia"], emoji: "🌏", from_c: "#ffa35b", to_c: "#d9486f" },
  { from: 19, name: ["Австралия", "Australia"], emoji: "🦘", from_c: "#4ad6aa", to_c: "#1f8aa8" },
  { from: 20, name: ["Америка", "Americas"], emoji: "🌎", from_c: "#b894ff", to_c: "#6a3fd0" },
  { from: 23, name: ["Африка", "Africa"], emoji: "🐘", from_c: "#ffd04a", to_c: "#e0801f" },
  { from: 25, name: ["Финиш", "Finish"], emoji: "🏆", from_c: "#ffe27a", to_c: "#c4871a" },
];
const journeyRegionOf = (index) => {
  let found = 0;
  JOURNEY_REGIONS.forEach((region, i) => {
    if (index >= region.from) found = i;
  });
  return found;
};
// Гостиница на берегу моря (Одесса) — нарисована без надписей
function SeasideHotel({ size = 170 }) {
  const windows = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 5; col += 1) {
      if (col === 2 && row === 3) continue;
      windows.push(<rect key={`w${row}${col}`} x={22 + col * 18} y={44 + row * 17} width="9" height="11" rx="4.5" fill="#6f8fb8" stroke="#ffffff" strokeWidth="1.2" />);
    }
  }
  return (
    <svg viewBox="0 0 120 130" width={size} height={size * 1.083} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 8px 8px rgba(0,0,0,.3))" }}>
      <rect x="8" y="34" width="104" height="90" rx="3" fill="#f3dcc0" stroke="#c9a77c" strokeWidth="1.5" />
      <rect x="40" y="20" width="40" height="104" rx="3" fill="#f8e6cc" stroke="#c9a77c" strokeWidth="1.5" />
      <path d="M38 22 Q60 -2 82 22Z" fill="#d1564a" stroke="#a63a30" strokeWidth="1.5" />
      <circle cx="60" cy="10" r="2.6" fill="#ffd23f" />
      <rect x="8" y="30" width="104" height="5" fill="#d1564a" />
      {windows}
      <rect x="50" y="22" width="20" height="12" rx="6" fill="#6f8fb8" stroke="#fff" strokeWidth="1.2" />
      <path d="M4 100 H116 L110 112 H10Z" fill="#d1564a" opacity=".95" />
      <rect x="50" y="102" width="20" height="22" rx="10" fill="#ffd27a" stroke="#c9a77c" strokeWidth="1.2" />
      <path d="M6 124 H114" stroke="#b98f5a" strokeWidth="3" />
      <g transform="translate(112 124)"><path d="M0 0 Q2 -22 -2 -34" stroke="#7a5a2a" strokeWidth="2.4" fill="none" /><path d="M-2 -34 q-10 -4 -14 4 M-2 -34 q10 -6 14 2 M-2 -34 q-4 -10 -12 -8 M-2 -34 q6 -10 14 -6" stroke="#2f9a5a" strokeWidth="3" fill="none" strokeLinecap="round" /></g>
    </svg>
  );
}

// Киев: монумент «Родина-мать» — обе руки подняты: в правой меч, в левой щит с украинским гербом (тризубом)
function KyivMotherland({ size = 170 }) {
  const line = "#5f6f88";
  return (
    <svg viewBox="0 0 140 214" width={size} height={size * 1.529} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 8px 8px rgba(0,0,0,.35))" }}>
      <defs>
        <linearGradient id="kyiv-steel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d9db6" />
          <stop offset=".3" stopColor="#f7faff" />
          <stop offset=".62" stopColor="#bcc8da" />
          <stop offset="1" stopColor="#6d7c95" />
        </linearGradient>
        <linearGradient id="kyiv-stone" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ded8cc" />
          <stop offset="1" stopColor="#8f897d" />
        </linearGradient>
      </defs>
      {/* постамент-музей со ступенями и вечным огнём */}
      <path d="M8 212H132L126 204H14Z" fill="#a8a296" />
      <path d="M16 204H124L118 196H22Z" fill="url(#kyiv-stone)" />
      <path d="M26 196H114L104 176H36Z" fill="url(#kyiv-stone)" stroke="#7b766b" />
      <path d="M36 182H104M31 189H109" stroke="#7b766b" strokeWidth=".8" />
      {[44, 54, 64, 74, 84, 94].map((x) => <rect key={x} x={x - 2} y="184" width="4" height="10" rx="2" fill="#5a5348" />)}
      <path d="M48 176H92L87 158H53Z" fill="url(#kyiv-stone)" stroke="#7b766b" />
      <path d="M52 166H88" stroke="#7b766b" strokeWidth=".8" />
      {/* платье: развевающиеся складки */}
      <path d="M58 82Q54 104 55 120Q50 142 47 158H95Q88 140 86 122Q88 104 82 82Z" fill="url(#kyiv-steel)" stroke={line} />
      <path d="M62 104Q58 132 54 157M68 108Q67 134 63 157M73 106Q74 132 74 157M78 104Q82 132 84 157M84 124Q90 144 95 158" fill="none" stroke={line} strokeWidth=".9" />
      <path d="M65 110Q62 136 59 156M76 110Q79 136 79 156" fill="none" stroke="#fff" strokeWidth="1" opacity=".8" />
      <path d="M82 118Q98 132 104 156L95 158Q88 142 84 132Z" fill="url(#kyiv-steel)" stroke={line} strokeWidth=".8" />
      {/* торс, пояс, воротник */}
      <path d="M57 68Q70 61 83 68L82 84Q78 94 80 102H60Q62 94 58 84Z" fill="url(#kyiv-steel)" stroke={line} />
      <path d="M60 101H80L79 107H61Z" fill="#9dacc4" stroke={line} />
      <path d="M63 66Q70 76 77 66M62 80Q66 86 70 80Q74 86 78 80M66 88Q70 96 68 101" fill="none" stroke={line} strokeWidth=".8" />
      {/* шея, голова, лицо, волосы на ветру */}
      <path d="M66 58H74V67H66Z" fill="url(#kyiv-steel)" stroke={line} strokeWidth=".8" />
      <path d="M61 50Q60 38 70 38Q81 38 80 50Q88 52 92 62Q84 58 78 60Q76 56 78 50Z" fill="#9dacc4" stroke={line} strokeWidth=".8" />
      <ellipse cx="69.5" cy="50" rx="8" ry="10" fill="url(#kyiv-steel)" stroke={line} />
      <path d="M62 47Q66 40 72 41Q77 43 78 48Q72 45 62 47Z" fill="#9dacc4" stroke={line} strokeWidth=".6" />
      <path d="M64.5 49.5H67.5M72 49.5H75M69.8 50V54.5M67 57.5H72.5" stroke={line} strokeWidth=".9" strokeLinecap="round" />
      {/* правая рука с мечом */}
      <path d="M81 69Q95 66 101 52L106 36L113 39L109 56Q102 76 83 81Z" fill="url(#kyiv-steel)" stroke={line} />
      <path d="M84 74Q97 70 104 55" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".8" />
      <path d="M106.5 31L110 2L113.5 2.5L113 32Z" fill="#eef4fc" stroke={line} strokeWidth=".9" strokeLinejoin="round" />
      <path d="M111 5L109.6 30" stroke="#9dacc4" strokeWidth=".8" />
      <path d="M100 30L120 33L119.5 36.5L99.5 33.500Z" fill="#c9a43a" stroke="#8a6d1c" strokeWidth=".8" />
      <circle cx="109.5" cy="37" r="5" fill="url(#kyiv-steel)" stroke={line} />
      <path d="M108.5 41.5L108 46" stroke="#c9a43a" strokeWidth="3" strokeLinecap="round" />
      {/* левая рука со щитом */}
      <path d="M59 69Q45 66 39 52L35 40L28 43L32 57Q39 77 58 81Z" fill="url(#kyiv-steel)" stroke={line} />
      <path d="M55 74Q43 70 36 55" fill="none" stroke="#fff" strokeWidth="1.2" opacity=".8" />
      {/* щит с Малым гербом Украины — официальные пропорции тризуба (вектор из открытого пакета coat-of-arms, лицензия MIT) */}
      <g transform="translate(27 1) scale(.285)">
        <path d="M-81.25 1.25H81.25V173.75A31.25 31.25 0 0 1 62.672 202.315L0 228.867L-62.672 201.065A31.25 31.25 0 0 1-81.25 172.5Z" fill="#005bbb" stroke="#ffd500" strokeWidth="5" strokeLinejoin="round" />
        <g fill="#ffd500">
          <path d="M5.986 78.824a104.1 104.1 0 0 0 14.053 56.017A55 55 0 0 1 6.82 205.478 20 20 0 0 0 0 212.5a20 20 0 0 0-6.82-7.022 55 55 0 0 1-13.22-70.637A104.1 104.1 0 0 0-5.985 78.824l-1.6-45.26A30.1 30.1 0 0 1 0 12.5a30.1 30.1 0 0 1 7.585 21.063zM5 193.624a45 45 0 0 0 6.396-53.754A114 114 0 0 1 0 112.734a114 114 0 0 1-11.396 27.136A45 45 0 0 0-5 193.625V162.5H5z" />
          {[1, -1].map((side) => (
            <path key={side} transform={`scale(${side} 1)`} d="M27.78 75.175A62.65 62.65 0 0 1 60 27.5v145H0l-5-10a22.5 22.5 0 0 1 17.561-21.951l14.634-3.293a10 10 0 1 0-4.427-19.504zm5.998 34.354a20 20 0 0 1-4.388 37.483l-14.634 3.293A12.5 12.5 0 0 0 5 162.5h45V48.265a52.65 52.65 0 0 0-12.284 28.038zM42 122.5h10v10H42z" />
          ))}
        </g>
      </g>
      {/* блики на стали */}
      <path d="M58 156Q62 130 64 112" fill="none" stroke="#fff" strokeWidth="2" opacity=".7" strokeLinecap="round" />
    </svg>
  );
}

// Минск: стеклянный «бриллиант» библиотеки
function MinskLibrary({ size = 130 }) {
  const f = (points, fill) => <path d={points} fill={fill} stroke="#eaf6ff" strokeWidth="1" strokeLinejoin="round" />;
  const lines = [];
  for (let i = 1; i < 4; i += 1) {
    const d = -17.6 + i * 8.8;
    lines.push(<path key={`v${i}`} d={`M${d} -42.5V42.5M-42.5 ${d}H42.5`} />);
  }
  return (
    <svg viewBox="0 0 120 124" width={size} height={size * 1.033} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 6px 7px rgba(0,0,0,.28))" }}>
      <g transform="translate(60 48)">
        {f("M-17.6 -42.5H17.6V-17.6H-17.6Z", "#a9dcff")}
        {f("M-17.6 -42.5L-42.5 -17.6H-17.6Z", "#7fc0f0")}
        {f("M17.6 -42.5L42.5 -17.6H17.6Z", "#5fa3dc")}
        {f("M-42.5 -17.6H-17.6V17.6H-42.5Z", "#6fb4ea")}
        {f("M-17.6 -17.6H17.6V17.6H-17.6Z", "#4a92d2")}
        {f("M17.6 -17.6H42.5V17.6H17.6Z", "#3678b8")}
        {f("M-42.5 17.6H-17.6V42.5Z", "#4a92d2")}
        {f("M42.5 17.6H17.6V42.5Z", "#255f9c")}
        {f("M-17.6 17.6H17.6V42.5H-17.6Z", "#2f6cab")}
        <g stroke="#ffffff" strokeWidth=".5" opacity=".4" fill="none">{lines}</g>
        <path d="M-14 -39L-38 -15V4L-6 -39Z" fill="#fff" opacity=".28" />
      </g>
      <path d="M36 90H84L92 104H28Z" fill="#dfe6ee" stroke="#a9b6c6" strokeWidth="1" />
      <rect x="4" y="103" width="112" height="13" rx="2" fill="#f2f5f9" stroke="#a9b6c6" strokeWidth="1" />
      <path d="M8 107H112M8 111.500H112" stroke="#8fb3d4" strokeWidth="1.6" />
      <path d="M44 116L48 104H72L76 116Z" fill="#c4cfdb" />
      <rect x="0" y="116" width="120" height="8" fill="#b4c0cd" />
    </svg>
  );
}

// Москва: башня с часами и кирпичная стена
function MoscowTower({ size = 120 }) {
  const teeth = [];
  for (let i = 0; i < 11; i += 1) {
    if (i >= 4 && i <= 6) continue;
    teeth.push(<path key={i} d={`M${1 + i * 11} 134V121L${3.5 + i * 11} 124L${6 + i * 11} 121V134Z`} />);
  }
  return (
    <svg viewBox="0 0 120 170" width={size} height={size * 1.417} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 6px 7px rgba(0,0,0,.3))" }}>
      <g fill="#b5402f">{teeth}</g>
      <rect x="0" y="133" width="120" height="37" fill="#b5402f" />
      <path d="M0 143H120M0 153H120M0 163H120" stroke="#8f2d20" strokeWidth=".8" opacity=".7" />
      <rect x="0" y="131" width="120" height="3" fill="#f3e4d2" />
      <rect x="37" y="82" width="46" height="88" fill="#c84a36" stroke="#8f2d20" strokeWidth="1" />
      <rect x="69" y="82" width="14" height="88" fill="#a53726" opacity=".55" />
      <path d="M50 170V148Q60 134 70 148V170Z" fill="#4a1f18" stroke="#f3e4d2" strokeWidth="2.4" />
      <path d="M43 98V112M50 98V112M70 98V112M77 98V112" stroke="#f3e4d2" strokeWidth="2.6" strokeLinecap="round" />
      <rect x="34" y="79" width="52" height="5" fill="#f3e4d2" />
      <path d="M36 79L39 69L42 79M48 79L51 69L54 79M66 79L69 69L72 79M78 79L81 69L84 79" fill="#f3e4d2" />
      <rect x="43" y="50" width="34" height="29" fill="#c84a36" stroke="#8f2d20" strokeWidth="1" />
      <circle cx="60" cy="64" r="11.500" fill="#1d2433" stroke="#ffcf3a" strokeWidth="2.4" />
      <path d="M60 64V56.500M60 64L65.500 67" stroke="#ffe27a" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="41" y="47" width="38" height="4" fill="#f3e4d2" />
      <rect x="49" y="36" width="22" height="11" fill="#c84a36" stroke="#8f2d20" strokeWidth=".8" />
      <path d="M53 47V41Q55 38 57 41V47M63 47V41Q65 38 67 41V47" fill="#4a1f18" />
      <path d="M47 36L58 12H62L73 36Z" fill="#2f8a5a" stroke="#1f6440" strokeWidth="1" />
      <path d="M60 12V36M54 36L59 14M66 36L61 14" stroke="#1f6440" strokeWidth=".7" opacity=".7" />
      <path d="M60 0L61.900 5H67L63 8.200L64.500 13.200L60 10.200L55.500 13.200L57 8.200L53 5H58.100Z" fill="#ff4b3e" stroke="#ffcf3a" strokeWidth=".8" />
    </svg>
  );
}

// Москва, дальний план: храм с разноцветными луковками
function OnionCathedral({ size = 104 }) {
  const dome = (x, y, r, a, b, id) => {
    const shape = `M${x - r * 0.62} ${y + r}C${x - r * 1.45} ${y + r * 0.2} ${x - r * 0.7} ${y - r * 0.75} ${x} ${y - r * 1.5}C${x + r * 0.7} ${y - r * 0.75} ${x + r * 1.45} ${y + r * 0.2} ${x + r * 0.62} ${y + r}Z`;
    return (
      <g key={id}>
        <clipPath id={`onion-${id}`}><path d={shape} /></clipPath>
        <path d={shape} fill={a} />
        <g clipPath={`url(#onion-${id})`} stroke={b} strokeWidth={r * 0.3} fill="none">
          <path d={`M${x - r * 2} ${y + r * 0.9}L${x + r} ${y - r * 1.7}M${x - r * 1.2} ${y + r * 1.6}L${x + r * 1.7} ${y - r}M${x - r * 0.3} ${y + r * 1.9}L${x + r * 2} ${y - r * 0.1}`} />
        </g>
        <path d={shape} fill="none" stroke="#5a2430" strokeWidth=".7" />
        <path d={`M${x} ${y - r * 1.5}V${y - r * 2.15}`} stroke="#ffcf3a" strokeWidth="1.4" strokeLinecap="round" />
        <circle cx={x} cy={y - r * 2.2} r="1.300" fill="#ffcf3a" />
      </g>
    );
  };
  return (
    <svg viewBox="0 0 110 112" width={size} height={size * 1.018} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 5px 6px rgba(0,0,0,.25))" }}>
      <path d="M46 62L55 22L64 62Z" fill="#c84a36" stroke="#8f2d20" strokeWidth=".8" />
      <path d="M49 50H61M51 41H59" stroke="#f3e4d2" strokeWidth="1.600" />
      {dome(55, 19, 5.500, "#ffcf3a", "#ffe79a", "c")}
      <g fill="#c84a36" stroke="#8f2d20" strokeWidth=".8">
        <rect x="11" y="66" width="16" height="32" /><rect x="29" y="56" width="16" height="42" /><rect x="65" y="56" width="16" height="42" /><rect x="83" y="66" width="16" height="32" />
      </g>
      <path d="M42 98V66Q55 54 68 66V98Z" fill="#d5563f" stroke="#8f2d20" strokeWidth=".8" />
      {dome(19, 57, 9, "#3f7fd6", "#ffffff", "a")}
      {dome(37, 46, 9.500, "#2f9a5a", "#ffd23f", "b")}
      {dome(73, 46, 9.500, "#e0533a", "#ffe9d6", "d")}
      {dome(91, 57, 9, "#f0b42a", "#2f8a5a", "e")}
      <path d="M16 78Q19 72 22 78V86H16ZM34 70Q37 64 40 70V80H34ZM70 70Q73 64 76 70V80H70ZM88 78Q91 72 94 78V86H88Z" fill="#4a1f18" />
      <path d="M50 98V84Q55 77 60 84V98Z" fill="#4a1f18" stroke="#f3e4d2" strokeWidth="1.500" />
      <rect x="6" y="97" width="98" height="15" rx="1.500" fill="#f3e4d2" stroke="#c9ad92" strokeWidth=".8" />
      <path d="M14 112V105Q18 100 22 105V112M30 112V105Q34 100 38 105V112M72 112V105Q76 100 80 105V112M88 112V105Q92 100 96 105V112" fill="#b5402f" />
    </svg>
  );
}

// Санкт-Петербург: собор с золотым шпилем
function SpbCathedral({ size = 116 }) {
  return (
    <svg viewBox="0 0 120 176" width={size} height={size * 1.467} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 6px 7px rgba(0,0,0,.3))" }}>
      <path d="M59 14L55.500 72H64.500L61 14Z" fill="#ffc933" stroke="#c4871a" strokeWidth=".8" />
      <path d="M60 14L60.500 72H64.500L61 14Z" fill="#c4871a" opacity=".4" />
      <path d="M60 2V14M56 6H64" stroke="#ffc933" strokeWidth="2" strokeLinecap="round" />
      <path d="M52 80Q52 70 60 70Q68 70 68 80Z" fill="#ffc933" stroke="#c4871a" strokeWidth=".8" />
      <rect x="51" y="79" width="18" height="17" fill="#f7d98a" stroke="#c9a04e" strokeWidth=".8" />
      <path d="M57 96V87Q60 83 63 87V96Z" fill="#5a6a86" />
      <path d="M44 104Q44 94 60 94Q76 94 76 104Z" fill="#5a7a6a" />
      <rect x="44" y="103" width="32" height="25" fill="#f7d98a" stroke="#c9a04e" strokeWidth=".8" />
      <circle cx="60" cy="115" r="7" fill="#1d2433" stroke="#fff" strokeWidth="2" />
      <path d="M60 115V110.500M60 115L63 116.500" stroke="#ffe27a" strokeWidth="1.400" strokeLinecap="round" />
      <path d="M36 128H84L78 120H42Z" fill="#fff" stroke="#c9a04e" strokeWidth=".6" />
      <rect x="10" y="134" width="100" height="42" fill="#f3cd72" stroke="#c9a04e" strokeWidth=".8" />
      <rect x="37" y="127" width="46" height="49" fill="#f7d98a" stroke="#c9a04e" strokeWidth=".8" />
      <path d="M7 135H37V130H11ZM113 135H83V130H109Z" fill="#5a7a6a" />
      <path d="M40 131V176M50 131V176M70 131V176M80 131V176M13 138V176M34 138V176M86 138V176M107 138V176" stroke="#fff" strokeWidth="2.600" />
      <path d="M55 176V160Q60 153 65 160V176Z" fill="#6b4a2a" stroke="#fff" strokeWidth="1.400" />
      <circle cx="60" cy="144" r="4" fill="#5a6a86" stroke="#fff" strokeWidth="1.200" />
      <path d="M19 162V148Q23.500 142 28 148V162ZM92 162V148Q96.500 142 101 148V162Z" fill="#5a6a86" stroke="#fff" strokeWidth="1.400" />
    </svg>
  );
}

// Санкт-Петербург, дальний план: разведённый мост
function SpbBridge({ size = 128 }) {
  return (
    <svg viewBox="0 0 140 72" width={size} height={size * 0.514} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 4px 5px rgba(0,0,0,.28))" }}>
      <rect x="0" y="46" width="42" height="6" fill="#6f8f82" /><rect x="98" y="46" width="42" height="6" fill="#6f8f82" />
      <path d="M0 72V52H38V72H32Q28 58 20 58Q12 58 8 72ZM140 72V52H102V72H108Q112 58 120 58Q128 58 132 72Z" fill="#a9b3bd" />
      <rect x="34" y="42" width="13" height="30" fill="#c4ccd4" stroke="#8f9aa6" strokeWidth=".8" /><rect x="93" y="42" width="13" height="30" fill="#c4ccd4" stroke="#8f9aa6" strokeWidth=".8" />
      <path d="M42 46L62 6L66 8L49 49Z" fill="#7fa394" stroke="#4a6a5e" strokeWidth=".8" /><path d="M98 46L78 6L74 8L91 49Z" fill="#7fa394" stroke="#4a6a5e" strokeWidth=".8" />
      <path d="M46 40L52 42M50 32L56 34M54 24L60 26M58 16L63 18M94 40L88 42M90 32L84 34M86 24L80 26M82 16L77 18" stroke="#4a6a5e" strokeWidth="1" />
      <path d="M0 45H34M106 45H140M4 45V38M14 45V38M24 45V38M116 45V38M126 45V38M136 45V38" stroke="#4a6a5e" strokeWidth="1.200" />
      <circle cx="14" cy="37" r="2" fill="#ffe27a" /><circle cx="126" cy="37" r="2" fill="#ffe27a" />
    </svg>
  );
}

// Париж: Эйфелева башня
function EiffelTower({ size = 112 }) {
  // половина ширины башни на высоте y (плавно сужается кверху)
  const half = (y) => 3 + 45 * Math.pow((y - 24) / 148, 2.1);
  const braces = [];
  const levels = [36, 46, 56, 66, 76, 86, 96, 105];
  for (let i = 0; i < levels.length - 1; i += 1) {
    const [a, b] = [levels[i], levels[i + 1]];
    braces.push(<path key={a} d={`M${60 - half(a)} ${a}L${60 + half(b)} ${b}M${60 + half(a)} ${a}L${60 - half(b)} ${b}M${60 - half(b)} ${b}H${60 + half(b)}`} />);
  }
  const edge = (side) => Array.from({ length: 20 }, (_, i) => 24 + (148 * i) / 19).map((y) => `${60 + side * half(y)} ${y}`);
  const outline = `M${edge(-1).join("L")}L34 172Q35 146 60 144Q85 146 86 172L${edge(1).reverse().join("L")}Z`;
  return (
    <svg viewBox="0 0 120 176" width={size} height={size * 1.467} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 6px 7px rgba(0,0,0,.3))" }}>
      <defs>
        <linearGradient id="eiffel-iron" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b9875a" /><stop offset=".5" stopColor="#94653f" /><stop offset="1" stopColor="#6b452a" />
        </linearGradient>
        <clipPath id="eiffel-clip"><path d={outline} /></clipPath>
      </defs>
      <path d="M60 4V24" stroke="#6b452a" strokeWidth="2" strokeLinecap="round" />
      <path d={outline} fill="url(#eiffel-iron)" stroke="#54351f" strokeWidth="1" strokeLinejoin="round" />
      <g clipPath="url(#eiffel-clip)" stroke="#e9c196" strokeWidth="1.1" fill="none" opacity=".85">
        {braces}
        <path d="M44 112L30 136M52 112L41 136M36 112L48 136M76 112L90 136M68 112L79 136M84 112L72 136" />
        <path d="M37 143L14 172M30 143L30 172M22 150L36 160M16 160L32 172M83 143L106 172M90 143L90 172M98 150L84 160M104 160L88 172" />
      </g>
      <path d="M36 172Q37 148 60 146Q83 148 84 172" fill="none" stroke="#e9c196" strokeWidth="1.6" />
      <rect x="54" y="21" width="12" height="6" rx="1.5" fill="#7a5233" stroke="#54351f" strokeWidth=".8" />
      <path d="M55.500 21Q60 14 64.500 21Z" fill="#94653f" stroke="#54351f" strokeWidth=".8" />
      <rect x="40" y="105" width="40" height="7" rx="1.5" fill="#7a5233" stroke="#54351f" strokeWidth=".8" />
      <rect x="27" y="136" width="66" height="8" rx="1.500" fill="#7a5233" stroke="#54351f" strokeWidth=".8" />
      <path d="M43 108.500H77M30 140H90" stroke="#ffe2a8" strokeWidth="1.6" strokeDasharray="2.5 2.5" />
      <path d="M8 171H37V176H8ZM83 171H112V176H83Z" fill="#cfc3b4" stroke="#8f8272" strokeWidth=".8" />
    </svg>
  );
}

// Париж, дальний план: триумфальная арка
function ParisArch({ size = 84 }) {
  return (
    <svg viewBox="0 0 100 88" width={size} height={size * 0.88} aria-hidden="true" style={{ display: "block", filter: "drop-shadow(0 4px 5px rgba(0,0,0,.25))" }}>
      <path d="M8 88V20H92V88H66V56Q66 38 50 38Q34 38 34 56V88Z" fill="#ead9bd" stroke="#b39a74" strokeWidth="1.200" strokeLinejoin="round" />
      <path d="M66 88V56Q66 38 50 38Q58 42 58 56V88Z" fill="#b39a74" />
      <rect x="5" y="4" width="90" height="13" rx="1" fill="#f4e7d0" stroke="#b39a74" strokeWidth="1.200" />
      <rect x="2" y="16" width="96" height="5" rx="1" fill="#d9c4a0" stroke="#b39a74" strokeWidth="1" />
      <path d="M12 26H88M12 31H88" stroke="#c4ab84" strokeWidth="1.200" />
      <path d="M12 10.500H88" stroke="#c4ab84" strokeWidth="5" strokeDasharray="5 5" />
      <path d="M14 66V46Q21 38 28 46V66ZM72 66V46Q79 38 86 46V66Z" fill="#d9c4a0" stroke="#b39a74" strokeWidth="1" />
      <path d="M8 74H34M66 74H92" stroke="#b39a74" strokeWidth="1.500" />
    </svg>
  );
}

// ---------- Остальные города маршрута: рисованные достопримечательности (нижний край рисунка стоит на земле) ----------
const cityRow = (n, draw) => Array.from({ length: n }, (_, i) => draw(i));
function CitySvg({ w = 120, h = 120, size, children }) {
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={size} height={(size * h) / w} aria-hidden="true" style={{ display: "block", overflow: "visible", filter: "drop-shadow(0 6px 7px rgba(0,0,0,.28))" }}>{children}</svg>
  );
}
const HelsinkiArt = ({ size }) => (
  <CitySvg w={130} h={124} size={size}>
    <path d="M65 4V14M61 8H69" stroke="#ffcf3a" strokeWidth="2" strokeLinecap="round" />
    <circle cx="65" cy="15" r="3" fill="#ffcf3a" />
    <path d="M43 46Q43 18 65 18Q87 18 87 46Z" fill="#3f9c80" stroke="#2a6f5a" strokeWidth="1" />
    <path d="M55 44Q55 24 65 19M75 44Q75 24 65 19" fill="none" stroke="#2a6f5a" strokeWidth="1" />
    <rect x="45" y="46" width="40" height="22" fill="#fbfcfe" stroke="#b6c1cf" strokeWidth="1" />
    <path d="M52 66V54Q54.5 50 57 54V66ZM62.5 66V54Q65 50 67.5 54V66ZM73 66V54Q75.5 50 78 54V66Z" fill="#7d93b0" />
    {[21, 109].map((x) => (
      <g key={x}>
        <path d={`M${x} 43V50`} stroke="#ffcf3a" strokeWidth="1.6" />
        <path d={`M${x - 9} 62Q${x - 9} 50 ${x} 50Q${x + 9} 50 ${x + 9} 62Z`} fill="#3f9c80" stroke="#2a6f5a" strokeWidth="1" />
        <rect x={x - 8} y="62" width="16" height="16" fill="#fbfcfe" stroke="#b6c1cf" strokeWidth="1" />
        <path d={`M${x - 2.5} 76V68Q${x} 65 ${x + 2.5} 68V76Z`} fill="#7d93b0" />
      </g>
    ))}
    <rect x="9" y="76" width="112" height="32" fill="#eef2f7" stroke="#b6c1cf" strokeWidth="1" />
    <path d="M38 78L65 64L92 78Z" fill="#fbfcfe" stroke="#b6c1cf" strokeWidth="1" />
    <rect x="40" y="78" width="50" height="30" fill="#dce4ee" />
    {cityRow(6, (i) => <rect key={i} x={41 + i * 9} y="79" width="4" height="29" fill="#ffffff" stroke="#b6c1cf" strokeWidth=".6" />)}
    <path d="M17 100V88H22V100ZM28 100V88H33V100ZM97 100V88H102V100ZM108 100V88H113V100Z" fill="#7d93b0" />
    <path d="M6 108H124V113H6ZM2 113H128V118H2ZM0 118H130V124H0Z" fill="#d3dbe6" stroke="#aeb9c8" strokeWidth=".7" />
  </CitySvg>
);
const StockholmArt = ({ size }) => (
  <CitySvg w={120} h={150} size={size}>
    <path d="M85 3V12" stroke="#ffcf3a" strokeWidth="2" strokeLinecap="round" />
    <path d="M79 13L81 19H89L91 13L87.5 16L85 11L82.5 16Z" fill="#ffcf3a" stroke="#b98717" strokeWidth=".7" />
    <path d="M76 34Q76 21 85 20Q94 21 94 34Z" fill="#4fa58c" stroke="#2f6f5c" strokeWidth="1" />
    <rect x="75" y="34" width="20" height="13" fill="#dff0ea" stroke="#2f6f5c" strokeWidth="1" />
    <path d="M80 34V47M85 34V47M90 34V47" stroke="#2f6f5c" strokeWidth="1.4" />
    <rect x="70" y="47" width="30" height="103" fill="#b4523a" stroke="#7c3322" strokeWidth="1" />
    <rect x="91" y="47" width="9" height="103" fill="#7c3322" opacity=".35" />
    <path d="M68 47H102V52H68Z" fill="#4fa58c" stroke="#2f6f5c" strokeWidth=".8" />
    <path d="M77 72V60Q79.5 57 82 60V72ZM88 72V60Q90.5 57 93 60V72ZM80 96V88H83V96ZM87 96V88H90V96ZM80 120V112H83V120ZM87 120V112H90V120Z" fill="#4a1f18" />
    <path d="M0 98L6 84H66L70 98Z" fill="#4fa58c" stroke="#2f6f5c" strokeWidth="1" />
    <rect x="3" y="98" width="67" height="52" fill="#c4614a" stroke="#7c3322" strokeWidth="1" />
    {cityRow(5, (i) => <path key={i} d={`M${8 + i * 12} 150V130Q${12.5 + i * 12} 123 ${17 + i * 12} 130V150Z`} fill="#5b2a1e" stroke="#eac7a8" strokeWidth="1.2" />)}
    {cityRow(5, (i) => <rect key={i} x={10 + i * 12} y="105" width="5" height="10" rx="2.5" fill="#4a1f18" />)}
    <path d="M100 116H116V150H100Z" fill="#c4614a" stroke="#7c3322" strokeWidth="1" /><path d="M98 116L108 106L118 116Z" fill="#4fa58c" stroke="#2f6f5c" strokeWidth=".8" />
    <rect x="105" y="124" width="6" height="11" rx="3" fill="#4a1f18" />
  </CitySvg>
);
const BerlinArt = ({ size }) => (
  <CitySvg w={136} h={112} size={size}>
    <path d="M52 22Q52 15 57 14L59 10L62 14L61 22ZM64 22Q64 15 69 14L71 10L74 14L73 22ZM40 22Q40 15 45 14L47 10L50 14L49 22Z" fill="#4f9a86" stroke="#2f6757" strokeWidth=".8" />
    <path d="M78 22V14H90V22ZM84 14V6" fill="#4f9a86" stroke="#2f6757" strokeWidth="1.4" /><circle cx="84" cy="5" r="3" fill="#4f9a86" stroke="#2f6757" strokeWidth=".8" />
    <path d="M91 2V20" stroke="#ffcf3a" strokeWidth="1.4" />
    <rect x="34" y="22" width="68" height="8" fill="#eadcbd" stroke="#a9946a" strokeWidth="1" />
    <rect x="24" y="30" width="88" height="8" fill="#dccba6" stroke="#a9946a" strokeWidth="1" />
    <rect x="18" y="38" width="100" height="11" fill="#eadcbd" stroke="#a9946a" strokeWidth="1" />
    <path d="M22 43.5H114" stroke="#b7a277" strokeWidth="5" strokeDasharray="4 5" />
    <rect x="20" y="49" width="96" height="58" fill="#7a6a4d" opacity=".32" />
    {cityRow(6, (i) => (
      <g key={i}>
        <rect x={21 + i * 16.6} y="49" width="11" height="5" fill="#f4ead3" stroke="#a9946a" strokeWidth=".7" />
        <rect x={22.5 + i * 16.6} y="54" width="8" height="51" fill="#f0e4c9" stroke="#a9946a" strokeWidth=".7" />
        <path d={`M${25 + i * 16.6} 55V104M${28 + i * 16.6} 55V104`} stroke="#cbb88f" strokeWidth=".8" />
        <rect x={20.5 + i * 16.6} y="104" width="12" height="4" fill="#f4ead3" stroke="#a9946a" strokeWidth=".7" />
      </g>
    ))}
    <path d="M0 72L9 64L18 72V108H0ZM118 72L127 64L136 72V108H118Z" fill="#dccba6" stroke="#a9946a" strokeWidth="1" />
    <path d="M5 108V82H13V108ZM123 108V82H131V108Z" fill="#a9946a" />
    <rect x="0" y="107" width="136" height="5" fill="#cbbb97" stroke="#a9946a" strokeWidth=".7" />
  </CitySvg>
);
const LondonArt = ({ size }) => (
  <CitySvg w={120} h={176} size={size}>
    <path d="M78 2V14" stroke="#ffcf3a" strokeWidth="2" strokeLinecap="round" />
    <path d="M78 10L70 34H86Z" fill="#5f7488" stroke="#3d4d5e" strokeWidth="1" />
    <rect x="67" y="34" width="22" height="9" fill="#e6c98c" stroke="#a5854a" strokeWidth=".8" /><path d="M71 43V36M75 43V36M81 43V36M85 43V36" stroke="#3d4d5e" strokeWidth="1.6" />
    <path d="M60 58L67 43H89L96 58Z" fill="#5f7488" stroke="#3d4d5e" strokeWidth="1" />
    <path d="M60 58V48L63 58ZM96 58V48L93 58Z" fill="#e6c98c" stroke="#a5854a" strokeWidth=".6" />
    <rect x="59" y="58" width="38" height="36" fill="#edd49c" stroke="#a5854a" strokeWidth="1" />
    <circle cx="78" cy="76" r="14" fill="#fffdf4" stroke="#c8962a" strokeWidth="2.6" />
    <path d="M78 65V68M78 84V87M67 76H70M86 76H89" stroke="#3d4d5e" strokeWidth="1.6" /><path d="M78 76V68M78 76L84 79" stroke="#1d2433" strokeWidth="2" strokeLinecap="round" />
    <rect x="57" y="93" width="42" height="5" fill="#f6e6bf" stroke="#a5854a" strokeWidth=".8" />
    <rect x="62" y="98" width="32" height="78" fill="#e2c280" stroke="#a5854a" strokeWidth="1" />
    <path d="M68 100V174M73 100V174M78 100V174M83 100V174M88 100V174" stroke="#b7934f" strokeWidth="1.2" /><path d="M62 118H94M62 138H94M62 158H94" stroke="#f6e6bf" strokeWidth="2.4" />
    <path d="M0 176V136H62V176Z" fill="#dcbd7e" stroke="#a5854a" strokeWidth="1" /><path d="M0 136L4 126L8 136L14 126L20 136L26 126L32 136L38 126L44 136L50 126L56 136L62 128V136Z" fill="#5f7488" stroke="#3d4d5e" strokeWidth=".7" />
    {cityRow(6, (i) => <path key={i} d={`M${4 + i * 10} 170V148Q${7 + i * 10} 143 ${10 + i * 10} 148V170Z`} fill="#5b6f8c" stroke="#f6e6bf" strokeWidth="1" />)}
    <path d="M94 176V146H120V176Z" fill="#dcbd7e" stroke="#a5854a" strokeWidth="1" /><path d="M100 170V156H105V170ZM110 170V156H115V170Z" fill="#5b6f8c" />
  </CitySvg>
);
// Лондон, дальний план: красный двухэтажный автобус
const LondonBus = ({ size }) => (
  <CitySvg w={100} h={66} size={size}>
    <path d="M4 10Q4 4 10 4H88Q95 4 96 12V58H4Z" fill="#d92b2b" stroke="#8f1414" strokeWidth="1.2" />
    <path d="M9 11H25V23H9ZM29 11H45V23H29ZM49 11H65V23H49ZM69 11H85V23H69ZM9 35H25V47H9ZM29 35H45V47H29ZM49 35H65V47H49Z" fill="#cfe8f7" stroke="#8f1414" strokeWidth=".8" />
    <path d="M89 11H94V23H89ZM86 34H95V48H86Z" fill="#cfe8f7" stroke="#8f1414" strokeWidth=".8" /><rect x="70" y="34" width="12" height="23" fill="#7f1010" /><path d="M76 34V57" stroke="#d92b2b" strokeWidth="1.2" />
    <path d="M4 28H96" stroke="#fff4e0" strokeWidth="2.4" />
    <circle cx="22" cy="58" r="7.5" fill="#1d2433" /><circle cx="22" cy="58" r="3" fill="#c4ccd4" /><circle cx="80" cy="58" r="7.5" fill="#1d2433" /><circle cx="80" cy="58" r="3" fill="#c4ccd4" />
    <circle cx="94" cy="53" r="2" fill="#ffe27a" />
  </CitySvg>
);
const RomeArt = ({ size }) => (
  <CitySvg w={140} h={104} size={size}>
    <path d="M4 104V34Q8 14 42 9Q74 4 92 10V26Q106 27 106 40Q122 41 130 52Q136 58 136 66V104Z" fill="#d9b483" stroke="#94703f" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M92 26Q80 18 60 20Q36 22 22 32" fill="none" stroke="#b58d58" strokeWidth="1.2" />
    <path d="M4 40Q44 24 92 33M4 62Q44 50 106 56L136 66M4 84Q60 74 136 84" fill="none" stroke="#f1d9b2" strokeWidth="3" />
    {[[7, 24, 34, 2.2], [7, 46, 38, 0], [9, 67, 62, 0], [9, 88, 84, 0]].map(([n, y], r) => cityRow(n, (i) => {
      const x = 10 + i * (r < 2 ? 12.5 : 14);
      const up = r === 0 ? -Math.sin((i / 6) * Math.PI) * 5 + 4 : r === 1 ? -Math.sin((i / 7) * Math.PI) * 6 + 2 : -Math.sin((i / 9) * Math.PI) * 4 + 2;
      const h = r === 0 ? 9 : 13;
      return <path key={`${r}${i}`} d={`M${x} ${y + up + h}V${y + up + 3}Q${x + 3.5} ${y + up - 2} ${x + 7} ${y + up + 3}V${y + up + h}Z`} fill="#6d4a28" />;
    }))}
    <path d="M106 40V56M92 26V33" stroke="#94703f" strokeWidth="1.2" />
    <rect x="0" y="101" width="140" height="3" fill="#b58d58" />
  </CitySvg>
);
const AthensArt = ({ size }) => (
  <CitySvg w={140} h={112} size={size}>
    <path d="M0 112L8 92L24 84H118L132 94L140 112Z" fill="#b8a488" stroke="#8a775c" strokeWidth="1" /><path d="M20 92L30 112M60 90L54 112M96 90L104 112M122 94L118 104" stroke="#8a775c" strokeWidth="1.2" opacity=".6" />
    <path d="M14 26L70 4L126 26Z" fill="#fbf4e4" stroke="#b9a883" strokeWidth="1.2" strokeLinejoin="round" /><path d="M28 24L70 8L112 24Z" fill="#e4d6b8" />
    <path d="M52 23L56 16L60 23ZM66 23L70 12L74 23ZM80 23L84 16L88 23Z" fill="#fbf4e4" />
    <rect x="16" y="26" width="108" height="9" fill="#f3e8cf" stroke="#b9a883" strokeWidth="1" /><path d="M20 30.5H120" stroke="#cbb88f" strokeWidth="5" strokeDasharray="3 6" />
    <rect x="20" y="35" width="100" height="44" fill="#8f7d60" opacity=".45" />
    {cityRow(8, (i) => (
      <g key={i}>
        <rect x={18 + i * 13.4} y="35" width="10" height="3.5" fill="#fffaf0" stroke="#b9a883" strokeWidth=".6" />
        <path d={`M${20 + i * 13.4} 38.5H${26 + i * 13.4}L${26.6 + i * 13.4} 78H${19.4 + i * 13.4}Z`} fill="#fbf4e4" stroke="#b9a883" strokeWidth=".7" />
        <path d={`M${22 + i * 13.4} 40V77M${24.2 + i * 13.4} 40V77`} stroke="#d8c9a6" strokeWidth=".8" />
      </g>
    ))}
    <path d="M14 78H126V82H14ZM10 82H130V87H10Z" fill="#f3e8cf" stroke="#b9a883" strokeWidth=".8" />
  </CitySvg>
);
const IstanbulArt = ({ size }) => (
  <CitySvg w={140} h={126} size={size}>
    {[[8, 118], [26, 122], [114, 122], [132, 118]].map(([x], i) => (
      <g key={x}>
        <path d={`M${x - 3.5} ${i % 3 ? 24 : 34}L${x} ${i % 3 ? 2 : 12}L${x + 3.5} ${i % 3 ? 24 : 34}Z`} fill="#5b7f9c" stroke="#38566e" strokeWidth=".7" />
        <rect x={x - 3} y={i % 3 ? 24 : 34} width="6" height="96" fill="#f3eee3" stroke="#b5a88e" strokeWidth=".7" />
        <path d={`M${x - 5} 50H${x + 5}V54H${x - 5}ZM${x - 5} 72H${x + 5}V76H${x - 5}Z`} fill="#dccfb4" stroke="#b5a88e" strokeWidth=".6" />
      </g>
    ))}
    <path d="M70 12V20" stroke="#ffcf3a" strokeWidth="2" strokeLinecap="round" />
    <path d="M44 56Q44 20 70 20Q96 20 96 56Z" fill="#7ea4bf" stroke="#4a6c86" strokeWidth="1" /><path d="M56 55Q57 30 70 21M84 55Q83 30 70 21" fill="none" stroke="#4a6c86" strokeWidth=".8" />
    <rect x="43" y="55" width="54" height="8" fill="#f3eee3" stroke="#b5a88e" strokeWidth=".8" /><path d="M46 59H95" stroke="#6a7f94" strokeWidth="4" strokeDasharray="3 4" />
    <path d="M26 84Q26 64 44 64Q54 64 56 84ZM114 84Q114 64 96 64Q86 64 84 84ZM52 84Q52 64 70 64Q88 64 88 84Z" fill="#7ea4bf" stroke="#4a6c86" strokeWidth="1" />
    <rect x="18" y="84" width="104" height="42" fill="#efe7d6" stroke="#b5a88e" strokeWidth="1" />
    {cityRow(7, (i) => <path key={i} d={`M${24 + i * 13.6} 98V92Q${27 + i * 13.6} 87 ${30 + i * 13.6} 92V98Z`} fill="#6a7f94" />)}
    <path d="M60 126V110Q70 98 80 110V126Z" fill="#5a4a38" stroke="#fff8ea" strokeWidth="1.6" />
    {[26, 41, 88, 103].map((x) => <path key={x} d={`M${x} 126V112Q${x + 5} 104 ${x + 10} 112V126Z`} fill="#8b7a60" stroke="#fff8ea" strokeWidth="1" />)}
  </CitySvg>
);
const DubaiArt = ({ size }) => (
  <CitySvg w={120} h={178} size={size}>
    <path d="M12 178V112L30 104V178Z" fill="#8fb8cf" stroke="#56809a" strokeWidth=".8" /><path d="M94 178V96Q110 100 112 120V178Z" fill="#a9cfe0" stroke="#56809a" strokeWidth=".8" />
    <path d="M14 122H28M14 132H28M14 142H28M14 152H28M14 162H28M96 112H110M96 124H111M96 136H111M96 148H111M96 160H111" stroke="#eaf7fd" strokeWidth="1.4" />
    <path d="M62 2V36" stroke="#c9d8e2" strokeWidth="1.8" strokeLinecap="round" />
    <path d="M59 34H65V178H59Z" fill="#dcebf3" stroke="#6f93a8" strokeWidth=".7" />
    <path d="M55 58H59V178H55ZM65 48H69V178H65Z" fill="#a9c9da" stroke="#6f93a8" strokeWidth=".7" />
    <path d="M50 84H55V178H50ZM69 72H74V178H69Z" fill="#c5dde9" stroke="#6f93a8" strokeWidth=".7" />
    <path d="M44 112H50V178H44ZM74 100H80V178H74Z" fill="#93b8cc" stroke="#6f93a8" strokeWidth=".7" />
    <path d="M37 140H44V178H37ZM80 130H87V178H80Z" fill="#b4d1df" stroke="#6f93a8" strokeWidth=".7" />
    <path d="M59 60H65M55 80H69M50 100H74M44 122H80M37 148H87M37 162H87" stroke="#ffffff" strokeWidth="1.6" opacity=".8" />
    <rect x="30" y="172" width="64" height="6" rx="1" fill="#e9dcc0" stroke="#b39a74" strokeWidth=".7" />
  </CitySvg>
);
const DelhiArt = ({ size }) => (
  <CitySvg w={140} h={118} size={size}>
    <path d="M0 118V72H140V118Z" fill="#b8492f" stroke="#7c2b1a" strokeWidth="1" />
    {cityRow(14, (i) => <path key={i} d={`M${1 + i * 10} 73V67Q${5 + i * 10} 61 ${9 + i * 10} 67V73Z`} fill="#c95b3f" stroke="#7c2b1a" strokeWidth=".7" />)}
    <path d="M0 80H140M0 102H140" stroke="#e59a78" strokeWidth="1.6" />
    <rect x="46" y="38" width="48" height="80" fill="#cf6045" stroke="#7c2b1a" strokeWidth="1" />
    <path d="M56 118V84Q56 64 70 58Q84 64 84 84V118Z" fill="#7c2b1a" stroke="#f3d5bd" strokeWidth="2.4" /><path d="M62 118V90Q62 78 70 74Q78 78 78 90V118Z" fill="#451409" />
    {cityRow(7, (i) => <g key={i}><rect x={47.5 + i * 6.6} y="30" width="5" height="8" fill="#cf6045" stroke="#7c2b1a" strokeWidth=".6" /><path d={`M${47 + i * 6.6} 30Q${50 + i * 6.6} 22 ${53 + i * 6.6} 30Z`} fill="#fff4e8" stroke="#c49a80" strokeWidth=".6" /></g>)}
    {[36, 104].map((x) => (
      <g key={x}>
        <path d={`M${x - 11} 118L${x - 9} 38H${x + 9}L${x + 11} 118Z`} fill="#b8492f" stroke="#7c2b1a" strokeWidth="1" />
        <path d={`M${x - 10} 60H${x + 10}M${x - 10.5} 84H${x + 10.5}`} stroke="#e59a78" strokeWidth="2" />
        <path d={`M${x - 3} 78V70Q${x} 65 ${x + 3} 70V78ZM${x - 3} 54V47Q${x} 43 ${x + 3} 47V54ZM${x - 3} 106V96Q${x} 91 ${x + 3} 96V106Z`} fill="#451409" />
        <path d={`M${x - 11} 38H${x + 11}V34H${x - 11}Z`} fill="#f3d5bd" stroke="#7c2b1a" strokeWidth=".6" /><path d={`M${x - 7} 34V22M${x} 34V22M${x + 7} 34V22`} stroke="#cf6045" strokeWidth="2.4" />
        <path d={`M${x - 10} 22Q${x - 9} 9 ${x} 7Q${x + 9} 9 ${x + 10} 22Z`} fill="#fff4e8" stroke="#c49a80" strokeWidth=".8" /><path d={`M${x} 7V1`} stroke="#ffcf3a" strokeWidth="1.8" strokeLinecap="round" />
      </g>
    ))}
  </CitySvg>
);
const BangkokArt = ({ size }) => (
  <CitySvg w={136} h={140} size={size}>
    <path d="M28 2L25.5 34H30.5Z" fill="#ffd95a" stroke="#b98717" strokeWidth=".7" />
    <path d="M18 78Q24 60 25 34H31Q32 60 38 78Z" fill="#ffcb3a" stroke="#b98717" strokeWidth="1" /><path d="M22 50H34M20.5 60H35.5M18.5 70H37.5" stroke="#b98717" strokeWidth="1.4" />
    <path d="M8 118Q10 80 28 78Q46 80 48 118Z" fill="#ffc22a" stroke="#b98717" strokeWidth="1" /><path d="M16 114Q17 90 24 82" fill="none" stroke="#fff0b0" strokeWidth="3" strokeLinecap="round" />
    <path d="M5 118H51V125H5ZM1 125H55V132H1ZM0 132H58V140H0Z" fill="#f3e2b0" stroke="#b98717" strokeWidth=".8" />
    <path d="M96 10Q94 24 80 40H112Q98 24 96 10Z" fill="#e0533a" stroke="#ffcb3a" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M78 38Q74 50 64 60H128Q118 50 114 38Z" fill="#2f9a5a" stroke="#ffcb3a" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M70 58Q66 70 56 80H136Q126 70 122 58Z" fill="#e0533a" stroke="#ffcb3a" strokeWidth="2.4" strokeLinejoin="round" />
    <path d="M88 38L96 22L104 38Z" fill="#ffcb3a" stroke="#b98717" strokeWidth=".7" />
    <rect x="66" y="81" width="60" height="45" fill="#fffaf0" stroke="#c9b78e" strokeWidth="1" />
    {cityRow(5, (i) => <rect key={i} x={66 + i * 13.7} y="81" width="5" height="45" fill="#ffd95a" stroke="#b98717" strokeWidth=".6" />)}
    <path d="M90 126V102L96 92L102 102V126Z" fill="#a83220" stroke="#ffcb3a" strokeWidth="1.6" /><path d="M75 116V102L78 97L81 102V116ZM111 116V102L114 97L117 102V116Z" fill="#a83220" stroke="#ffcb3a" strokeWidth="1" />
    <path d="M60 126H132V133H60ZM58 133H136V140H58Z" fill="#f3e2b0" stroke="#b98717" strokeWidth=".8" />
  </CitySvg>
);
const SingaporeArt = ({ size }) => (
  <CitySvg w={140} h={124} size={size}>
    {[14, 56, 98].map((x) => (
      <g key={x}>
        <path d={`M${x} 124L${x + 5} 28H${x + 14}L${x + 13} 124Z`} fill="#d5e6f0" stroke="#7896aa" strokeWidth="1" /><path d={`M${x + 13} 124L${x + 14} 28H${x + 22}L${x + 28} 124Z`} fill="#93b3c8" stroke="#7896aa" strokeWidth="1" />
        {cityRow(9, (i) => <path key={i} d={`M${x + 3} ${38 + i * 9.5}H${x + 25}`} stroke="#ffffff" strokeWidth="1.4" opacity=".75" />)}
      </g>
    ))}
    <path d="M2 16Q4 28 16 28H124Q136 27 140 12Q112 19 70 19Q28 19 2 16Z" fill="#f4f8fb" stroke="#7896aa" strokeWidth="1.2" /><path d="M10 21Q70 26 132 20" fill="none" stroke="#7896aa" strokeWidth="1" />
    {[18, 30, 46, 62, 80, 98, 114, 126].map((x) => <circle key={x} cx={x} cy="14.5" r="3.8" fill="#3fa564" stroke="#2a7a47" strokeWidth=".6" />)}
    <path d="M0 124V116H140V124Z" fill="#e4d8bf" stroke="#b39a74" strokeWidth=".7" />
  </CitySvg>
);
const BeijingArt = ({ size }) => (
  <CitySvg w={146} h={116} size={size}>
    <path d="M44 14H102L99 6H47Z" fill="#d99a1f" stroke="#8f5f0c" strokeWidth=".8" />
    <path d="M47 12Q40 28 22 34Q24 38 30 37H116Q122 38 124 34Q106 28 99 12Z" fill="#f0b42a" stroke="#8f5f0c" strokeWidth="1" />
    <path d="M56 14L50 36M65 14L62 36M73 14V36M81 14L84 36M90 14L96 36" stroke="#c4871a" strokeWidth="1.2" />
    <rect x="36" y="37" width="74" height="9" fill="#2f6f8f" stroke="#1d4a61" strokeWidth=".7" /><path d="M38 41.5H108" stroke="#5fd0a0" strokeWidth="3" strokeDasharray="4 4" />
    <path d="M34 46Q24 58 4 64Q6 69 13 68H133Q140 69 142 64Q122 58 112 46Z" fill="#f0b42a" stroke="#8f5f0c" strokeWidth="1" />
    <path d="M44 47L32 67M55 47L48 67M65 47L63 67M81 47L83 67M91 47L98 67M102 47L114 67" stroke="#c4871a" strokeWidth="1.2" />
    <rect x="16" y="68" width="114" height="28" fill="#c0392b" stroke="#7c1f16" strokeWidth="1" />
    {cityRow(8, (i) => <rect key={i} x={17 + i * 15.3} y="68" width="5" height="28" fill="#e0533a" stroke="#7c1f16" strokeWidth=".6" />)}
    {cityRow(7, (i) => <rect key={i} x={24 + i * 15.3} y="76" width="7" height="20" fill={i === 3 ? "#3a120c" : "#7c1f16"} stroke="#f0b42a" strokeWidth=".9" />)}
    <path d="M10 96H136V102H10ZM5 102H141V109H5ZM0 109H146V116H0Z" fill="#fbf8f0" stroke="#b8b09c" strokeWidth=".8" /><path d="M60 96H86L92 116H54Z" fill="#e4dcc8" stroke="#b8b09c" strokeWidth=".8" /><path d="M58.5 101H87.5M57 106H89M55.5 111H90.5" stroke="#b8b09c" strokeWidth="1" />
  </CitySvg>
);
const TokyoArt = ({ size }) => (
  <CitySvg w={120} h={170} size={size}>
    <path d="M60 2V30" stroke="#c99a2a" strokeWidth="2.4" strokeLinecap="round" /><path d="M56 10H64M55.5 15H64.5M55 20H65M54.5 25H65.5" stroke="#c99a2a" strokeWidth="1.8" />
    {[0, 1, 2, 3, 4].map((i) => {
      const y = 30 + i * 26;
      const r = 26 + i * 6;
      const b = 13 + i * 4;
      return (
        <g key={i}>
          <rect x={60 - b} y={y + 11} width={b * 2} height="16" fill="#d8432f" stroke="#8a2214" strokeWidth=".8" />
          <rect x={60 - b + 4} y={y + 14} width={b * 2 - 8} height="10" fill="#fff4e0" /><path d={`M60 ${y + 14}V${y + 24}M${60 - b / 2} ${y + 14}V${y + 24}M${60 + b / 2} ${y + 14}V${y + 24}`} stroke="#8a2214" strokeWidth="1.4" />
          <path d={`M${60 - r - 3} ${y + 9}Q${60 - r + 10} ${y + 7} ${60 - b + 1} ${y}H${60 + b - 1}Q${60 + r - 10} ${y + 7} ${60 + r + 3} ${y + 9}L${60 + r} ${y + 13}H${60 - r}Z`} fill="#3f5a6e" stroke="#22343f" strokeWidth=".9" strokeLinejoin="round" />
        </g>
      );
    })}
    <path d="M18 160H102V165H18ZM12 165H108V170H12Z" fill="#cfd3d6" stroke="#8b949b" strokeWidth=".8" />
    <rect x="54" y="146" width="12" height="14" fill="#5a1c10" />
  </CitySvg>
);
const SydneyArt = ({ size }) => (
  <CitySvg w={146} h={96} size={size}>
    <path d="M18 82Q20 52 50 40Q48 66 56 82Z" fill="#fdfefe" stroke="#a9b7c4" strokeWidth="1.2" strokeLinejoin="round" />
    <path d="M38 82Q42 28 84 8Q78 50 92 82Z" fill="#fdfefe" stroke="#a9b7c4" strokeWidth="1.2" strokeLinejoin="round" /><path d="M84 8Q78 50 92 82H76Q66 50 84 8Z" fill="#d6e0e9" />
    <path d="M74 82Q80 40 114 24Q108 56 118 82Z" fill="#fdfefe" stroke="#a9b7c4" strokeWidth="1.2" strokeLinejoin="round" /><path d="M114 24Q108 56 118 82H104Q98 54 114 24Z" fill="#d6e0e9" />
    <path d="M104 82Q108 58 134 48Q128 66 136 82Z" fill="#fdfefe" stroke="#a9b7c4" strokeWidth="1.2" strokeLinejoin="round" /><path d="M134 48Q128 66 136 82H126Q122 66 134 48Z" fill="#d6e0e9" />
    <path d="M50 40Q48 66 56 82H46Q42 60 50 40Z" fill="#d6e0e9" />
    <path d="M50 74Q52 46 76 20M58 78Q60 52 78 32M84 76Q88 50 108 34M28 78Q30 60 46 48" fill="none" stroke="#c3d0dc" strokeWidth="1.2" />
    <path d="M8 82H142V88H8Z" fill="#d9a77c" stroke="#9a6f48" strokeWidth=".8" /><path d="M2 88H146V96H2Z" fill="#c08c60" stroke="#9a6f48" strokeWidth=".8" /><path d="M14 85H138" stroke="#7a4f2e" strokeWidth="2" strokeDasharray="5 4" />
  </CitySvg>
);
const LosAngelesArt = ({ size }) => {
  const palm = (x, y, h, k) => (
    <g key={k} fill="none" strokeLinecap="round">
      <path d={`M${x} ${y}Q${x + 4} ${y - h / 2} ${x} ${y - h}`} stroke="#7a5330" strokeWidth="3.2" />
      <path d={`M${x} ${y - h}q-9 -7 -16 2M${x} ${y - h}q9 -7 16 2M${x} ${y - h}q-7 -1 -12 9M${x} ${y - h}q7 -1 12 9M${x} ${y - h}q-3 -9 -10 -9M${x} ${y - h}q3 -9 10 -9`} stroke="#2f8a4c" strokeWidth="3.4" />
    </g>
  );
  return (
    <CitySvg w={140} h={122} size={size}>
      <path d="M0 122Q12 92 40 86Q72 78 104 86Q130 92 140 122Z" fill="#8a7a48" stroke="#5f5430" strokeWidth="1" /><path d="M16 108Q36 98 52 104M86 100Q104 96 122 108" fill="none" stroke="#6f8a48" strokeWidth="5" strokeLinecap="round" />
      <path d="M52 52Q52 28 70 28Q88 28 88 52Z" fill="#4f8f86" stroke="#2c5f58" strokeWidth="1" /><path d="M70 28V20M66 30Q62 40 62 51M74 30Q78 40 78 51" fill="none" stroke="#2c5f58" strokeWidth="1.2" />
      <rect x="50" y="52" width="40" height="34" fill="#fbf7ee" stroke="#b9ad95" strokeWidth="1" />
      <path d="M22 66Q22 54 32 54Q42 54 42 66ZM98 66Q98 54 108 54Q118 54 118 66Z" fill="#4f8f86" stroke="#2c5f58" strokeWidth="1" />
      <rect x="21" y="66" width="22" height="22" fill="#fbf7ee" stroke="#b9ad95" strokeWidth="1" /><rect x="97" y="66" width="22" height="22" fill="#fbf7ee" stroke="#b9ad95" strokeWidth="1" />
      <rect x="42" y="70" width="56" height="17" fill="#f1eadb" stroke="#b9ad95" strokeWidth="1" />
      <path d="M64 86V66Q70 60 76 66V86Z" fill="#6b5a40" /><path d="M54 74H60V82H54ZM80 74H86V82H80ZM28 73H36V82H28ZM104 73H112V82H104Z" fill="#7d93a8" />
      {palm(14, 116, 58, "a")}{palm(128, 118, 66, "b")}
    </CitySvg>
  );
};
const NewYorkArt = ({ size }) => (
  <CitySvg w={110} h={176} size={size}>
    <path d="M20 176L28 146H82L90 176Z" fill="#d6c6a6" stroke="#9a8660" strokeWidth="1" /><path d="M34 146L38 118H72L76 146Z" fill="#e6d8ba" stroke="#9a8660" strokeWidth="1" /><path d="M48 146V128H62V146Z" fill="#a99570" /><path d="M31 151H79M24 164H86" stroke="#9a8660" strokeWidth="1.2" />
    <path d="M38 118Q42 88 45 68Q47 58 55 57Q63 58 66 68Q69 90 72 118Z" fill="#6fb8a2" stroke="#3a7a68" strokeWidth="1" /><path d="M48 116Q50 90 50 70M56 116V74M64 116Q63 92 61 72M44 104Q54 92 66 74" fill="none" stroke="#3a7a68" strokeWidth="1.3" />
    <path d="M63 66Q74 54 77 34" fill="none" stroke="#3a7a68" strokeWidth="9.5" strokeLinecap="round" /><path d="M63 66Q74 54 77 34" fill="none" stroke="#7cc6b0" strokeWidth="7.5" strokeLinecap="round" />
    <path d="M73 32L75 23H81L83 32Z" fill="#c99a2a" stroke="#8a6517" strokeWidth=".8" /><path d="M78 6Q86 14 82.5 23H73.5Q70 14 78 6Z" fill="#ffb52a" stroke="#e07f1a" strokeWidth="1" />
    <path d="M46 72Q36 78 37 88" fill="none" stroke="#7cc6b0" strokeWidth="7" strokeLinecap="round" /><path d="M28 74L40 70L46 92L34 96Z" fill="#8fd2be" stroke="#3a7a68" strokeWidth="1" />
    <circle cx="55" cy="47" r="8.5" fill="#7cc6b0" stroke="#3a7a68" strokeWidth="1" /><path d="M46 42Q55 35 64 42L63 46Q55 41 47 46Z" fill="#5da78f" stroke="#3a7a68" strokeWidth=".8" />
    <path d="M47 41L38 34M50 38.5L44 28M55 37V24M60 38.5L66 28M63 41L71 35" stroke="#5da78f" strokeWidth="2.2" strokeLinecap="round" /><path d="M52 47H53.5M57 47H58.5M53 51.5Q55 53 57 51.5" stroke="#2c6353" strokeWidth="1.2" strokeLinecap="round" />
  </CitySvg>
);
const RioArt = ({ size }) => (
  <CitySvg w={146} h={118} size={size}>
    <path d="M0 118Q4 88 20 82Q36 80 44 96Q50 106 56 118Z" fill="#4f8f5a" stroke="#2f5f3a" strokeWidth="1" />
    <path d="M46 118Q56 74 72 34Q82 10 96 14Q114 20 122 60Q130 96 146 118Z" fill="#7a7062" stroke="#4f473c" strokeWidth="1.2" /><path d="M96 14Q114 20 122 60Q130 96 146 118H112Q108 60 96 14Z" fill="#5b5246" opacity=".6" />
    <path d="M78 38Q72 60 68 84M90 24Q88 50 86 76" fill="none" stroke="#9c9182" strokeWidth="2" strokeLinecap="round" /><path d="M48 116Q62 100 82 106Q110 96 142 114L146 118H46Z" fill="#4f8f5a" stroke="#2f5f3a" strokeWidth=".8" />
    <path d="M22 81L92 13" stroke="#2b3347" strokeWidth="1.2" /><path d="M56 48V54" stroke="#2b3347" strokeWidth="1.4" /><rect x="47" y="54" width="18" height="11" rx="4" fill="#ffd23f" stroke="#a06f0c" strokeWidth="1" /><path d="M50 57H62V61H50Z" fill="#5b8fc4" />
    <rect x="17" y="76" width="11" height="7" fill="#fff4e0" stroke="#a9946a" strokeWidth=".8" /><rect x="89" y="8" width="12" height="7" fill="#fff4e0" stroke="#a9946a" strokeWidth=".8" />
    <circle cx="128" cy="104" r="5" fill="#3f7f4a" /><circle cx="14" cy="104" r="5" fill="#3f7f4a" /><circle cx="30" cy="110" r="5" fill="#3f7f4a" />
  </CitySvg>
);
const CapeTownArt = ({ size }) => (
  <CitySvg w={150} h={106} size={size}>
    <path d="M0 106L14 66L24 30H118L130 58L150 106Z" fill="#7f8a78" stroke="#4d5748" strokeWidth="1.2" strokeLinejoin="round" /><path d="M36 32L30 70M50 32L48 76M66 32L68 72M82 32L80 78M98 32L102 70M112 32L120 64" stroke="#5c6656" strokeWidth="2" opacity=".75" />
    <path d="M0 106Q30 74 74 80Q120 76 150 106Z" fill="#5f8f58" stroke="#3c6438" strokeWidth=".8" />
    <path d="M18 34Q14 24 26 23Q30 13 44 18Q54 8 68 16Q82 8 92 18Q106 13 112 23Q126 24 122 34Q112 40 96 35Q80 41 64 35Q44 41 34 36Q24 40 18 34Z" fill="#ffffff" opacity=".96" />
    {["#ff8a5b", "#ffd23f", "#4fc3c7", "#ff7aa8", "#8bc34a", "#7a8cf0"].map((color, i) => (
      <g key={color}>
        <rect x={16 + i * 20} y="86" width="19" height="20" fill={color} stroke="#3a4150" strokeWidth=".7" /><rect x={15 + i * 20} y="83" width="21" height="4" fill="#fffaf0" stroke="#3a4150" strokeWidth=".6" />
        <rect x={19 + i * 20} y="91" width="5" height="6" fill="#fffaf0" stroke="#3a4150" strokeWidth=".6" /><rect x={27 + i * 20} y="92" width="5.5" height="14" fill="#fffaf0" stroke="#3a4150" strokeWidth=".6" />
      </g>
    ))}
  </CitySvg>
);
const CairoArt = ({ size }) => (
  <CitySvg w={150} h={112} size={size}>
    <path d="M94 60L124 104H64Z" fill="#dba85a" /><path d="M116 44L150 108H82Z" fill="#e6b767" stroke="#a5752c" strokeWidth=".8" /><path d="M116 44L150 108H124Z" fill="#a5752c" opacity=".6" />
    <path d="M58 4L116 108H0Z" fill="#f0c578" stroke="#a5752c" strokeWidth="1" strokeLinejoin="round" /><path d="M58 4L116 108H74Z" fill="#b98438" opacity=".75" />
    {cityRow(9, (i) => { const y = 18 + i * 10; const k = (y - 4) / 104; return <path key={i} d={`M${58 - 58 * k} ${y}H${58 + 58 * k}`} stroke="#a5752c" strokeWidth=".9" opacity=".6" />; })}
    <path d="M58 4L65.5 17.5H50.5Z" fill="#fff0cc" stroke="#a5752c" strokeWidth=".7" />
    <path d="M88 110Q88 98 100 97H128Q138 98 140 110Z" fill="#d9a04e" stroke="#7f5518" strokeWidth="1" /><path d="M78 110V104H102V110Z" fill="#d9a04e" stroke="#7f5518" strokeWidth="1" />
    <path d="M86 100L88 80Q90 72 97 72Q104 72 106 80L110 100Z" fill="#e8b65f" stroke="#7f5518" strokeWidth="1" /><path d="M87.5 86H93M86.5 92H92.5M101 86H107.5M101.5 92H109" stroke="#7f5518" strokeWidth="1.4" />
    <path d="M91 78Q97 74 103 78V88Q101 95 97 95Q93 95 91 88Z" fill="#f3cb82" stroke="#7f5518" strokeWidth=".8" /><path d="M93.5 82.5H95.5M98.5 82.5H100.5M95 90H99" stroke="#5a3a0e" strokeWidth="1.3" strokeLinecap="round" />
    <rect x="0" y="107" width="150" height="5" fill="#e0b266" />
  </CitySvg>
);
const FinishArt = ({ size }) => (
  <CitySvg w={120} h={140} size={size}>
    <path d="M30 96Q8 74 20 40M90 96Q112 74 100 40" fill="none" stroke="#c4871a" strokeWidth="3" strokeLinecap="round" />
    {[[18, 44, -30], [14, 56, -50], [15, 68, -70], [20, 80, -90], [102, 44, 30], [106, 56, 50], [105, 68, 70], [100, 80, 90]].map(([x, y, r]) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx="4" ry="8" fill="#ffcf3a" stroke="#b98717" strokeWidth=".8" transform={`rotate(${r} ${x} ${y})`} />)}
    <circle cx="60" cy="48" r="36" fill="#4aa3e8" stroke="#1f5f9c" strokeWidth="1.5" />
    <path d="M34 34Q44 20 56 24Q62 30 54 36Q56 44 46 48Q36 48 34 34ZM48 56Q58 54 60 64Q56 78 50 74Q44 64 48 56ZM68 28Q82 24 90 38Q94 50 84 52Q78 60 74 50Q64 42 68 28ZM76 64Q84 60 86 68Q80 74 76 64Z" fill="#5cc46f" stroke="#2f7f42" strokeWidth=".8" />
    <path d="M36 28Q44 17 56 15" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".6" />
    <path d="M36 82Q60 98 84 82L74 102H46Z" fill="#ffcf3a" stroke="#b98717" strokeWidth="1.2" /><path d="M54 102H66V116H54Z" fill="#f0b42a" stroke="#b98717" strokeWidth="1" /><path d="M36 116H84V126H36ZM28 126H92V140H28Z" fill="#8a4a1f" stroke="#5a2f12" strokeWidth="1" /><rect x="46" y="129" width="28" height="7" rx="2" fill="#ffcf3a" />
  </CitySvg>
);

// Санкт-Петербург — сцена целиком: небо, город на Неве, алые паруса и гранитная набережная, по которой идёт птенец.
// Линия воды всегда на высоте 218 от верха; lift — насколько поднята вода для выросшего птенца
function SpbScene({ lift = 0 }) {
  const H = 310 + lift;
  const quay = H - 34;
  const lamp = (x) => (
    <g key={x}>
      <path d={`M${x} 219V193M${x - 6} 197H${x + 6}`} stroke="#1f2440" strokeWidth="2" strokeLinecap="round" />
      {[-6, 0, 6].map((dx) => (
        <g key={dx}>
          <circle cx={x + dx} cy={dx ? 200 : 191} r="6" fill="#ffd76a" opacity=".28" />
          <circle cx={x + dx} cy={dx ? 200 : 191} r="2.6" fill="#ffe9a0" />
        </g>
      ))}
    </g>
  );
  const rostral = (x) => (
    <g transform={`translate(${x} 0)`}>
      <path d="M-6 216L-4.500 140H4.500L6 216Z" fill="#b8473a" />
      <rect x="-9" y="210" width="18" height="8" fill="#c9b7a0" />
      <rect x="-7" y="134" width="14" height="7" rx="1" fill="#c9b7a0" />
      {[156, 178, 198].map((y) => <path key={y} d={`M-4 ${y}l-10 -5 3 10 7 1M4 ${y}l10 -5 -3 10 -7 1`} fill="#3f6f5f" />)}
      <path d="M0 116c5 6 7 10 4 15-2 3-7 3-9 0-2-4 2-6 3-9 0 2 1 3 2 3 1-3 0-6 0-9z" fill="#ffb02e" />
      <circle cx="0" cy="126" r="11" fill="#ffd76a" opacity=".22" />
    </g>
  );
  return (
    <svg viewBox={`0 0 360 ${H}`} preserveAspectRatio="xMidYMax slice" width="100%" height="100%" aria-hidden="true" style={{ position: "absolute", inset: 0, display: "block" }}>
      <defs>
        <linearGradient id="spb-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8a6fb8" />
          <stop offset=".35" stopColor="#43508f" />
          <stop offset="1" stopColor="#1d2550" />
        </linearGradient>
      </defs>
      {/* белые ночи: солнце у горизонта, облака и чайки */}
      <circle cx="178" cy="168" r="34" fill="#fff0c8" opacity=".22" />
      <circle cx="178" cy="168" r="21" fill="#fff3d0" opacity=".85" />
      <g fill="#fff" opacity=".4">
        <path d="M24 108q6-14 20-9 8-11 21-3 13-2 14 12z" />
        <path d="M222 100q5-11 17-7 7-9 17-2 11-1 12 9z" />
      </g>
      <g fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round">
        <path d="M112 116q5-5 9 0 4-5 9 0M146 100q4-4 7 0 3-4 7 0M250 128q4-4 7 0 3-4 7 0" />
      </g>
      {/* дальний город: дворцы и купол Исаакия */}
      <path d="M0 218V180H22V172H36V180H52V188H128V176H140V188H214V178H236V170H244V178H268V188H330V174H360V218Z" fill="#6a5a9a" opacity=".55" />
      <g transform="translate(92 0)">
        <rect x="-30" y="176" width="60" height="42" fill="#c8b8c8" />
        <path d="M-34 178L0 164 34 178Z" fill="#b7a4b8" />
        <path d="M-24 182V216M-15 182V216M-6 182V216M3 182V216M12 182V216M21 182V216" stroke="#8d6a70" strokeWidth="3" />
        <rect x="-17" y="146" width="34" height="20" fill="#d8c8d4" />
        <path d="M-12 150V164M-6 150V164M0 150V164M6 150V164M12 150V164" stroke="#8a7a9a" strokeWidth="2" />
        <path d="M-19 147Q-19 122 0 120Q19 122 19 147Z" fill="#ffc933" stroke="#c4871a" strokeWidth="1" />
        <path d="M-9 143Q-10 128 -1 122" fill="none" stroke="#fff3c0" strokeWidth="2.5" />
        <path d="M-4 120V110H4V120M0 110V102M-3 105H3" fill="#ffe08a" stroke="#ffc933" strokeWidth="2" />
      </g>
      {rostral(30)}
      {/* разведённый мост и Петропавловский собор */}
      <g transform="translate(112 146)"><SpbBridge size={140} /></g>
      <g transform="translate(258 70)"><SpbCathedral size={102} /></g>
      {/* Нева */}
      <rect x="0" y="218" width="360" height={H - 218} fill="url(#spb-water)" />
      <path d="M0 214H360V222H0Z" fill="#8d8aa0" />
      <path d="M0 214H360" stroke="#fff" strokeWidth="2" opacity=".8" />
      {[58, 210, 250, 346].map(lamp)}
      {/* отражения: солнце, купол, шпиль */}
      <g strokeLinecap="round" fill="none">
        <path d="M160 228h36M166 236h24M157 245h30M170 254h18M164 263h26" stroke="#ffe7b0" strokeWidth="3" opacity=".5" />
        <path d="M80 228h24M84 237h14M78 247h22M88 257h10" stroke="#ffc933" strokeWidth="3" opacity=".45" />
        <path d="M298 228h24M304 237h12M300 247h18M306 257h8M303 266h12" stroke="#ffd76a" strokeWidth="3" opacity=".55" />
        <path d="M12 232h22M46 250h30M120 241h22M196 272h30M330 252h24M18 268h34M132 268h20M270 232h16" stroke="#cfd8ff" strokeWidth="1.800" opacity=".55" />
      </g>
      {/* корабль «Алые паруса» — символ белых ночей */}
      <g className="pet-anim" style={{ animation: "wiw-bob 3.6s ease-in-out infinite" }}>
        <path d="M214 250H308L296 266Q260 272 228 266Z" fill="#5a2f22" stroke="#2a140e" strokeWidth="1.5" />
        <path d="M218 253H304" stroke="#ffcf6b" strokeWidth="2" />
        <path d="M240 250V188M270 250V180M214 250L198 236" stroke="#3a2218" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M242 192q24 8 22 28-10-5-22-3zM242 222q26 7 24 23H242z" fill="#e8243c" stroke="#9a0f25" strokeWidth="1" />
        <path d="M272 184q28 10 26 33-12-6-26-4zM272 219q31 7 28 27h-28z" fill="#ff3b4e" stroke="#9a0f25" strokeWidth="1" />
        <path d="M238 196q-18 16-22 44l22-3z" fill="#e8243c" stroke="#9a0f25" strokeWidth="1" />
        <path d="M270 180l14 4-14 5z" fill="#ffd23f" />
        {[232, 250, 268, 286].map((x) => <circle key={x} cx={x} cy="261" r="2" fill="#ffe9a0" />)}
      </g>
      <path d="M208 271q8-5 16 0t16 0 16 0 16 0 16 0 16 0" fill="none" stroke="#dfe6ff" strokeWidth="2" strokeLinecap="round" opacity=".7" />
      {/* прогулочный катер */}
      <g transform="translate(112 246)">
        <path d="M0 8H46L40 17H6Z" fill="#fff" stroke="#24304a" strokeWidth="1.2" />
        <rect x="10" y="0" width="24" height="8" rx="3" fill="#ffcf4a" stroke="#24304a" strokeWidth="1.2" />
        <path d="M14 4h4M22 4h4" stroke="#2f5aa8" strokeWidth="3" />
        <path d="M-4 20q6-4 12 0t12 0 12 0 12 0" fill="none" stroke="#dfe6ff" strokeWidth="1.500" />
      </g>
      {/* гранитная набережная со снегом */}
      <rect x="0" y={quay} width="360" height="34" fill="#77728c" />
      <path d={`M0 ${quay + 12}H360M0 ${quay + 23}H360`} stroke="#5b5672" strokeWidth="1.500" />
      <path d={Array.from({ length: 10 }, (_, i) => `M${18 + i * 38} ${quay + 2}v10M${36 + i * 38} ${quay + 12}v11M${14 + i * 38} ${quay + 23}v11`).join("")} stroke="#5b5672" strokeWidth="1.500" />
      <path d={`M0 ${quay - 4}H360V${quay + 3}Q340 ${quay + 8} 322 ${quay + 3}T282 ${quay + 3}T240 ${quay + 4}T196 ${quay + 2}T150 ${quay + 4}T104 ${quay + 2}T58 ${quay + 4}T0 ${quay + 2}Z`} fill="#f4f7ff" />
    </svg>
  );
}

// Рисованные достопримечательности (справа) и дальний план (слева); у остальных городов — эмодзи
const JOURNEY_ART = {
  odesa: { right: 10, bottom: 86, art: <SeasideHotel size={128} /> },
  kyiv: { right: 10, bottom: 88, art: <KyivMotherland size={120} /> },
  minsk: { right: 14, bottom: 88, art: <MinskLibrary size={134} /> },
  moscow: { right: 10, bottom: 88, art: <MoscowTower size={104} /> },
  spb: { right: 8, bottom: 88, art: <SpbCathedral size={104} /> },
  paris: { right: 10, bottom: 88, art: <EiffelTower size={112} /> },
  helsinki: { right: 10, bottom: 88, art: <HelsinkiArt size={134} /> },
  stockholm: { right: 12, bottom: 88, art: <StockholmArt size={112} /> },
  berlin: { right: 10, bottom: 88, art: <BerlinArt size={150} /> },
  london: { right: 10, bottom: 88, art: <LondonArt size={106} /> },
  rome: { right: 10, bottom: 88, art: <RomeArt size={152} /> },
  athens: { right: 8, bottom: 88, art: <AthensArt size={152} /> },
  istanbul: { right: 10, bottom: 88, art: <IstanbulArt size={144} /> },
  dubai: { right: 10, bottom: 88, art: <DubaiArt size={108} /> },
  delhi: { right: 10, bottom: 88, art: <DelhiArt size={146} /> },
  bangkok: { right: 10, bottom: 88, art: <BangkokArt size={136} /> },
  singapore: { right: 10, bottom: 88, art: <SingaporeArt size={146} /> },
  beijing: { right: 8, bottom: 88, art: <BeijingArt size={154} /> },
  tokyo: { right: 10, bottom: 88, art: <TokyoArt size={108} /> },
  sydney: { right: 8, bottom: 88, art: <SydneyArt size={158} /> },
  la: { right: 10, bottom: 88, art: <LosAngelesArt size={146} /> },
  nyc: { right: 20, bottom: 88, art: <NewYorkArt size={100} /> },
  rio: { right: 8, bottom: 88, art: <RioArt size={152} /> },
  cape: { right: 8, bottom: 88, art: <CapeTownArt size={160} /> },
  cairo: { right: 8, bottom: 88, art: <CairoArt size={158} /> },
  finish: { right: 14, bottom: 88, art: <FinishArt size={112} /> },
};
const JOURNEY_BACK = {
  minsk: { left: "22%", bottom: 90, art: <span style={{ fontSize: 46, lineHeight: 1, letterSpacing: -10 }}>🌳🌲</span> },
  moscow: { left: "30%", bottom: 88, art: <OnionCathedral size={104} /> },
  spb: { left: "20%", bottom: 86, art: <SpbBridge size={138} /> },
  paris: { left: "28%", bottom: 90, art: <ParisArch size={86} /> },
  london: { left: "20%", bottom: 88, art: <LondonBus size={92} /> },
};

// Сцена города: цвета неба и земли + достопримечательность (эмодзи). Если положить фото в public/cities/<id>.jpg — оно покажется вместо рисунка.
const JOURNEY_SCENE = {
  odesa: ["#5ec8ff", "#ffe6b0", "#2b7fb8"], kyiv: ["#ffd86b", "#ff9ec0", "#3b6b4a"], minsk: ["#8fb8ff", "#e8f0ff", "#4a6a8a"],
  moscow: ["#ff8a6b", "#ffd1a0", "#7a2f3a"], spb: ["#a58cff", "#ffc4a0", "#2f3a6b"], helsinki: ["#7fd0ff", "#e6f6ff", "#3b6a8a"],
  stockholm: ["#ffb36b", "#ffe6a8", "#2f5f7a"], berlin: ["#7aa2d8", "#e0e6f0", "#3a4658"], paris: ["#ff9ec7", "#ffd9a8", "#3a3f6b"],
  london: ["#9aa8bd", "#dfe5ee", "#3a4150"], rome: ["#ffb347", "#ffe0a0", "#8a4a2a"], athens: ["#5fc8ff", "#fff0c4", "#a89f88"],
  istanbul: ["#ff8f6b", "#ffd36b", "#3a2f5a"], dubai: ["#ffcf6b", "#8fd8ff", "#8a6a3a"], delhi: ["#ff9a5b", "#ffe0a0", "#7a3a2a"],
  bangkok: ["#ffc86b", "#7fe0c0", "#2a6a4a"], singapore: ["#5fd0ff", "#b8ffd8", "#1f6a5a"], beijing: ["#ff7a7a", "#ffd9a8", "#6a2a2a"],
  tokyo: ["#ffa0d0", "#c8e6ff", "#3a3a6a"], sydney: ["#4ad6ff", "#ffe6c0", "#2a6a8a"], la: ["#ffa04a", "#ff6b9a", "#2a2a5a"],
  nyc: ["#6a8aff", "#ffc08a", "#1f2a4a"], rio: ["#5fe0ff", "#ffe08a", "#2a7a4a"], cape: ["#ff9a6b", "#6ad0ff", "#3a5a4a"],
  cairo: ["#ffcf6b", "#ffe9b0", "#a0702a"], finish: ["#ffe27a", "#ff9ec0", "#7a4a1a"],
};
// Сувениры: за каждый город маршрута — предмет в коллекцию
const JOURNEY_SOUVENIRS = {
  odesa: ["⚓", "Якорь", "Anchor"], kyiv: ["🌰", "Каштан", "Chestnut"], minsk: ["🧵", "Льняная нить", "Linen thread"],
  moscow: ["🔔", "Колокольчик", "Bell"], spb: ["🗝️", "Ключ от крепости", "Fortress key"], helsinki: ["🦌", "Северный олень", "Reindeer"],
  stockholm: ["🐴", "Деревянная лошадка", "Wooden horse"], berlin: ["🧱", "Кусочек стены", "Piece of the wall"], paris: ["🎨", "Палитра художника", "Artist's palette"],
  london: ["☂️", "Зонт", "Umbrella"], rome: ["🗡️", "Меч гладиатора", "Gladiator's sword"], athens: ["🌿", "Оливковая ветвь", "Olive branch"],
  istanbul: ["🧿", "Амулет", "Amulet"], dubai: ["🦅", "Сокол", "Falcon"], delhi: ["🐅", "Фигурка тигра", "Tiger figurine"],
  bangkok: ["🛺", "Тук-тук", "Tuk-tuk"], singapore: ["🌺", "Орхидея", "Orchid"], beijing: ["🐉", "Дракон", "Dragon"],
  tokyo: ["🎐", "Колокольчик ветра", "Wind chime"], sydney: ["🐨", "Плюшевая коала", "Plush koala"], la: ["🎬", "Хлопушка", "Clapperboard"],
  nyc: ["🚕", "Жёлтое такси", "Yellow cab"], rio: ["🦜", "Попугай", "Parrot"], cape: ["🐚", "Ракушка", "Seashell"],
  cairo: ["📜", "Папирус", "Papyrus"], finish: ["🌍", "Глобус чемпиона", "Champion's globe"],
};
const JOURNEY_INFO = {
  odesa: { flag: "🇺🇦", fact: ["Потёмкинская лестница — 192 ступени, и она кажется то короче, то длиннее.", "The Potemkin Stairs have 192 steps and look longer from the bottom."] },
  kyiv: { flag: "🇺🇦", fact: ["Киево-Печерская лавра основана в 1051 году.", "Kyiv Pechersk Lavra was founded in 1051."] },
  minsk: { flag: "🇧🇾", fact: ["Национальная библиотека похожа на огромный сверкающий бриллиант.", "The National Library looks like a giant sparkling diamond."] },
  moscow: { flag: "🇷🇺", fact: ["Стены Московского Кремля из красного кирпича стоят больше 500 лет.", "The red-brick walls of the Moscow Kremlin are over 500 years old."] },
  spb: { flag: "🇷🇺", fact: ["Город стоит на островах дельты Невы, а мостов в нём больше трёхсот.", "The city stands on islands of the Neva delta, with over three hundred bridges."] },
  helsinki: { flag: "🇫🇮", fact: ["В Финляндии почти столько же саун, сколько жителей.", "Finland has almost as many saunas as people."] },
  stockholm: { flag: "🇸🇪", fact: ["В музее «Васа» стоит боевой корабль 1628 года, поднятый со дна.", "The Vasa museum shows a warship from 1628 raised from the seabed."] },
  berlin: { flag: "🇩🇪", fact: ["Берлинская стена стояла 28 лет — с 1961 по 1989 год.", "The Berlin Wall stood for 28 years, from 1961 to 1989."] },
  paris: { flag: "🇫🇷", fact: ["Эйфелеву башню построили чуть больше чем за два года.", "The Eiffel Tower was built in just over two years."] },
  london: { flag: "🇬🇧", fact: ["Биг-Бен — это на самом деле колокол внутри башни.", "Big Ben is actually the bell inside the tower."] },
  rome: { flag: "🇮🇹", fact: ["Колизей вмещал около 50 000 зрителей.", "The Colosseum held around 50,000 spectators."] },
  athens: { flag: "🇬🇷", fact: ["Первые современные Олимпийские игры прошли здесь в 1896 году.", "The first modern Olympic Games took place here in 1896."] },
  istanbul: { flag: "🇹🇷", fact: ["Стамбул стоит сразу на двух континентах — в Европе и Азии.", "Istanbul spans two continents — Europe and Asia."] },
  dubai: { flag: "🇦🇪", fact: ["Бурдж-Халифа — самое высокое здание мира: 828 метров.", "Burj Khalifa is the tallest building in the world: 828 metres."] },
  delhi: { flag: "🇮🇳", fact: ["Красный форт почти двести лет был резиденцией императоров Великих Моголов.", "The Red Fort was the home of Mughal emperors for nearly two hundred years."] },
  bangkok: { flag: "🇹🇭", fact: ["Полное церемониальное название Бангкока — одно из самых длинных у городов мира.", "Bangkok's full ceremonial name is one of the longest city names in the world."] },
  singapore: { flag: "🇸🇬", fact: ["Сингапур — город-государство, в нём почти нет свободной земли, зато много садов.", "Singapore is a city-state with little free land but lots of gardens."] },
  beijing: { flag: "🇨🇳", fact: ["Запретный город — почти тысяча зданий, ему больше 500 лет.", "The Forbidden City has nearly a thousand buildings and is over 500 years old."] },
  tokyo: { flag: "🇯🇵", fact: ["Перекрёсток Сибуя за один зелёный свет переходят тысячи людей.", "Thousands of people cross Shibuya intersection on a single green light."] },
  sydney: { flag: "🇦🇺", fact: ["Сиднейскую оперу строили 14 лет.", "The Sydney Opera House took 14 years to build."] },
  la: { flag: "🇺🇸", fact: ["Голливудская надпись в 1923 году была рекламой жилого района.", "The Hollywood sign began in 1923 as a real-estate ad."] },
  nyc: { flag: "🇺🇸", fact: ["Статуя Свободы — подарок Франции, открыта в 1886 году.", "The Statue of Liberty was a gift from France, unveiled in 1886."] },
  rio: { flag: "🇧🇷", fact: ["Статуя Христа-Искупителя — 30 метров ростом, без постамента.", "Christ the Redeemer is 30 metres tall, not counting the pedestal."] },
  cape: { flag: "🇿🇦", fact: ["На пляже Боулдерс рядом с городом живут настоящие пингвины.", "Real penguins live on Boulders Beach near the city."] },
  cairo: { flag: "🇪🇬", fact: ["Пирамиде Хеопса около 4 500 лет.", "The Great Pyramid is about 4,500 years old."] },
  finish: { flag: "🏁", fact: ["Ты прошёл вокруг света — 6 300 000 шагов! Ты — легенда.", "You walked around the world — 6,300,000 steps! You're a legend."] },
};

// Карта города: её получает ходок, когда дошёл. locked — ещё не дошёл: виден только силуэт
function CityCard({ index, lang = "ru", locked = false, stepsLeft = 0, width = "100%" }) {
  const stop = JOURNEY[index];
  const scene = JOURNEY_SCENE[stop.id];
  const region = JOURNEY_REGIONS[journeyRegionOf(index)];
  const [emoji, ru, en] = JOURNEY_SOUVENIRS[stop.id];
  const name = stop.id === "finish" ? (lang === "ru" ? "Кругосветка!" : "Around the world!") : stop.name[lang === "ru" ? 0 : 1].replace(/ \(.*\)/, "");
  return (
    <div style={{ width, boxSizing: "border-box", padding: 5, borderRadius: 22, background: locked ? "#dfe4ec" : `linear-gradient(150deg,${region.from_c},#ffe9a8 48%,${region.to_c})`, boxShadow: locked ? "none" : "0 8px 18px rgba(40,60,120,.22)" }}>
      <div style={{ borderRadius: 18, overflow: "hidden", background: locked ? "#eef1f6" : "#ffffff" }}>
        <div style={{ position: "relative", height: 152, overflow: "hidden", background: locked ? "linear-gradient(180deg,#e9edf3,#d6dde7)" : `linear-gradient(180deg,${scene[0]},${scene[1]})` }}>
          <svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true" style={{ position: "absolute", left: 0, bottom: 20, width: "100%", height: 44, opacity: locked ? 0.15 : 0.28 }}>
            <path d="M0 60V40h10V25h12v20h10V15h8v30h15V30h13v20h12V20h12v22h8v18z" fill={locked ? "#6b7a90" : scene[2]} />
          </svg>
          <span aria-hidden="true" style={{ position: "absolute", left: "50%", bottom: 19, transform: "translateX(-50%) scale(.72)", transformOrigin: "50% 100%", filter: locked ? "brightness(0) invert(.55) opacity(.55)" : "none" }}>{JOURNEY_ART[stop.id].art}</span>
          <div aria-hidden="true" style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 20, background: locked ? "#c3ccd8" : scene[2] }} />
          <span style={{ position: "absolute", left: 7, top: 7, padding: "3px 7px", borderRadius: 9, background: "rgba(20,30,60,.55)", color: "#ffffff", fontSize: 10, fontWeight: 800 }}>{index + 1}/{JOURNEY.length}</span>
          <span style={{ position: "absolute", right: 7, top: 4, fontSize: 20 }}>{locked ? "🔒" : JOURNEY_INFO[stop.id].flag}</span>
        </div>
        <div style={{ padding: "8px 8px 10px", textAlign: "center" }}>
          <b style={{ display: "block", fontSize: 14, lineHeight: 1.2, color: locked ? "#6b7a90" : "#1d2735" }}>{name}</b>
          <small style={{ display: "block", marginTop: 3, fontSize: 11, color: "#6b7a90" }}>
            {locked ? (lang === "ru" ? `ещё ${stepsLeft.toLocaleString("ru-RU")} шагов` : `${stepsLeft.toLocaleString("en-US")} steps to go`) : `${emoji} ${lang === "ru" ? ru : en}`}
          </small>
        </div>
      </div>
    </div>
  );
}

// Большая картинка города с настоящим птенцом: экран путешествия и окно пройденного города
function CityBanner({ stop: here, petStage, petOutfit, petX, artId, radius = 26, children }) {
  const [photo, setPhoto] = useState("");
  // чем больше вырос птенец, тем выше полоса земли: он не закрывает собой здания
  const groundUp = [0, 0, 10, 24, 48][Math.max(1, petStage)] || 0;
  const scene = JOURNEY_SCENE[here.id] || ["#6c91da", "#e6efff", "#315da8"];
  return (
    <div style={{ position: "relative", height: 310 + groundUp, borderRadius: radius, overflow: "hidden", background: `linear-gradient(180deg,${scene[0]},${scene[1]})`, boxShadow: "0 12px 26px rgba(40,60,120,.3)" }}>
      {/* фото из public/cities, если есть, иначе нарисованная картина города */}
      <img key={here.id} src={`/cities/${here.id}.jpg`} alt="" onLoad={() => setPhoto(here.id)} onError={(event) => { event.currentTarget.style.display = "none"; }} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      {photo !== here.id && (here.id === "spb" ? (
        <>
          <SpbScene lift={groundUp} />
          <span id={artId} style={{ display: "none" }}>{JOURNEY_ART.spb.art}</span>
        </>
      ) : (
        <CityScene id={here.id} lift={groundUp} art={JOURNEY_ART[here.id].art} artId={artId} back={JOURNEY_BACK[here.id]?.art} />
      ))}
      <div aria-hidden="true" style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,rgba(0,0,0,.4) 0%,rgba(0,0,0,0) 34%)" }} />
      {here.id === "odesa" && (
        <span aria-hidden="true" style={{ position: "absolute", right: 20, bottom: 12, fontSize: 46, lineHeight: 1, filter: "drop-shadow(0 0 3px #fff) drop-shadow(0 0 3px #fff) drop-shadow(0 4px 4px rgba(0,0,0,.35))", transform: "rotate(-12deg)" }}>⚓</span>
      )}
      {here.id === "paris" && (
        <span aria-hidden="true" style={{ position: "absolute", right: 18, bottom: 14, fontSize: 50, lineHeight: 1, filter: "drop-shadow(0 4px 4px rgba(0,0,0,.35))" }}>🥐</span>
      )}
      {children}
      <div style={{ position: "absolute", left: `${petX}%`, bottom: 4, width: 150, transition: "left .8s" }}>
        <PetStage3D stage={Math.max(1, petStage)} mood="happy" outfit={petOutfit} active wander={false} facing={0.7} width={150} height={130} fallback={<PetArt stage={Math.max(1, petStage)} mood="happy" size={124} active outfit={petOutfit} />} />
      </div>
    </div>
  );
}

// Окно пройденного города: та же большая картинка и что мы там делали
function CityMemoryView({ index, lang, petStage, petOutfit }) {
  const stop = JOURNEY[index];
  const memory = CITY_MEMORIES[stop.id];
  const ru = lang === "ru" ? 0 : 1;
  const name = stop.id === "finish" ? (ru ? "Around the world!" : "Кругосветка!") : stop.name[ru].replace(/ \(.*\)/, "");
  return (
    <div style={{ borderRadius: 24, overflow: "hidden", background: "#fff", textAlign: "left", boxShadow: "0 16px 34px rgba(0,0,0,.35)" }}>
      <CityBanner stop={stop} petStage={petStage} petOutfit={petOutfit} petX={6} artId="wiw-city-art" radius={0}>
        <div style={{ position: "absolute", left: 16, top: 14, right: 16, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.45)" }}>
          <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, opacity: 0.9 }}>{ru ? "WE WERE HERE" : "МЫ ЗДЕСЬ БЫЛИ"}</div>
          <div style={{ marginTop: 4, fontSize: 24, fontWeight: 800, lineHeight: 1.15 }}>{JOURNEY_INFO[stop.id].flag} {name}</div>
        </div>
      </CityBanner>
      <div style={{ padding: "11px 14px 13px" }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: "#1d2735" }}>{memory.prop} {memory.title[ru]}</div>
        <div style={{ marginTop: 3, fontSize: 13, lineHeight: 1.45, color: "#44546b" }}>{memory.text[ru]}</div>
      </div>
    </div>
  );
}

// Картинка для аватарки из карты города: небо, земля и достопримечательность
function cityAvatar(index, art, lang) {
  return new Promise((resolve) => {
    const stop = JOURNEY[index];
    const scene = JOURNEY_SCENE[stop.id];
    const canvas = document.createElement("canvas");
    canvas.width = 320;
    canvas.height = 320;
    const ctx = canvas.getContext("2d");
    const sky = ctx.createLinearGradient(0, 0, 0, 320);
    sky.addColorStop(0, scene[0]);
    sky.addColorStop(1, scene[1]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 320, 320);
    ctx.fillStyle = scene[2];
    ctx.fillRect(0, 262, 320, 58);
    const finish = () => {
      ctx.fillStyle = "#ffffff";
      ctx.textAlign = "center";
      ctx.font = "800 30px sans-serif";
      ctx.fillText(stop.name[lang === "ru" ? 0 : 1].replace(/ \(.*\)/, ""), 160, 298, 290);
      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    if (!art) { resolve(""); return; }
    const copy = art.cloneNode(true);
    const box = (copy.getAttribute("viewBox") || "0 0 100 100").split(/[\s,]+/).map(Number);
    const fit = Math.min(270 / box[2], 236 / box[3]);
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", box[2] * fit);
    copy.setAttribute("height", box[3] * fit);
    copy.removeAttribute("style");
    const image = new Image();
    image.onload = () => {
      ctx.drawImage(image, 160 - (box[2] * fit) / 2, 266 - box[3] * fit, box[2] * fit, box[3] * fit);
      finish();
    };
    image.onerror = () => resolve("");
    image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  });
}

// Награды за уровни: монеты каждый уровень, а на некоторых — ещё и рамка или цвет обуви
const levelCoins = (level) => 10 + level * 5;
const LEVEL_ITEMS = {
  2: { kind: "skins", id: "emerald" },
  3: { kind: "frames", id: "bronze" },
  4: { kind: "skins", id: "pink" },
  6: { kind: "skins", id: "fire" },
  7: { kind: "frames", id: "violet" },
  10: { kind: "frames", id: "gold" },
  15: { kind: "frames", id: "neon" },
  8: { kind: "skins", id: "gold" },
};

// Золотые и алмазные карточки: за 10 и 25 одинаковых карточек
const GOLD_AT = 10;
const DIAMOND_AT = 25;
const TIER_REWARDS = { 1: 30, 2: 100 };
const tierOf = (count) => (count >= DIAMOND_AT ? 2 : count >= GOLD_AT ? 1 : 0);

const journeyIndexFor = (total) => {
  let found = 0;
  JOURNEY.forEach((stop, index) => {
    if (total >= stop.steps) found = index;
  });
  return found;
};

// W!W-карты — игровые коллекционные карты за игровые монеты (не криптовалюта и не настоящие инвестиции).
// У каждой карты 100 акций: можно купить карту целиком или по акциям; акции приносят дивиденды каждый день.
// Дивиденды растут, если ты ходишь (×0.5 / ×1 / ×1.5 по шагам за день), если собираешь наборы и если ловишь «карту дня» со скидкой.
const NFT_SHARES = 100;
const NFT_SELL_RATE = 0.9;
const NFT_DEAL_DISCOUNT = 0.2;
const NFT_RARITY = {
  common: { name: ["Обычная", "Common"], from: "#8fd0ff", to: "#2f6fd0", edge: ["#cfe6ff", "#6fa8f0", "#cfe6ff"], rate: 0.012, sparks: 3 },
  rare: { name: ["Редкая", "Rare"], from: "#7ff0c2", to: "#1f9b78", edge: ["#d8fff0", "#3fd0a0", "#d8fff0"], rate: 0.015, sparks: 5 },
  epic: { name: ["Эпическая", "Epic"], from: "#e0a8ff", to: "#6a2fd0", edge: ["#ffd1fb", "#9a6bff", "#7fe0ff"], rate: 0.018, sparks: 8 },
  legendary: { name: ["Легендарная", "Legendary"], from: "#ffe98a", to: "#e07a10", edge: ["#fff6c4", "#ffb11f", "#fff6c4"], rate: 0.022, sparks: 12 },
};
// наборы: собери все карты редкости целиком — получи бонус к дивидендам
const NFT_SETS = [
  { rarity: "common", bonus: 0.1 },
  { rarity: "rare", bonus: 0.15 },
  { rarity: "epic", bonus: 0.2 },
  { rarity: "legendary", bonus: 0.3 },
];
const NFT_ALL_BONUS = 0.5;
const NFT_CARDS = [
  { id: "sneaker", emoji: "👟", rarity: "common", name: ["Крылатый кроссовок", "Winged sneaker"], price: 250, sky: ["#8fe3ff", "#ffe9a8"], ground: "#4bbf6b", deco: "hills" },
  { id: "ticket", emoji: "🎫", rarity: "common", name: ["Золотой билет", "Golden ticket"], price: 400, sky: ["#ff9ad5", "#ffd27a"], ground: "#d9486f", deco: "stars" },
  { id: "compass", emoji: "🧭", rarity: "common", name: ["Компас странника", "Wanderer's compass"], price: 500, sky: ["#6fd3ff", "#3a7be0"], ground: "#2a9d8f", deco: "waves" },
  { id: "peak", emoji: "⛰️", rarity: "common", name: ["Горный пик", "Mountain peak"], price: 700, sky: ["#9ad0ff", "#ffe0f0"], ground: "#6b7fd0", deco: "hills" },
  { id: "bird", emoji: "🐦", rarity: "rare", name: ["Птица Вингс", "Wings the bird"], price: 1500, sky: ["#7ff0ff", "#a6ff9a"], ground: "#2fb36a", deco: "hills" },
  { id: "lighthouse", emoji: "🗼", rarity: "rare", name: ["Маяк дорог", "Road lighthouse"], price: 2200, sky: ["#2a3f9a", "#ff9a6b"], ground: "#143a6b", deco: "waves" },
  { id: "hourglass", emoji: "⏳", rarity: "rare", name: ["Песочные часы", "Hourglass"], price: 3000, sky: ["#ffc86b", "#ff6b9a"], ground: "#b8541f", deco: "stars" },
  { id: "map", emoji: "🗺️", rarity: "epic", name: ["Карта мира", "World map"], price: 5000, sky: ["#4ad0ff", "#7b3fe0"], ground: "#1f5fb0", deco: "waves" },
  { id: "crown", emoji: "👑", rarity: "epic", name: ["Корона марафонца", "Marathoner's crown"], price: 7000, sky: ["#ff7ad0", "#6a2fd0"], ground: "#4b1f8a", deco: "stars" },
  { id: "phoenix", emoji: "🔥", rarity: "epic", name: ["Феникс", "Phoenix"], price: 9000, sky: ["#ffb21f", "#e0245e"], ground: "#8a1230", deco: "rays" },
  { id: "diamond", emoji: "💎", rarity: "legendary", name: ["Алмазный шаг", "Diamond step"], price: 15000, sky: ["#7ffcff", "#6a5cff"], ground: "#1f2a8a", deco: "rays" },
  { id: "star", emoji: "🌟", rarity: "legendary", name: ["Звёздный путник", "Star wanderer"], price: 25000, sky: ["#2a1a6b", "#ff6bd0"], ground: "#120a3a", deco: "rays" },
];
const nftSharePrice = (card) => card.price / NFT_SHARES;
// «карта дня»: каждый день одна карта продаётся со скидкой (одинаково у всех, считается по дате)
const nftDealCard = (day) => {
  let hash = 0;
  for (let i = 0; i < day.length; i += 1) hash = (hash * 31 + day.charCodeAt(i)) % 100003;
  return NFT_CARDS[hash % NFT_CARDS.length];
};
// множитель дивидендов за день по шагам
const nftActivityMult = (daySteps) => (daySteps >= (Number(localStorage.getItem("wiw_goal")) || 12000) ? 1.5 : daySteps >= 3000 ? 1 : 0.5);
const nftSetBonus = (shares) => {
  let bonus = 0;
  let allFull = true;
  NFT_SETS.forEach((set) => {
    const cards = NFT_CARDS.filter((card) => card.rarity === set.rarity);
    if (cards.every((card) => (shares[card.id] || 0) >= NFT_SHARES)) bonus += set.bonus;
    else allFull = false;
  });
  return bonus + (allFull ? NFT_ALL_BONUS : 0);
};

function NftArt({ card, owned = 0, size = 150, deal = false }) {
  const tone = NFT_RARITY[card.rarity];
  const full = owned >= NFT_SHARES;
  const index = NFT_CARDS.findIndex((item) => item.id === card.id) + 1;
  const gid = `nft-${card.id}`;
  const rays = card.deco === "rays";
  const sparkSpots = [[24, 52], [112, 48], [30, 118], [108, 122], [70, 40], [18, 86], [122, 88], [52, 132], [92, 134], [40, 66], [100, 70], [76, 124]];
  return (
    <svg viewBox="0 0 140 188" width="100%" style={{ display: "block", maxWidth: size, filter: owned > 0 ? "drop-shadow(0 6px 10px rgba(30,40,90,.25))" : "saturate(.7) drop-shadow(0 4px 8px rgba(30,40,90,.15))" }} aria-hidden="true">
      <defs>
        <linearGradient id={`${gid}-edge`} x1="0" y1="0" x2="1" y2="1">
          {tone.edge.map((color, i) => <stop key={i} offset={i / 2} stopColor={full ? ["#fff3b0", "#ffb11f", "#fff3b0"][i] : color} />)}
        </linearGradient>
        <linearGradient id={`${gid}-card`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={tone.from} />
          <stop offset="1" stopColor={tone.to} />
        </linearGradient>
        <linearGradient id={`${gid}-sky`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={card.sky[0]} />
          <stop offset="1" stopColor={card.sky[1]} />
        </linearGradient>
        <radialGradient id={`${gid}-glow`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
          <stop offset=".55" stopColor="#ffffff" stopOpacity=".35" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${gid}-clip`}><rect x="10" y="34" width="120" height="110" rx="12" /></clipPath>
        <clipPath id={`${gid}-all`}><rect x="3" y="3" width="134" height="182" rx="18" /></clipPath>
      </defs>
      <rect x="1" y="1" width="138" height="186" rx="20" fill={`url(#${gid}-edge)`} />
      <rect x="3" y="3" width="134" height="182" rx="18" fill={`url(#${gid}-card)`} />
      <text x="70" y="21" fontSize="11.5" fontWeight="800" textAnchor="middle" fill="#ffffff" style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,.28)", strokeWidth: 2.2 }}>{card.name[0]}</text>
      <rect x="9" y="33" width="122" height="112" rx="13" fill="#ffffff" opacity=".9" />
      <g clipPath={`url(#${gid}-clip)`}>
        <rect x="10" y="34" width="120" height="110" fill={`url(#${gid}-sky)`} />
        {card.deco === "stars" && <circle cx="108" cy="58" r="13" fill="#fff6c0" opacity=".9" />}
        {card.deco === "hills" && <circle cx="106" cy="56" r="14" fill="#fff4b0" opacity=".95" />}
        {rays && (
          <g className="pet-anim" style={{ transformOrigin: "70px 88px", animation: "wiw-spin 24s linear infinite" }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <path key={i} d="M70 88 L58 -20 L82 -20 Z" fill="#ffffff" opacity=".2" transform={`rotate(${i * 30} 70 88)`} />
            ))}
          </g>
        )}
        <circle cx="70" cy="88" r="46" fill={`url(#${gid}-glow)`} />
        {card.deco === "waves" ? (
          <>
            <path d="M10 120 Q30 108 50 120 T90 120 T130 120 V144 H10 Z" fill={card.ground} opacity=".85" />
            <path d="M10 130 Q30 120 50 130 T90 130 T130 130 V144 H10 Z" fill={card.ground} />
          </>
        ) : (
          <>
            <path d="M10 126 Q40 100 70 122 Q100 104 130 124 V144 H10 Z" fill={card.ground} opacity=".8" />
            <path d="M10 134 Q50 116 80 132 Q110 120 130 132 V144 H10 Z" fill={card.ground} />
          </>
        )}
        <ellipse cx="70" cy="128" rx="26" ry="5" fill="#000" opacity=".25" />
        <text x="70" y="86" fontSize="64" textAnchor="middle" dominantBaseline="central" style={{ filter: "drop-shadow(0 4px 4px rgba(0,0,0,.35))" }}>{card.emoji}</text>
        {sparkSpots.slice(0, tone.sparks).map(([x, y], i) => (
          <path key={i} d={`M${x} ${y - 5}l1.6 3.4 3.4 1.6-3.4 1.6L${x} ${y + 5}l-1.6-3.4-3.4-1.6 3.4-1.6z`} fill="#ffffff" className="pet-anim" style={{ animation: `wiw-twinkle ${1.6 + (i % 4) * 0.5}s ease-in-out ${i * 0.25}s infinite` }} />
        ))}
      </g>
      <g clipPath={`url(#${gid}-all)`}>
        <g className="pet-anim" style={{ animation: "wiw-foil 4.5s ease-in-out infinite" }}>
          <rect x="-50" y="-10" width="30" height="210" fill="#ffffff" opacity=".28" transform="rotate(20 70 94)" />
        </g>
      </g>
      <text x="12" y="158" fontSize="9" fontWeight="800" fill="#ffffff" style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,.3)", strokeWidth: 1.6 }}>{tone.name[0].toUpperCase()}</text>
      <text x="128" y="158" fontSize="9" fontWeight="800" fill="#ffffff" textAnchor="end" style={{ paintOrder: "stroke", stroke: "rgba(0,0,0,.3)", strokeWidth: 1.6 }}>№ {String(index).padStart(3, "0")}</text>
      <rect x="10" y="164" width="120" height="16" rx="8" fill="#000000" opacity=".32" />
      <rect x="10" y="164" width={Math.max(0, Math.min(1, owned / NFT_SHARES)) * 120} height="16" rx="8" fill={full ? "#ffd75e" : "#ffffff"} opacity=".92" />
      <text x="70" y="172.5" fontSize="9.5" fontWeight="800" textAnchor="middle" dominantBaseline="central" fill={owned / NFT_SHARES > 0.5 ? "#1d2735" : "#ffffff"}>{full ? "💎 100%" : `${owned}%`}</text>
      {deal && (
        <g>
          <rect x="14" y="38" width="46" height="18" rx="9" fill="#ff3b5c" stroke="#fff" strokeWidth="1.5" />
          <text x="37" y="47.5" fontSize="9.5" fontWeight="800" textAnchor="middle" dominantBaseline="central" fill="#fff">−{Math.round(NFT_DEAL_DISCOUNT * 100)}%</text>
        </g>
      )}
    </svg>
  );
}

const FREEZE_PRICE = 50;
const FREEZE_MAX = 2;

// Выбор приза по весам (шансам) из списка призов
function pickWheelIndex(weights) {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let roll = Math.random() * total;
  for (let i = 0; i < weights.length; i += 1) {
    roll -= weights[i];
    if (roll < 0) return i;
  }
  return 0;
}

export default function App() {
  const [active, setActive] = useState("home");
  const [steps, setSteps] = useState(() => {
    // Обновления приложения никогда не стирают прогресс: старые данные только дополняются
    localStorage.setItem("wiw_progress_version", "2");
    const stored = Number(localStorage.getItem("wiw_steps")) || 0;
    const storedDay = localStorage.getItem("wiw_steps_day");
    if (storedDay && storedDay !== localDay()) {
      const realStored = realStepsFor(storedDay, stored);
      if (realStored > 0) {
        const saved = readJson("wiw_history", {});
        saved[storedDay] = Math.max(saved[storedDay] || 0, realStored);
        localStorage.setItem("wiw_history", JSON.stringify(saved));
        if (realStored >= (Number(localStorage.getItem("wiw_goal")) || 12000)) {
          const done = readJson("wiw_done_days", []);
          if (!done.includes(storedDay)) {
            done.push(storedDay);
            localStorage.setItem("wiw_done_days", JSON.stringify(done));
          }
        }
      }
      return 0;
    }
    return stored;
  });

  const [goal, setGoal] = useState(() => Number(localStorage.getItem("wiw_goal")) || 12000);
  // Вода по дням: { "2026-12-27": 5 }. Старая запись за один день переносится сама
  const [waterLog, setWaterLog] = useState(() => {
    const log = readJson("wiw_water_log", {});
    const old = readJson("wiw_water", { day: "", glasses: 0 });
    if (old.day && old.glasses > 0 && !log[old.day]) log[old.day] = old.glasses;
    return log;
  });
  useEffect(() => localStorage.setItem("wiw_water_log", JSON.stringify(waterLog)), [waterLog]);
  const [healthClaimed, setHealthClaimed] = useState(() => readJson("wiw_health_claimed", { day: "", ids: [] }));
  useEffect(() => localStorage.setItem("wiw_health_claimed", JSON.stringify(healthClaimed)), [healthClaimed]);
  const [duel, setDuel] = useState(() => readJson("wiw_duel", { day: "", wins: 0 }));
  useEffect(() => localStorage.setItem("wiw_duel", JSON.stringify(duel)), [duel]);
  const [healthRemind, setHealthRemind] = useState(() => ({ water: true, waterEvery: 120, move: true, moveAfter: 60, from: "09:00", to: "21:00", ...readJson("wiw_health_remind", {}) }));
  useEffect(() => localStorage.setItem("wiw_health_remind", JSON.stringify(healthRemind)), [healthRemind]);
  const [lastDrinkAt, setLastDrinkAt] = useState(() => Number(localStorage.getItem("wiw_last_drink")) || 0);
  useEffect(() => localStorage.setItem("wiw_last_drink", String(lastDrinkAt)), [lastDrinkAt]);
  const [lastMoveAt, setLastMoveAt] = useState(() => Number(localStorage.getItem("wiw_last_move")) || 0);
  const [clockNow, setClockNow] = useState(() => Date.now());
  const [rewardOpen, setRewardOpen] = useState("");
  const [statsTab, setStatsTab] = useState("week");
  const [lifeOpen, setLifeOpen] = useState(false);
  const [nftHelp, setNftHelp] = useState(false);
  // праздничный стиль: "auto" — по дате, "off" — выключен, или выбранный вручную
  const [seasonChoice, setSeasonChoice] = useState(() => localStorage.getItem("wiw_season") || "auto");
  const season = seasonChoice === "off" ? "" : SEASONS[seasonChoice] ? seasonChoice : seasonFor();
  const [lb, setLb] = useState(() => readJson("wiw_lb", { on: false, name: "", refresh: "", weeks: [] }));
  useEffect(() => localStorage.setItem("wiw_lb", JSON.stringify(lb)), [lb]);
  const [lbName, setLbName] = useState(() => readJson("wiw_lb", {}).name || "");
  const [lbPeriod, setLbPeriod] = useState("week");
  const [lbView, setLbView] = useState({ period: "week", list: [], place: 0, uid: "", loading: false, error: "" });
  const [lbLeaveArmed, setLbLeaveArmed] = useState(false);
  const [lbPhotoBlocked, setLbPhotoBlocked] = useState(false);
  const lbScores = useRef({ week: "", weekSteps: 0, totalSteps: 0 });
  const lbSent = useRef("");
  const lbTicket = useRef(0);
  const [petDrink, setPetDrink] = useState(0);
  const [coins, setCoins] = useState(() => Number(localStorage.getItem("wiw_coins")) || 0);
  const [notice, setNotice] = useState("");
  const [sensorState, setSensorState] = useState("ready");
  const [lang, setLang] = useState(() => localStorage.getItem("wiw_lang") || "ru");
  const [profileName, setProfileName] = useState(() => localStorage.getItem("wiw_name") || "Куп Гокуп");
  const [avatar, setAvatar] = useState(() => localStorage.getItem("wiw_avatar") || "");
  const [profileMenu, setProfileMenu] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
  const [backupOpen, setBackupOpen] = useState(false);
  const [backupText, setBackupText] = useState("");
  const [backupInput, setBackupInput] = useState("");
  const [restoreArmed, setRestoreArmed] = useState(false);
  const [reminderOn, setReminderOn] = useState(() => localStorage.getItem("wiw_reminder_on") !== "0");
  const [reminderTime, setReminderTime] = useState(() => localStorage.getItem("wiw_reminder") || "18:00");
  const [walking, setWalking] = useState(false);
  const [coupons, setCoupons] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wiw_coupons") || "[]");
    } catch {
      return [];
    }
  });
  const [couponFilter, setCouponFilter] = useState("all");
  const [bonusXp, setBonusXp] = useState(() => Number(localStorage.getItem("wiw_bonus_xp")) || 0);
  const [wheelRotation, setWheelRotation] = useState(0);
  const [wheelMessage, setWheelMessage] = useState("");
  const [wheelDate, setWheelDate] = useState(() => localStorage.getItem("wiw_wheel_date") || "");
  const [wheelSpinning, setWheelSpinning] = useState(false);
  const [claimedGoals, setClaimedGoals] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("wiw_goal_cards") || "[]");
    } catch {
      return [];
    }
  });

  // сколько раз получена каждая карточка и какие уже получены сегодня
  const [goalCounts, setGoalCounts] = useState(() => {
    const saved = readJson("wiw_goal_counts", null);
    if (saved) return saved;
    const base = {};
    readJson("wiw_goal_cards", []).forEach((step) => {
      base[step] = 1;
    });
    return base;
  });
  const [levelAwarded, setLevelAwarded] = useState(() => Number(localStorage.getItem("wiw_level_awarded")) || 1);
  // разовая поправка: у кого после перехода на «опыт за все дни» уровень прыгнул выше 3 — возвращаем на 3 (дальше опыт копится как обычно)
  const [xpOffset] = useState(() => {
    const saved = localStorage.getItem("wiw_xp_offset");
    if (saved !== null) return Number(saved) || 0;
    let offset = 0;
    if (Number(localStorage.getItem("wiw_level_awarded")) >= 4) {
      const today = localDay();
      const past = Object.entries(readJson("wiw_history", {})).reduce((sum, [day, value]) => (day === today ? sum : sum + (Number(value) || 0)), 0);
      const todaySteps = localStorage.getItem("wiw_steps_day") === today ? Number(localStorage.getItem("wiw_steps")) || 0 : 0;
      offset = Math.max(0, Math.floor((past + todaySteps) / 10) + (Number(localStorage.getItem("wiw_bonus_xp")) || 0) - 1300);
    }
    localStorage.setItem("wiw_xp_offset", String(offset));
    return offset;
  });
  const [tierAwarded, setTierAwarded] = useState(() => readJson("wiw_goal_tiers", null) || Object.fromEntries(Object.entries(goalCounts).map(([step, count]) => [step, tierOf(count)])));
  const [journeyReached, setJourneyReached] = useState(() => {
    const raw = Number(localStorage.getItem("wiw_journey_reached")) || 0;
    // маршрут стал длиннее на 3 города в начале: сдвигаем сохранённый прогресс, чтобы награды не повторялись
    if (localStorage.getItem("wiw_journey_v") !== "2") {
      localStorage.setItem("wiw_journey_v", "2");
      const shifted = raw > 0 ? raw + 3 : raw;
      localStorage.setItem("wiw_journey_reached", String(shifted));
      return shifted;
    }
    return raw;
  });
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [journeyCity, setJourneyCity] = useState("");
  const [cityView, setCityView] = useState("");
  const [soundOn, setSoundOn] = useState(() => localStorage.getItem("wiw_sound") !== "0");
  const [vibrationOn, setVibrationOn] = useState(() => localStorage.getItem("wiw_vibration") !== "0");
  const [petBoost, setPetBoost] = useState(() => Number(localStorage.getItem("wiw_pet_boost")) || 0);
  const [onboardingOpen, setOnboardingOpen] = useState(
    () => localStorage.getItem("wiw_onboarded") !== "1" && localStorage.getItem("wiw_steps_day") === null && localStorage.getItem("wiw_coins") === null
  );
  const [onboardStep, setOnboardStep] = useState(0);
  const [onboardNote, setOnboardNote] = useState("");
  const [weekOpen, setWeekOpen] = useState(false);
  const [themePref, setThemePref] = useState(() => localStorage.getItem("wiw_theme") || "light");
  const [textScale, setTextScale] = useState(() => localStorage.getItem("wiw_text_scale") || "normal");
  const [systemDark, setSystemDark] = useState(() => Boolean(window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches));
  const [nft, setNft] = useState(() => readJson("wiw_nft", { shares: {}, day: "", pending: 0 }));
  const [petOpen, setPetOpen] = useState(false);
  const [eventClaims, setEventClaims] = useState(() => readJson("wiw_event_claims", {}));
  const [petBubble, setPetBubble] = useState("");
  const [petName, setPetName] = useState(() => localStorage.getItem("wiw_pet_name") || "Вингс");
  const [petStageAwarded, setPetStageAwarded] = useState(() => Number(localStorage.getItem("wiw_pet_stage")) || 0);
  const [petPetted, setPetPetted] = useState(() => localStorage.getItem("wiw_pet_petted") || "");
  const [chestWeek, setChestWeek] = useState(() => localStorage.getItem("wiw_chest_week") || "");
  const [freezes, setFreezes] = useState(() => readJson("wiw_freezes", 1));
  const [frozenDays, setFrozenDays] = useState(() => readJson("wiw_frozen_days", []));
  const [goalToday, setGoalToday] = useState(() => readJson("wiw_goal_today", { day: "", list: [] }));
  const [selectedDay, setSelectedDay] = useState(localDay());

  const [history, setHistory] = useState(() => readJson("wiw_history", {}));
  const [doneDays, setDoneDays] = useState(() => readJson("wiw_done_days", []));
  const [questClaimed, setQuestClaimed] = useState(() => readJson("wiw_quest_claimed", { day: "", ids: [] }));

  const [owned, setOwned] = useState(() => readJson("wiw_owned", { skins: ["mint"], frames: ["plain"] }));
  const [equipped, setEquipped] = useState(() => readJson("wiw_equipped", { skins: "mint", frames: "plain", titles: "" }));
  const [collectionTab, setCollectionTab] = useState("cards");
  const [hcEnabled, setHcEnabled] = useState(() => localStorage.getItem("wiw_hc_enabled") === "1");
  const [batteryOk, setBatteryOk] = useState(null);
  const [spinCharged, setSpinCharged] = useState(0);
  const [hcNote, setHcNote] = useState("");
  const [hcToday, setHcToday] = useState(null);
  const nativeLiveRef = useRef(0);
  const hcLiveRef = useRef({ day: "", steps: 0 });
  const [daily, setDaily] = useState(() => readJson("wiw_daily", { lastDay: "", streak: 0, claimedDay: "" }));
  // отметка огня: дни текущей недели, выданные недельные призы, всего отметок и полных недель
  const [checkin, setCheckin] = useState(() => ({ week: "", days: [], paid: [], total: 0, fullWeeks: 0, ...readJson("wiw_checkin", {}) }));
  useEffect(() => localStorage.setItem("wiw_checkin", JSON.stringify(checkin)), [checkin]);
  const [seenUnlocks, setSeenUnlocks] = useState(() => readJson("wiw_seen_unlocks", null));
  const [newUnlocks, setNewUnlocks] = useState(() => readJson("wiw_new_unlocks", []));
  const [newCards, setNewCards] = useState(() => readJson("wiw_new_cards", []));

  const [bonusSteps, setBonusSteps] = useState(() => readJson("wiw_bonus_steps", { day: "", value: 0 }));

  const stepsRef = useRef(steps);
  stepsRef.current = steps;
  // шаги с колеса показываются в кольце цели, но не считаются в достижениях
  const bonusToday = bonusSteps.day === localDay() ? bonusSteps.value : 0;
  const realSteps = Math.max(0, steps - bonusToday);
  const lastSensorSteps = useRef(0);
  const sensorActiveRef = useRef(false);
  const coinRemainder = useRef(Number(localStorage.getItem("wiw_coin_remainder")) || 0);
  const darkTheme = themePref === "dark" || (themePref === "auto" && systemDark);
  setDarkMode(darkTheme);
  const L = (ru, en) => (lang === "ru" ? ru : en);
  const locale = lang === "ru" ? "ru-RU" : "en-US";

  useEffect(() => localStorage.setItem("wiw_steps", steps), [steps]);
  useEffect(() => localStorage.setItem("wiw_goal", goal), [goal]);
  useEffect(() => localStorage.setItem("wiw_coins", coins), [coins]);
  useEffect(() => localStorage.setItem("wiw_name", profileName), [profileName]);
  useEffect(() => localStorage.setItem("wiw_lang", lang), [lang]);
  useEffect(() => {
    if (avatar) localStorage.setItem("wiw_avatar", avatar);
    else localStorage.removeItem("wiw_avatar");
  }, [avatar]);
  useEffect(() => localStorage.setItem("wiw_reminder", reminderTime), [reminderTime]);
  useEffect(() => localStorage.setItem("wiw_reminder_on", reminderOn ? "1" : "0"), [reminderOn]);
  useEffect(() => localStorage.setItem("wiw_coupons", JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem("wiw_bonus_xp", bonusXp), [bonusXp]);
  useEffect(() => localStorage.setItem("wiw_wheel_date", wheelDate), [wheelDate]);
  useEffect(() => localStorage.setItem("wiw_goal_cards", JSON.stringify(claimedGoals)), [claimedGoals]);
  useEffect(() => localStorage.setItem("wiw_goal_counts", JSON.stringify(goalCounts)), [goalCounts]);
  useEffect(() => localStorage.setItem("wiw_journey_reached", String(journeyReached)), [journeyReached]);
  // какие разделы открыты сегодня (для заданий «загляни в…»)
  useEffect(() => {
    const day = localDay();
    const saved = readJson("wiw_quest_visits", { day: "" });
    const next = saved.day === day ? { ...saved } : { day };
    if (active === "stats") next.stats = true;
    if (active === "books") next.books = true;
    if (active === "profile") next.profile = true;
    if (active === "top") next.top = true;
    if (journeyOpen) next.journey = true;
    localStorage.setItem("wiw_quest_visits", JSON.stringify(next));
  }, [active, journeyOpen]);
  useEffect(() => localStorage.setItem("wiw_level_awarded", String(levelAwarded)), [levelAwarded]);
  useEffect(() => localStorage.setItem("wiw_chest_week", chestWeek), [chestWeek]);
  useEffect(() => {
    localStorage.setItem("wiw_sound", soundOn ? "1" : "0");
    localStorage.setItem("wiw_vibration", vibrationOn ? "1" : "0");
    setFeedback(soundOn, vibrationOn);
  }, [soundOn, vibrationOn]);
  // браузер разрешает звук только после первого касания — «будим» звук при любом нажатии
  useEffect(() => {
    const unlock = () => ensureAudio();
    window.addEventListener("pointerdown", unlock, { passive: true });
    return () => window.removeEventListener("pointerdown", unlock);
  }, []);
  useEffect(() => localStorage.setItem("wiw_pet_name", petName), [petName]);
  useEffect(() => localStorage.setItem("wiw_nft", JSON.stringify(nft)), [nft]);
  // тема и размер интерфейса
  useEffect(() => {
    localStorage.setItem("wiw_theme", themePref);
    localStorage.setItem("wiw_text_scale", textScale);
    document.documentElement.classList.toggle("theme-dark", darkTheme);
    document.documentElement.style.zoom = textScale === "xlarge" ? "1.25" : textScale === "large" ? "1.12" : "";
    document.documentElement.style.overflowX = textScale === "normal" ? "" : "hidden";
  }, [themePref, textScale, darkTheme]);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (event) => setSystemDark(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);
  useEffect(() => localStorage.setItem("wiw_pet_boost", String(petBoost)), [petBoost]);
  useEffect(() => localStorage.setItem("wiw_event_claims", JSON.stringify(eventClaims)), [eventClaims]);
  useEffect(() => localStorage.setItem("wiw_pet_stage", String(petStageAwarded)), [petStageAwarded]);
  useEffect(() => localStorage.setItem("wiw_pet_petted", petPetted), [petPetted]);
  useEffect(() => localStorage.setItem("wiw_goal_tiers", JSON.stringify(tierAwarded)), [tierAwarded]);
  useEffect(() => localStorage.setItem("wiw_freezes", JSON.stringify(freezes)), [freezes]);
  useEffect(() => localStorage.setItem("wiw_frozen_days", JSON.stringify(frozenDays)), [frozenDays]);
  useEffect(() => localStorage.setItem("wiw_goal_today", JSON.stringify(goalToday)), [goalToday]);
  useEffect(() => localStorage.setItem("wiw_history", JSON.stringify(history)), [history]);
  useEffect(() => localStorage.setItem("wiw_bonus_steps", JSON.stringify(bonusSteps)), [bonusSteps]);
  useEffect(() => localStorage.setItem("wiw_done_days", JSON.stringify(doneDays)), [doneDays]);
  useEffect(() => localStorage.setItem("wiw_owned", JSON.stringify(owned)), [owned]);
  useEffect(() => localStorage.setItem("wiw_equipped", JSON.stringify(equipped)), [equipped]);
  useEffect(() => localStorage.setItem("wiw_new_cards", JSON.stringify(newCards)), [newCards]);
  useEffect(() => localStorage.setItem("wiw_daily", JSON.stringify(daily)), [daily]);
  useEffect(() => localStorage.setItem("wiw_new_unlocks", JSON.stringify(newUnlocks)), [newUnlocks]);
  useEffect(() => {
    if (seenUnlocks !== null) localStorage.setItem("wiw_seen_unlocks", JSON.stringify(seenUnlocks));
  }, [seenUnlocks]);

  // Новый день — новая награда за вход (серия обрывается, если пропустить день)
  useEffect(() => {
    const check = () => {
      const today = localDay();
      setDaily((current) => {
        if (current.lastDay === today) return current;
        const streak = current.lastDay === addDays(today, -1) ? current.streak + 1 : 1;
        return { ...current, lastDay: today, streak };
      });
    };
    check();
    const onVisible = () => {
      if (document.visibilityState === "visible") check();
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, []);
  useEffect(() => localStorage.setItem("wiw_quest_claimed", JSON.stringify(questClaimed)), [questClaimed]);
  useEffect(() => localStorage.setItem("wiw_steps_day", localDay()), [steps]);

  // вода, выпитая до 14:00 (для задания)
  useEffect(() => {
    if (new Date().getHours() >= 14) return;
    const day = localDay();
    localStorage.setItem("wiw_quest_water_am", JSON.stringify({ day, glasses: waterLog[day] || 0 }));
  }, [waterLog]);

  // Прогресс заданий и отметка «цель дня выполнена»
  useEffect(() => {
    const day = localDay();
    if (new Date().getHours() < 14) {
      const saved = readJson("wiw_quest_morning", { day: "", steps: 0 });
      if (saved.day !== day || realSteps > saved.steps) {
        localStorage.setItem("wiw_quest_morning", JSON.stringify({ day, steps: realSteps }));
      }
    }
    if (realSteps > 0 && realSteps >= goal) {
      setDoneDays((list) => (list.includes(day) ? list : [...list, day].slice(-400)));
    }
  }, [realSteps, goal]);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
  };

  const archiveDay = (day, rawValue, isTotal = false) => {
    const value = isTotal ? realStepsFor(day, rawValue) : rawValue;
    if (!day || !(value > 0)) return;
    setHistory((current) => (current[day] >= value ? current : { ...current, [day]: value }));
    if (value >= (Number(localStorage.getItem("wiw_goal")) || 12000)) {
      setDoneDays((list) => (list.includes(day) ? list : [...list, day].slice(-400)));
    }
  };

  // Данные о прошлых днях из плагина (шаги, пройденные при закрытом приложении)
  const mergeNativeHistory = (days) => {
    const today = localDay();
    Object.entries(days || {}).forEach(([day, value]) => {
      if (day !== today) archiveDay(day, Number(value) || 0);
    });
  };

  const rollDayIfNeeded = () => {
    const day = localDay();
    const stored = localStorage.getItem("wiw_steps_day");
    if (stored && stored !== day) {
      archiveDay(stored, stepsRef.current, true);
      setSteps(0);
    }
    localStorage.setItem("wiw_steps_day", day);
  };

  // Шаги за сегодня = большее из «датчик телефона» и «Health Connect» (часы, Google Fit),
  // чтобы одни и те же шаги не считались дважды
  const combinedLive = () => {
    const hc = hcLiveRef.current.day === localDay() ? hcLiveRef.current.steps : 0;
    return Math.max(nativeLiveRef.current, hc);
  };
  const pushNative = (value) => {
    nativeLiveRef.current = Math.max(0, Number(value) || 0);
    applySensorTotal(combinedLive());
  };

  const loadPlugin = async () => (await import("@world-in-walk/step-counter")).WorldStepCounter;

  const pullHealth = async () => {
    if (localStorage.getItem("wiw_hc_enabled") !== "1") return;
    try {
      const plugin = await loadPlugin();
      const reading = await plugin.getHealthSteps();
      const day = localDay();
      const previous = hcLiveRef.current.day === day ? hcLiveRef.current.steps : 0;
      hcLiveRef.current = { day, steps: Math.max(previous, Number(reading.steps) || 0) };
      setHcToday(hcLiveRef.current.steps);
      applySensorTotal(combinedLive());
    } catch (error) {
      /* Health Connect временно недоступен — повторим через минуту */
    }
  };

  // Итоги прошлых дней из Health Connect (до 14 дней назад) — раз в сутки
  const syncHealthHistory = async () => {
    if (localStorage.getItem("wiw_hc_enabled") !== "1") return;
    if (localStorage.getItem("wiw_hc_hist_day") === localDay()) return;
    try {
      const plugin = await loadPlugin();
      const reply = await plugin.getHealthHistory({ days: 14 });
      mergeNativeHistory(reply.days);
      localStorage.setItem("wiw_hc_hist_day", localDay());
    } catch (error) {
      /* попробуем в следующий раз */
    }
  };

  // Работа в фоне: системная «оптимизация батареи» может усыплять шагомер
  const refreshBattery = async () => {
    try {
      const plugin = await loadPlugin();
      const status = await plugin.batteryStatus();
      setBatteryOk(Boolean(status.unrestricted));
    } catch (error) {
      /* не Android или старый плагин */
    }
  };
  const allowBackground = async () => {
    try {
      const plugin = await loadPlugin();
      await plugin.requestBatteryUnrestricted();
    } catch (error) {
      showNotice(L("Открой настройки батареи для приложения вручную", "Open the app's battery settings manually"));
    }
  };

  const toggleHealth = async () => {
    if (hcEnabled) {
      localStorage.setItem("wiw_hc_enabled", "0");
      setHcEnabled(false);
      setHcNote("");
      showNotice(L("Health Connect отключён", "Health Connect turned off"));
      return;
    }
    setHcNote(L("Проверяю Health Connect…", "Checking Health Connect…"));
    let plugin;
    try {
      plugin = await loadPlugin();
    } catch (error) {
      setHcNote(L("Health Connect работает только в приложении на Android", "Health Connect works only in the Android app"));
      return;
    }
    let status;
    try {
      status = await plugin.healthStatus();
    } catch (error) {
      setHcNote(L("В этой сборке нет поддержки Health Connect — залей все файлы плагина и пересобери приложение", "This build has no Health Connect support — upload all plugin files and rebuild") + ` (${error?.message || error})`);
      return;
    }
    if (status.state !== "available") {
      setHcNote(status.state === "update_required"
        ? L("Нужно обновить Health Connect в Google Play", "Health Connect needs an update in Google Play")
        : L("Health Connect не найден на телефоне. Установи его из Google Play (на Android 14+ он встроен в настройки)", "Health Connect was not found. Install it from Google Play (built into Settings on Android 14+)"));
      try { await plugin.openHealthConnectInstall(); } catch (error) { /* нет Google Play */ }
      return;
    }
    let result = { granted: Boolean(status.granted) };
    if (!result.granted) {
      try {
        result = await plugin.requestHealthPermission();
      } catch (error) {
        setHcNote(L("Не удалось открыть окно разрешений", "Could not open the permission screen") + ` (${error?.message || error})`);
        return;
      }
    }
    if (!result.granted) {
      setHcNote(L("Разрешение не выдано. В окне Health Connect включи «Шаги» и нажми «Разрешить»", "Permission was not granted. In Health Connect turn on Steps and tap Allow"));
      return;
    }
    localStorage.setItem("wiw_hc_enabled", "1");
    setHcEnabled(true);
    setHcNote("");
    await pullHealth();
    await syncHealthHistory();
    showNotice(L("Health Connect подключён", "Health Connect connected"));
  };

  // Принимает "шаги за сегодня" от датчика и добавляет к шагам только разницу,
  // поэтому бонусные шаги с колеса не пропадают, а шаги, пройденные при закрытом
  // приложении, догоняются при следующем запуске.
  const applySensorTotal = (rawValue) => {
    const live = Math.max(0, Number(rawValue || 0));
    const day = localDay();
    const savedDay = localStorage.getItem("wiw_sensor_day");
    const saved = Number(localStorage.getItem("wiw_sensor_last")) || 0;
    let delta = 0;
    if (savedDay === day) {
      delta = live >= saved ? live - saved : live;
      if (delta > 0 && delta < 100000) setSteps((value) => value + delta);
      else delta = 0;
    } else {
      const prevDay = localStorage.getItem("wiw_steps_day");
      if (prevDay && prevDay !== day) archiveDay(prevDay, stepsRef.current, true);
      localStorage.setItem("wiw_steps_day", day);
      delta = savedDay ? live : 0;
      setSteps(live);
      if (!savedDay) coinRemainder.current = live % 100;
    }
    localStorage.setItem("wiw_sensor_day", day);
    localStorage.setItem("wiw_sensor_last", String(live));
    lastSensorSteps.current = live;
    if (delta > 0 && delta <= 25) {
      // идёт ли человек непрерывно (для задания «без остановки»)
      const now = Date.now();
      const lastWalk = Number(localStorage.getItem("wiw_walk_last")) || 0;
      let start = Number(localStorage.getItem("wiw_walk_start")) || now;
      if (!lastWalk || now - lastWalk > 90000) start = now;
      localStorage.setItem("wiw_walk_last", String(now));
      localStorage.setItem("wiw_walk_start", String(start));
      const best = readJson("wiw_quest_session", { day: "", ms: 0 });
      if (best.day !== day || now - start > best.ms) {
        localStorage.setItem("wiw_quest_session", JSON.stringify({ day, ms: now - start }));
      }
    }
    if (delta > 0) {
      const movedAt = Date.now();
      localStorage.setItem("wiw_last_move", String(movedAt));
      setLastMoveAt(movedAt);
      coinRemainder.current += delta;
      const earned = Math.floor(coinRemainder.current / 100);
      coinRemainder.current %= 100;
      localStorage.setItem("wiw_coin_remainder", String(coinRemainder.current));
      if (earned > 0) setCoins((value) => value + earned);
      setWalking(true);
      window.clearTimeout(window.__wiwWalkTimer);
      window.__wiwWalkTimer = window.setTimeout(() => setWalking(false), 900);
    }
  };

  // silent = true: запуск без запросов и сообщений (при открытии приложения)
  const startSensor = async (silent = false) => {
    try {
      const { WorldStepCounter } = await import("@world-in-walk/step-counter");
      let permission = await WorldStepCounter.checkPermissions();
      if (permission.activityRecognition !== "granted") {
        if (silent) return;
        permission = await WorldStepCounter.requestPermissions();
      }
      if (permission.activityRecognition !== "granted") {
        permission = await WorldStepCounter.checkPermissions();
      }
      if (permission.activityRecognition !== "granted") {
        setSensorState("denied");
        if (!silent) showNotice(L("Разрешите физическую активность в настройках телефона", "Allow physical activity in phone settings"));
        return;
      }
      // один раз просим разрешение на значок шагомера в шторке (Android 13+)
      if (!localStorage.getItem("wiw_notif_asked")) {
        localStorage.setItem("wiw_notif_asked", "1");
        await WorldStepCounter.requestPermissions();
      }
      const available = await WorldStepCounter.isAvailable();
      if (!available.stepCounting) {
        setSensorState("unavailable");
        return;
      }
      try {
        const nativeHistory = await WorldStepCounter.getHistory();
        mergeNativeHistory(nativeHistory.days);
      } catch (error) {
        /* старая версия плагина без истории — не страшно */
      }
      const currentMeasurement = await WorldStepCounter.getMeasurement();
      pushNative(currentMeasurement.numberOfSteps);
      await WorldStepCounter.removeAllListeners();
      await WorldStepCounter.addListener("measurement", (measurement) => pushNative(measurement.numberOfSteps));
      await WorldStepCounter.startMeasurementUpdates();
      sensorActiveRef.current = true;
      setSensorState("active");
    } catch (error) {
      console.warn("Pedometer unavailable", error);
      if (!silent) setSensorState("unavailable");
    }
  };

  // Шагомер включается сам при открытии приложения и при возврате в него
  useEffect(() => {
    startSensor(true);
    pullHealth();
    syncHealthHistory();
    refreshBattery();
    const healthTimer = window.setInterval(() => {
      if (document.visibilityState === "visible") pullHealth();
    }, 60000);
    const onVisible = () => {
      if (document.visibilityState === "visible") {
        startSensor(true);
        pullHealth();
        syncHealthHistory();
        refreshBattery();
      }
    };
    document.addEventListener("visibilitychange", onVisible);
    // Подстраховка: раз в секунду сверяемся с датчиком, чтобы ни один шаг не потерялся
    const poll = window.setInterval(async () => {
      rollDayIfNeeded();
      if (!sensorActiveRef.current || document.visibilityState !== "visible") return;
      try {
        const { WorldStepCounter } = await import("@world-in-walk/step-counter");
        const measurement = await WorldStepCounter.getMeasurement();
        pushNative(measurement.numberOfSteps);
      } catch (error) {
        /* ничего: следующая проверка через секунду */
      }
    }, 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(poll);
      window.clearInterval(healthTimer);
    };
  }, []);

  const progress = Math.min(100, (steps / goal) * 100);
  // опыт копится за все дни, а не только за сегодня — уровень с новым днём не сбрасывается
  const xpSteps = Object.entries(history).reduce((sum, [day, value]) => (day === localDay() ? sum : sum + (Number(value) || 0)), 0) + steps;
  const xp = Math.max(0, Math.floor(xpSteps / 10) + bonusXp - xpOffset);
  const level = 1 + Math.floor(xp / 500);
  const levelNames = lang === "ru"
    ? ["Новичок", "Исследователь", "Следопыт", "Покоритель", "Марафонец"]
    : ["Starter", "Explorer", "Trailblazer", "Conqueror", "Marathoner"];
  const levelName = levelNames[Math.min(level - 1, levelNames.length - 1)];
  const levelProgress = Math.min(100, Math.round(((xp % 500) / 500) * 100));
  const goalOptions = [1000, 3000, 5000, 8000, 10000, 12000, 20000];

  const goalCards = [
    { steps: 1000, title: L("Первый шаг", "First Step"), subtitle: L("Карта начала пути", "The beginning of the journey"), tone: "mint" },
    { steps: 3000, title: L("Городской ходок", "City Walker"), subtitle: L("Карта ритма города", "The city rhythm card"), tone: "blue" },
    { steps: 5000, title: L("Следопыт", "Trail Seeker"), subtitle: L("Карта уверенного маршрута", "The confident route card"), tone: "orange" },
    { steps: 8000, title: L("Покоритель дня", "Day Conqueror"), subtitle: L("Карта большой цели", "The big goal card"), tone: "purple" },
    { steps: 10000, title: L("Марафонец", "Marathoner"), subtitle: L("Карта десяти тысяч шагов", "The ten-thousand-step card"), tone: "gold" },
    { steps: 12000, title: L("Мастер движения", "Movement Master"), subtitle: L("Карта выносливости", "The endurance card"), tone: "teal" },
    { steps: 20000, title: "MAX", subtitle: L("Легендарная карта", "The legendary card"), tone: "red" },
  ];

  useEffect(() => {
    // Каждый день — новые карточки за каждую достигнутую цель.
    // Карточки, которых ещё не было, выдаются и за лучший день в истории.
    const today = localDay();
    const awardedToday = goalToday.day === today ? goalToday.list : [];
    const bestPast = Math.max(0, ...Object.values(history));
    const earned = goalCards.filter((card) => {
      const dailyDue = steps >= card.steps && !awardedToday.includes(card.steps);
      const firstTime = !claimedGoals.includes(card.steps) && bestPast >= card.steps;
      return dailyDue || firstTime;
    });
    if (!earned.length) return;
    const ids = earned.map((card) => card.steps);
    setGoalToday({ day: today, list: [...new Set([...awardedToday, ...ids.filter((id) => steps >= id)])] });
    setGoalCounts((current) => {
      const next = { ...current };
      ids.forEach((id) => {
        next[id] = (next[id] || 0) + 1;
      });
      return next;
    });
    setClaimedGoals((items) => [...new Set([...items, ...ids])]);
    // карточки всплывут на главном экране, даже если получены, пока приложение было закрыто
    setNewCards((items) => [...items, ...ids]);
  }, [steps, history]);

  const goalLabel = goal >= 20000 ? "MAX" : goal.toLocaleString(locale);
  const cycleGoal = () => {
    const index = goalOptions.indexOf(goal);
    setGoal(goalOptions[(index + 1) % goalOptions.length]);
  };

  const explainLife = () => setLifeOpen(true);
  const distance = (steps * 0.00072).toFixed(1);
  const lifeMinutes = lifeMinutesFor(realSteps);
  const filteredCoupons = coupons.filter((coupon) => couponFilter === "all" || coupon.status === couponFilter);

  const buyCoupon = (title, cost) => {
    if (coins < cost) {
      showNotice(L(`Нужно ещё ${cost - coins} монет`, `${cost - coins} more coins needed`));
      return;
    }
    setCoins((value) => value - cost);
    setCoupons((items) => [
      { id: `${Date.now()}-${title}`, title, status: "unused", createdAt: new Date().toLocaleDateString() },
      ...items,
    ]);
    showNotice(L("Купон сохранён в разделе ниже", "Coupon saved below"));
  };

  const useCoupon = (id) => {
    setCoupons((items) => items.map((coupon) => (coupon.id === id ? { ...coupon, status: "used" } : coupon)));
  };

  const calories = Math.round(steps * 0.045);

  const wheelPrizes = [
    { label: L("+1 монета", "+1 coin"), type: "coins", value: 1, tier: "common", weight: 20 },
    { label: "+10 XP", type: "xp", value: 10, tier: "common", weight: 16 },
    { label: L("+2 монеты", "+2 coins"), type: "coins", value: 2, tier: "common", weight: 13 },
    { label: L("+10 монет", "+10 coins"), type: "coins", value: 10, tier: "epic", weight: 4 },
    { label: L("+300 к росту птицы 🐣", "+300 bird growth 🐣"), type: "pet", value: 300, tier: "common", weight: 12 },
    { label: "+25 XP", type: "xp", value: 25, tier: "rare", weight: 8 },
    { label: L("+15 монет", "+15 coins"), type: "coins", value: 15, tier: "epic", weight: 2 },
    { label: L("+1000 к росту птицы 🐥", "+1000 bird growth 🐥"), type: "pet", value: 1000, tier: "rare", weight: 7 },
    { label: L("+3 монеты", "+3 coins"), type: "coins", value: 3, tier: "rare", weight: 8 },
    { label: "+100 XP", type: "xp", value: 100, tier: "epic", weight: 3 },
    { label: L("+5 монет", "+5 coins"), type: "coins", value: 5, tier: "rare", weight: 7 },
  ];
  const wheelFaces = [
    ["+1", L("мон.", "coin")],
    ["+10", "XP"],
    ["+2", L("мон.", "coins")],
    ["+10", L("мон.", "coins")],
    ["+300", L("рост", "grow")],
    ["+25", "XP"],
    ["+15", L("мон.", "coins")],
    ["+1000", L("рост", "grow")],
    ["+3", L("мон.", "coins")],
    ["+100", "XP"],
    ["+5", L("мон.", "coins")],
  ];
  const wheelColors = ["#ef9a72", "#7ca5e5", "#a9d95c", "#f5c542", "#a98be0", "#6cc3a5", "#f5c542", "#e56f6f", "#7ca5e5", "#f5c542", "#6cc3a5"];
  const wheelStep = 360 / wheelPrizes.length;
  const wheelPoint = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return `${(100 + radius * Math.sin(rad)).toFixed(2)} ${(100 - radius * Math.cos(rad)).toFixed(2)}`;
  };
  const wheelSector = (index) =>
    `M100 100 L${wheelPoint(index * wheelStep, 94)} A94 94 0 0 1 ${wheelPoint((index + 1) * wheelStep, 94)} Z`;

  const todayKey = localDay();
  const wheelAvailable = wheelDate !== todayKey;
  const spinCost = 5;
  const canSpinWheel = wheelAvailable || coins >= spinCost;

  const spinWheel = () => {
    if (wheelSpinning) return;

    if (!wheelAvailable && coins < spinCost) {
      showNotice(L(`Нужно ${spinCost} монет для дополнительного прокрута`, `${spinCost} coins needed for an extra spin`));
      return;
    }

    if (!wheelAvailable) {
      setCoins((value) => value - spinCost);
    }
    setSpinCharged(wheelAvailable ? 0 : spinCost);

    setWheelSpinning(true);

    const index = pickWheelIndex(wheelPrizes.map((item) => item.weight));
    const prize = wheelPrizes[index];

    const sectorCenter = index * wheelStep + wheelStep / 2;
    const jitter = (Math.random() - 0.5) * wheelStep * 0.6;
    setWheelRotation((value) => {
      const current = ((value % 360) + 360) % 360;
      const target = (((-(sectorCenter + jitter)) % 360) + 360) % 360;
      const delta = (((target - current) % 360) + 360) % 360;
      return value + 360 * 5 + delta;
    });

    setWheelDate(todayKey);
    localStorage.setItem("wiw_quest_spin", todayKey);
    const spinsToday = readJson("wiw_quest_spins", { day: "", count: 0 });
    localStorage.setItem("wiw_quest_spins", JSON.stringify({ day: todayKey, count: spinsToday.day === todayKey ? spinsToday.count + 1 : 1 }));

    // щелчки: чем ближе к остановке, тем реже
    for (let i = 1; i <= 26; i += 1) {
      window.setTimeout(() => playSound("tick"), 4200 * Math.pow(i / 26, 1.9));
    }
    window.setTimeout(() => {
      if (prize.type === "coins") {
        setCoins((value) => Math.max(0, value + prize.value));
      }

      if (prize.type === "pet") {
        // рост питомца: добавляется к его «возрасту» (в шагах), но не к дневным шагам и не к достижениям
        setPetBoost((value) => value + prize.value);
        setPetHop((value) => value + 1);
        showNotice(L(`🐣 Птица выросла: +${prize.value.toLocaleString(locale)} к росту`, `🐣 Your bird grew: +${prize.value.toLocaleString(locale)} growth`));
      }

      if (prize.type === "xp") {
        setBonusXp((value) => value + prize.value);
      }

      if (prize.type === "surprise") {
        const surprise = Math.floor(Math.random() * 4);

        if (surprise === 0) {
          setCoins((v) => v + 100);
          setWheelMessage("🎉 +100 WW");
        }
        if (surprise === 1) {
          setBonusXp((v) => v + 150);
          setWheelMessage("🎉 +150 XP");
        }
        if (surprise === 2) {
          setCoins((v) => v + 75);
          setWheelMessage("🎁 +75 WW");
        }
        if (surprise === 3) {
          setWheelMessage(L("🏆 Редкий приз", "🏆 Rare prize"));
        }

        setWheelSpinning(false);
        setSpinCharged(0);
        return;
      }

      if (prize.type === "coupon") {
        setCoupons((items) => [
          {
            id: `${Date.now()}-wheel`,
            title: L("Приз колеса фортуны", "Fortune wheel prize"),
            status: "unused",
            createdAt: new Date().toLocaleDateString(),
          },
          ...items,
        ]);
      }

      setWheelMessage(`${prize.tier === "epic" ? "🏆 " : prize.tier === "rare" ? "✨ " : ""}${prize.label}`);
      playSound(prize.tier === "epic" ? "winEpic" : prize.tier === "rare" ? "winRare" : "win");
      buzz(prize.tier === "epic" ? [60, 40, 60, 40, 140] : prize.tier === "rare" ? [50, 40, 90] : 45);
      setWheelSpinning(false);
      setSpinCharged(0);
    }, 4500);
  };


  const fortuneCard = (
    <>
      <div className="section-heading compact">
        <h3>{L("Колесо фортуны", "Fortune wheel")}</h3>
      </div>
      <div className="fortune-card" style={{ gap: 12, ...(textScale === "xlarge" ? { flexDirection: "column", alignItems: "center" } : {}) }}>
        <div className="fw-stage" style={{ position: "relative", flex: "none", width: 160, height: 160, marginTop: 6 }}>
          <div className="fw-pointer" style={{ position: "absolute", top: -12, left: "50%", transform: "translateX(-50%)", zIndex: 3, width: 0, height: 0, borderLeft: "10px solid transparent", borderRight: "10px solid transparent", borderTop: "20px solid #fff" }} />
          <div className="fw-rim" style={{ width: "100%", height: "100%", boxSizing: "border-box", borderRadius: "50%", padding: 6, background: "linear-gradient(180deg,#f8d77a,#c8932b)", boxShadow: "0 4px 0 #a5731c" }}>
            <svg className="fw-wheel" viewBox="0 0 200 200" style={{ display: "block", width: "100%", height: "100%", borderRadius: "50%", transform: `rotate(${wheelRotation}deg)`, transition: "transform 4.2s cubic-bezier(.12,.6,.08,1)", boxShadow: "0 0 0 3px #fff3c4" }}>
              {wheelPrizes.map((prize, index) => {
                const face = wheelFaces[index];
                const mid = index * wheelStep + wheelStep / 2;
                return (
                  <g key={index}>
                    <path d={wheelSector(index)} fill={wheelColors[index]} stroke="#fff8d6" strokeWidth="1.6" />
                    <g transform={`rotate(${mid - 90} 100 100)`} fill="#14214d" textAnchor="end" fontWeight="800">
                      {face.length === 1 ? (
                        <text x="186" y="100" dominantBaseline="central" fontSize="17">{face[0]}</text>
                      ) : (
                        <>
                          <text x="186" y="91" dominantBaseline="central" fontSize="18">{face[0]}</text>
                          <text x="186" y="109" dominantBaseline="central" fontSize="13.5">{face[1]}</text>
                        </>
                      )}
                    </g>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="fw-hub" style={{ position: "absolute", top: "50%", left: "50%", width: 38, height: 38, transform: "translate(-50%,-50%)", zIndex: 2, display: "flex", alignItems: "center", justifyContent: "center", borderRadius: "50%", background: "#1b2f66", border: "3px solid #fff3c4", boxSizing: "border-box", color: "#fff", fontSize: 12, fontWeight: 800 }}>WW</div>
        </div>
        <div className="fortune-copy" style={{ flex: "1 1 0", minWidth: 0, ...(textScale === "xlarge" ? { width: "100%", textAlign: "center" } : {}) }}>
          <b>{wheelAvailable ? L("Бесплатный прокрут", "Free spin") : L("Дополнительный прокрут", "Extra spin")}</b>
          <small>
            {wheelAvailable
              ? L("Один прокрут в день. Дополнительные — за 5 монет.", "One spin per day. Extra spins cost 5 coins.")
              : L("Каждый прокрут — выигрыш! Редкие призы: ✨ и 🏆. Дополнительный — 5 монет.", "Every spin wins! Rare prizes: ✨ and 🏆. Extra spin costs 5 coins.")}
          </small>
          <button onClick={spinWheel} disabled={!canSpinWheel || wheelSpinning} style={{ minWidth: 0, width: "100%", maxWidth: "100%", boxSizing: "border-box", justifyContent: "center", padding: "9px 6px", gap: 4, fontSize: 11, whiteSpace: "nowrap" }}>
            <Icon name="wheel" size={15} />{" "}
            {wheelSpinning
              ? L("Крутится...", "Spinning...")
              : wheelAvailable
                ? L("Крутить бесплатно", "Free spin")
                : <><span>{L("Играть за 5", "Play for 5")}</span><CoinWW size={22} /></>}
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 9, fontSize: 11, color: "rgba(255,255,255,.82)" }}>
            <span>{L("Ваш баланс:", "Your balance:")}</span>
            <b style={{ color: "#fff", fontSize: 14 }}>{coins}</b>
            <CoinWW size={18} />
            {spinCharged > 0 && <span style={{ padding: "2px 7px", borderRadius: 8, background: "rgba(255,120,110,.25)", color: "#ffb3ab", fontWeight: 800 }}>−{spinCharged}</span>}
          </div>
          {wheelMessage && <strong className="fortune-prize">{wheelMessage}</strong>}
        </div>
      </div>
    </>
  );

  const addSteps = (amount) => {
    setSteps((v) => v + amount);
    setCoins((v) => v + Math.floor(amount / 100));
    showNotice(L(`+${amount.toLocaleString(locale)} шагов добавлено`, `+${amount.toLocaleString(locale)} steps added`));
  };

  const stats = useMemo(
    () => [
      { icon: "feet", value: steps.toLocaleString(locale), label: L("шагов", "steps"), tone: "blue" },
      { icon: "route", value: distance, label: L("км", "km"), tone: "green" },
      { icon: "flame", value: calories, label: L("ккал", "kcal"), tone: "orange" },
    ],
    [steps, distance, calories, lang]
  );

  const sensorLabel =
    sensorState === "active"
      ? L("Датчик работает — шаги считаются автоматически", "Sensor is active — steps are counted automatically")
      : sensorState === "denied"
        ? L("Нет разрешения на физическую активность", "Physical activity permission is missing")
        : sensorState === "unavailable"
          ? L("Датчик шагов не найден на телефоне", "Step sensor is not available")
          : L("Нажмите «Включить шагомер», чтобы начать подсчёт", "Tap Enable step counter to start");

  const openPermissionSettings = async () => {
    try {
      const { WorldStepCounter } = await import("@world-in-walk/step-counter");
      await WorldStepCounter.openSettings();
    } catch (error) {
      console.warn("Cannot open app settings", error);
    }
  };
  // ---------- Задания дня ----------
  // Каждый день набор из 5 заданий, выбранных из большого списка (одинаковый в течение дня)
  const dayNow = localDay();
  const dayHash = [...dayNow].reduce((sum, char, index) => sum + char.charCodeAt(0) * (index + 3), 0);
  let questSeed = (dayHash * 2654435761) % 4294967296;
  const questRand = () => {
    questSeed = (questSeed * 1664525 + 1013904223) % 4294967296;
    return questSeed / 4294967296;
  };
  questRand();
  questRand();
  const pickOne = (list) => list[Math.floor(questRand() * list.length)];

  const morningSaved = readJson("wiw_quest_morning", { day: "", steps: 0 });
  const sessionSaved = readJson("wiw_quest_session", { day: "", ms: 0 });
  const visitsSaved = readJson("wiw_quest_visits", { day: "" });
  const spinsSaved = readJson("wiw_quest_spins", { day: "", count: 0 });
  const visited = (key) => (visitsSaved.day === dayNow && visitsSaved[key] ? 1 : 0);
  const stepsFmt = (value) => value.toLocaleString(locale);
  // цели подстраиваются под твою цель дня: не на пару минут и не на весь день
  const near = (value) => Math.min(9000, Math.max(2500, Math.round(value / 500) * 500));
  const share = pickOne([0.5, 0.6, 0.7, 0.8]);
  const stepTarget = near(goal * share);
  const kmTarget = Math.round(stepTarget * 0.00072 * 2) / 2;
  const kcalTarget = Math.round((stepTarget * 0.045) / 10) * 10;
  const overTarget = Math.min(15000, Math.round((goal * 1.15) / 500) * 500);
  const yesterdayValue = history[addDays(dayNow, -1)] || 0;
  const beatTarget = Math.min(12000, Math.max(3000, yesterdayValue + 300));
  const lastDays = Array.from({ length: 7 }, (_, i) => history[addDays(dayNow, -i - 1)] || 0).filter((value) => value > 0);
  const weekAverage = lastDays.length ? lastDays.reduce((sum, value) => sum + value, 0) / lastDays.length : 0;
  const averageTarget = Math.min(12000, Math.max(3500, Math.round((weekAverage * 1.1) / 100) * 100));
  const morningTarget = pickOne([1500, 2000, 2500, 3000]);
  const walkMinutes = pickOne([10, 12, 15]);
  const waterTarget = pickOne([5, 6, 8]);
  const minutesTarget = pickOne([25, 30, 40]);
  const earlyWater = pickOne([3, 4]);
  const waterNow = waterLog[dayNow] || 0;
  const earlySaved = readJson("wiw_quest_water_am", { day: "", glasses: 0 });
  const km = L("км", "km");
  const glasses = L("ст.", "gl.");
  const minShort = L("мин", "min");

  // из каждой группы берётся одно задание
  const questPool = {
    distance: [
      { id: "steps", emoji: "👣", title: L(`Пройди ${stepsFmt(stepTarget)} шагов`, `Walk ${stepsFmt(stepTarget)} steps`), progress: realSteps, target: stepTarget, coins: 3 },
      { id: "km", emoji: "🗺️", title: L(`Преодолей ${kmTarget} км`, `Cover ${kmTarget} km`), progress: realSteps, target: Math.round(kmTarget / 0.00072 / 100) * 100, display: (n) => (n * 0.00072).toFixed(1), unit: km, coins: 3 },
      { id: "kcal", emoji: "🔥", title: L(`Сожги ${kcalTarget} ккал`, `Burn ${kcalTarget} kcal`), progress: realSteps, target: Math.round(kcalTarget / 0.045 / 100) * 100, display: (n) => String(Math.round(n * 0.045)), unit: L("ккал", "kcal"), coins: 3 },
    ],
    challenge: [
      { id: "goal", emoji: "🎯", title: L("Выполни цель дня", "Reach your daily goal"), progress: realSteps, target: goal, coins: 5 },
      { id: "over", emoji: "🚀", title: L(`Перевыполни цель: ${stepsFmt(overTarget)}`, `Beat your goal: ${stepsFmt(overTarget)}`), progress: realSteps, target: overTarget, coins: 6 },
      { id: "beat", emoji: "⚔️", title: L("Обгони себя вчерашнего", "Beat yesterday"), progress: realSteps, target: beatTarget, coins: 5 },
      { id: "average", emoji: "📈", title: L("Пройди больше, чем в среднем за неделю", "Walk more than your weekly average"), progress: realSteps, target: averageTarget, coins: 5 },
    ],
    timing: [
      { id: "morning", emoji: "🌅", title: L(`${stepsFmt(morningTarget)} шагов до 14:00`, `${stepsFmt(morningTarget)} steps before 2 PM`), progress: morningSaved.day === dayNow ? morningSaved.steps : 0, target: morningTarget, coins: 4 },
      { id: "walk", emoji: "⏱️", title: L(`Прогулка ${walkMinutes} мин без остановки`, `Walk ${walkMinutes} min non-stop`), progress: sessionSaved.day === dayNow ? Math.floor(sessionSaved.ms / 60000) : 0, target: walkMinutes, unit: minShort, coins: 5 },
    ],
    health: [
      { id: "water", emoji: "💧", title: L(`Выпей ${waterTarget} стаканов воды`, `Drink ${waterTarget} glasses of water`), progress: waterNow, target: waterTarget, unit: glasses, coins: 3 },
      { id: "minutes", emoji: "💪", title: L(`Набери ${minutesTarget} активных минут`, `Get ${minutesTarget} active minutes`), progress: Math.round(realSteps / STEPS_PER_MINUTE), target: minutesTarget, unit: minShort, coins: 4 },
      { id: "waterEarly", emoji: "🥤", title: L(`${earlyWater} стакана воды до 14:00`, `${earlyWater} glasses of water before 2 PM`), progress: earlySaved.day === dayNow ? earlySaved.glasses : 0, target: earlyWater, unit: glasses, coins: 3 },
    ],
    bonus: [
      { id: "combo", emoji: "🧩", title: L("Двойное: 3 000 шагов и 4 стакана воды", "Combo: 3,000 steps and 4 glasses"), progress: (realSteps >= 3000 ? 1 : 0) + (waterNow >= 4 ? 1 : 0), target: 2, coins: 4 },
      { id: "card", emoji: "🃏", title: L("Получи карточку цели", "Earn a goal card"), progress: goalToday.day === dayNow ? Math.min(goalToday.list.length, 1) : 0, target: 1, coins: 3 },
      { id: "spin2", emoji: "🎡", title: L("Крутани колесо 2 раза", "Spin the wheel twice"), progress: spinsSaved.day === dayNow ? Math.min(spinsSaved.count, 2) : 0, target: 2, coins: 2 },
      { id: "visitTop", emoji: "🏆", title: L("Проверь своё место в топе", "Check your place in the leaderboard"), progress: visited("top"), target: 1, coins: 1 },
      { id: "visitJourney", emoji: "✈️", title: L("Посмотри, сколько до следующего города", "See how far the next city is"), progress: visited("journey"), target: 1, coins: 1 },
    ],
  };
  const chosenQuests = Object.values(questPool).map((list) => pickOne(list));
  const quests = chosenQuests.map((quest) => ({ ...quest, xp: quest.coins * 8 }));
  const ALL_QUESTS_BONUS = 8;
  const claimedIds = questClaimed.day === dayNow ? questClaimed.ids : [];

  const claimQuest = (quest) => {
    if (claimedIds.includes(quest.id) || quest.progress < quest.target) return;
    const ids = [...claimedIds, quest.id];
    const all = quests.every((item) => ids.includes(item.id));
    setQuestClaimed({ day: dayNow, ids });
    playSound(all ? "reward" : "coin");
    buzz(all ? [40, 30, 80] : 30);
    setCoins((value) => value + quest.coins + (all ? ALL_QUESTS_BONUS : 0));
    setBonusXp((value) => value + quest.xp);
    showNotice(
      all
        ? L(`+${quest.coins + ALL_QUESTS_BONUS} монет — все задания выполнены!`, `+${quest.coins + ALL_QUESTS_BONUS} coins — all quests done!`)
        : L(`+${quest.coins} мон., +${quest.xp} XP`, `+${quest.coins} coins, +${quest.xp} XP`)
    );
  };

  const questsCard = (
    <>
      <div className="section-heading compact">
        <h3>{L("Задания дня", "Daily quests")}</h3>
      </div>
      <div style={{ padding: "6px 16px", borderRadius: 20, background: "#fff", border: "1px solid #e9edf2", marginBottom: 14 }}>
        {quests.map((quest, index) => {
          const done = quest.progress >= quest.target;
          const claimed = claimedIds.includes(quest.id);
          const percent = Math.min(100, Math.round((quest.progress / quest.target) * 100));
          return (
            <div key={quest.id} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 0", borderBottom: index < quests.length - 1 ? "1px solid #f0f2f5" : 0 }}>
              <span style={{ width: 38, height: 38, flex: "none", display: "grid", placeItems: "center", borderRadius: 13, background: claimed ? "#e6f7ea" : "#eef3fb", fontSize: 19 }}>{claimed ? "✓" : quest.emoji}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 12, fontWeight: 800, lineHeight: 1.3, color: "#1d2735" }}>{quest.title}</div>
                <div style={{ height: 6, marginTop: 7, borderRadius: 6, background: "#edf0f5", overflow: "hidden" }}>
                  <div style={{ width: `${percent}%`, height: "100%", borderRadius: 6, background: done ? "#4fc36d" : "#5b8ee6", transition: "width .4s" }} />
                </div>
                <div style={{ marginTop: 4, fontSize: 9, color: "#99a2af" }}>
                  {(quest.display || stepsFmt)(Math.min(quest.progress, quest.target))} / {(quest.display || stepsFmt)(quest.target)}{quest.unit ? ` ${quest.unit}` : ""} · +{quest.coins} {L("мон.", "coins")} · +{quest.xp} XP
                </div>
              </div>
              {claimed ? (
                <span style={{ fontSize: 10, fontWeight: 800, color: "#4fa76a" }}>{L("Получено", "Claimed")}</span>
              ) : (
                <button
                  onClick={() => claimQuest(quest)}
                  disabled={!done}
                  style={{ flex: "none", padding: "9px 11px", border: 0, borderRadius: 11, background: done ? "#c9f25c" : "#eef1f6", color: done ? "#14214d" : "#a6aebb", fontSize: 10, fontWeight: 800, cursor: done ? "pointer" : "default" }}
                >
                  {done ? L("Забрать", "Claim") : `${percent}%`}
                </button>
              )}
            </div>
          );
        })}
        <div style={{ padding: "10px 0 8px", borderTop: "1px solid #f0f2f5", fontSize: 10, color: quests.every((item) => claimedIds.includes(item.id)) ? "#4fa76a" : "#8d98a7", fontWeight: 700, textAlign: "center" }}>
          {quests.every((item) => claimedIds.includes(item.id))
            ? L(`🎉 Все задания выполнены — бонус +${ALL_QUESTS_BONUS} монет получен`, `🎉 All quests done — +${ALL_QUESTS_BONUS} coins bonus received`)
            : L(`Выполни все ${quests.length} — бонус +${ALL_QUESTS_BONUS} монет`, `Complete all ${quests.length} — bonus +${ALL_QUESTS_BONUS} coins`)}
        </div>
      </div>
    </>
  );

  // ---------- История, серия, календарь ----------
  const fullHistory = { ...history, [dayNow]: Math.max(realSteps, history[dayNow] || 0) };
  const doneOnly = new Set(doneDays);
  const minutesOf = (day) => Math.round((fullHistory[day] || 0) / STEPS_PER_MINUTE);
  const waterOf = (day) => waterLog[day] || 0;
  const waterToday = waterOf(dayNow);
  const activeMinutes = minutesOf(dayNow);
  // сколько дней всего выполнены нормы — по ним открываются постоянные награды
  const waterDays = Object.keys(waterLog).filter((day) => waterOf(day) >= WATER_GOAL).length;
  const activeGoalDays = Object.keys(fullHistory).filter((day) => minutesOf(day) >= ACTIVE_GOAL).length;
  // сколько минут подряд нет шагов (только днём и когда шагомер включён)
  const clockHour = new Date(clockNow).getHours();
  const idleMinutes = lastMoveAt && localDay() === dayKeyOf(new Date(lastMoveAt)) ? Math.max(0, Math.floor((clockNow - lastMoveAt) / 60000)) : 0;
  const sittingLong = sensorState === "active" && !walking && clockHour >= 9 && clockHour < 21 && idleMinutes >= 60;
  const thirsty = clockHour >= 10 && clockHour < 21 && waterToday + 2 < ((clockHour - 8) / 13) * WATER_GOAL;
  const frozenSet = new Set(frozenDays);
  const doneSet = new Set([...doneDays, ...frozenDays]);
  let streak = 0;
  for (let cursor = doneSet.has(dayNow) ? dayNow : addDays(dayNow, -1); doneSet.has(cursor); cursor = addDays(cursor, -1)) streak += 1;
  let bestStreak = 0;
  let run = 0;
  [...doneSet].sort().forEach((day, index, list) => {
    run = index > 0 && addDays(list[index - 1], 1) === day ? run + 1 : 1;
    bestStreak = Math.max(bestStreak, run);
  });
  const recordSteps = Math.max(0, ...Object.values(fullHistory));
  const activeDays = Object.values(fullHistory).filter((value) => value > 0);
  const averageSteps = activeDays.length ? Math.round(activeDays.reduce((sum, value) => sum + value, 0) / activeDays.length) : 0;
  const weekdayLabels = WEEK_DAYS[lang === "ru" ? "ru" : "en"];
  const mondayOffset = (new Date().getDay() + 6) % 7;
  const monday = addDays(dayNow, -mondayOffset);
  // последние 7 дней, последний столбец — сегодня
  const weekData = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(dayNow, i - 6);
    const [y, m, d] = key.split("-").map(Number);
    return { day: weekdayLabels[(new Date(y, m - 1, d).getDay() + 6) % 7], steps: fullHistory[key] || 0, key };
  });
  const calendarDays = Array.from({ length: 28 }, (_, i) => addDays(monday, i - 21));
  const dayColor = (day) => {
    const value = fullHistory[day] || 0;
    if (frozenSet.has(day) && !doneOnly.has(day) && value < goal) return ["#cfe8ff", "#2a6fb8"];
    if (value <= 0) return ["#eef1f6", "#9aa5b5"];
    if (doneSet.has(day) || value >= goal) return ["#4fc36d", "#fff"];
    if (value >= goal * 0.5) return ["#a9c8f5", "#1d3f7a"];
    return ["#dbe8ff", "#315da8"];
  };

  // ---------- Недельный сундук ----------
  // Цель выполнена в 5 днях недели — серебряный сундук, во всех 7 — золотой (больше наград)
  const weekMonday = addDays(dayNow, -((new Date().getDay() + 6) % 7));
  const weekDays = Array.from({ length: 7 }, (_, index) => addDays(weekMonday, index));
  const weekDoneCount = weekDays.filter((day) => day <= dayNow && doneOnly.has(day)).length;
  const chestOpened = chestWeek === weekMonday;
  const chestReady = !chestOpened && weekDoneCount >= 5;
  const claimChest = () => {
    if (!chestReady) return;
    const golden = weekDoneCount >= 7;
    const baseCoins = golden ? 100 + Math.floor(Math.random() * 41) : 40 + Math.floor(Math.random() * 21);
    const freezeGift = golden && freezes < FREEZE_MAX ? 1 : 0;
    const coinsReward = baseCoins + (golden && !freezeGift ? 20 : 0);
    const xpReward = golden ? 120 : 50;
    setChestWeek(weekMonday);
    buzz([50, 40, 50, 40, 120]);
    setCoins((value) => value + coinsReward);
    setBonusXp((value) => value + xpReward);
    if (freezeGift) setFreezes((count) => count + 1);
    setNewUnlocks((queue) => [...queue, `chest:${golden ? 1 : 0}:${coinsReward}:${xpReward}:${freezeGift}`]);
  };
  const chestCard = (
    <div style={{ margin: "0 0 14px", padding: "14px 16px", borderRadius: 20, background: chestReady ? "linear-gradient(135deg,#fff4d1,#ffe3a0)" : "#fff", border: chestReady ? "1px solid #f0c25a" : "1px solid #e9edf2" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 34, filter: chestOpened ? "grayscale(.7) opacity(.7)" : "none" }}>{weekDoneCount >= 7 ? "👑" : "🎁"}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 800, color: "#1d2735" }}>{L("Недельный сундук", "Weekly chest")}</div>
          <div style={{ marginTop: 2, fontSize: 10, lineHeight: 1.4, color: "#6b7a90" }}>
            {chestOpened
              ? L("Открыт на этой неделе ✓ Новый — в понедельник", "Opened this week ✓ A new one on Monday")
              : weekDoneCount >= 7
                ? L("Золотой сундук готов!", "Golden chest is ready!")
                : weekDoneCount >= 5
                  ? L("Серебряный готов. Выполни цель во все 7 дней — получишь золотой", "Silver is ready. Hit your goal all 7 days for a golden one")
                  : L(`Выполни цель ещё в ${5 - weekDoneCount} дн. — и сундук твой`, `Hit your goal on ${5 - weekDoneCount} more days to earn the chest`)}
          </div>
        </div>
        <button
          onClick={claimChest}
          disabled={!chestReady}
          style={{ flex: "none", padding: "10px 12px", border: 0, borderRadius: 12, background: chestReady ? "#315da8" : "#eef1f6", color: chestReady ? "#fff" : "#a6aebb", fontSize: 11, fontWeight: 800, cursor: chestReady ? "pointer" : "default" }}
        >
          {chestOpened ? "✓" : chestReady ? L("Открыть", "Open") : `${weekDoneCount}/5`}
        </button>
      </div>
      <div style={{ display: "flex", gap: 5, marginTop: 11 }}>
        {weekDays.map((day, index) => {
          const done = day <= dayNow && doneOnly.has(day);
          const future = day > dayNow;
          return (
            <div key={day} style={{ flex: 1, padding: "6px 0", borderRadius: 9, textAlign: "center", fontSize: 9, fontWeight: 800, background: done ? "#4fc36d" : "#eef1f6", color: done ? "#fff" : "#9aa5b5", opacity: future ? 0.5 : 1, border: day === dayNow ? "2px solid #315da8" : "2px solid transparent", boxSizing: "border-box" }}>
              {weekdayLabels[index]}
            </div>
          );
        })}
      </div>
    </div>
  );

  // ---------- Сезонные события ----------
  const pad2 = (value) => String(value).padStart(2, "0");
  const daysBetween = (from, to) => {
    const [y1, m1, d1] = from.split("-").map(Number);
    const [y2, m2, d2] = to.split("-").map(Number);
    return Math.round((new Date(y2, m2 - 1, d2) - new Date(y1, m1 - 1, d1)) / 86400000);
  };
  const eventWindow = (definition, year) => {
    const endYear = definition.end[0] < definition.start[0] ? year + 1 : year;
    return {
      definition,
      key: `${definition.id}-${year}`,
      start: `${year}-${pad2(definition.start[0])}-${pad2(definition.start[1])}`,
      end: `${endYear}-${pad2(definition.end[0])}-${pad2(definition.end[1])}`,
    };
  };
  const thisYear = Number(dayNow.slice(0, 4));
  let activeEvent = null;
  let upcomingEvent = null;
  EVENTS.forEach((definition) => {
    [thisYear - 1, thisYear, thisYear + 1].forEach((year) => {
      const window = eventWindow(definition, year);
      if (window.start <= dayNow && dayNow <= window.end) activeEvent = window;
      else if (window.start > dayNow) {
        const days = daysBetween(dayNow, window.start);
        if (!upcomingEvent || days < upcomingEvent.days) upcomingEvent = { ...window, days };
      }
    });
  });
  let eventSteps = 0;
  if (activeEvent) {
    for (let day = activeEvent.start; day <= dayNow && day <= activeEvent.end; day = addDays(day, 1)) eventSteps += fullHistory[day] || 0;
  }
  const eventKey = activeEvent ? activeEvent.key : "";
  const eventDaysLeft = activeEvent ? daysBetween(dayNow, activeEvent.end) + 1 : 0;

  useEffect(() => {
    if (!activeEvent) return;
    const definition = activeEvent.definition;
    const claimKey = definition.ladder ? `${activeEvent.key}:ladder` : activeEvent.key;
    const claimed = eventClaims[claimKey] || [];
    const frameAt = definition.frameAt ?? 1;
    const skinAt = definition.skinAt ?? 2;
    const fresh = definition.tiers.map((_, index) => index).filter((index) => eventSteps >= definition.tiers[index] && !claimed.includes(index));
    if (!fresh.length) return;
    let coinsTotal = 0;
    const grants = { frames: [], skins: [] };
    fresh.forEach((index) => {
      coinsTotal += (definition.coins || EVENT_COINS)[index];
      if (index === frameAt) grants.frames.push(`ev_${definition.id}`);
      if (index === skinAt) grants.skins.push(`ev_${definition.id}`);
    });
    setEventClaims((current) => ({ ...current, [claimKey]: [...claimed, ...fresh] }));
    setCoins((value) => value + coinsTotal);
    setBonusXp((value) => value + coinsTotal * 2);
    setOwned((current) => ({
      ...current,
      frames: [...new Set([...current.frames, ...grants.frames])],
      skins: [...new Set([...current.skins, ...grants.skins])],
    }));
    setNewUnlocks((queue) => [...queue, ...fresh.filter((index) => index === frameAt || index === skinAt || index === fresh[fresh.length - 1]).map((index) => `events:${activeEvent.key}:${index}`)]);
  }, [eventSteps, eventKey]);

  const eventCard = activeEvent ? (() => {
    const definition = activeEvent.definition;
    const claimed = eventClaims[definition.ladder ? `${activeEvent.key}:ladder` : activeEvent.key] || [];
    const coinsFor = definition.coins || EVENT_COINS;
    const frameAt = definition.frameAt ?? 1;
    const skinAt = definition.skinAt ?? 2;
    const count = definition.tiers.length;
    const nextTier = definition.tiers.findIndex((tier) => eventSteps < tier);
    const prevValue = nextTier > 0 ? definition.tiers[nextTier - 1] : 0;
    const legPercent = nextTier === -1 ? 100 : Math.min(100, Math.round(((eventSteps - prevValue) / (definition.tiers[nextTier] - prevValue)) * 100));
    const prize = (index) => `+${coinsFor[index]} 🪙${index === frameAt ? " 🖼️" : ""}${index === skinAt ? " 👟" : ""}`;
    return (
      <div style={{ margin: "0 0 14px", padding: "14px 14px 16px", borderRadius: 22, background: "linear-gradient(135deg,#2a3f86,#5b3fa8)", color: "#fff", boxShadow: "0 10px 24px rgba(60,50,140,.3)" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span style={{ width: 46, height: 46, flex: "none", display: "grid", placeItems: "center", borderRadius: 15, background: "rgba(255,255,255,.16)", fontSize: 26 }}>{definition.emoji}</span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: ".06em", color: "#ffd75e" }}>{L("СОБЫТИЕ", "EVENT")} · {L(`ещё ${eventDaysLeft} дн.`, `${eventDaysLeft} days left`)}</div>
            <div style={{ marginTop: 2, fontSize: 15, fontWeight: 800 }}>{definition.name[lang === "ru" ? 0 : 1]}</div>
            <div style={{ marginTop: 2, fontSize: 11, color: "rgba(255,255,255,.8)" }}>{eventSteps.toLocaleString(locale)} {L("шагов за событие", "event steps")}</div>
          </div>
        </div>

        {/* лесенка: каждая ступень выше предыдущей */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 3, height: 74, margin: "14px 0 6px" }}>
          {definition.tiers.map((tier, index) => {
            const done = eventSteps >= tier;
            const current = index === nextTier;
            return (
              <div key={tier} style={{ flex: 1, minWidth: 0, height: 22 + (52 * index) / Math.max(1, count - 1), display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: 3, borderRadius: "6px 6px 2px 2px", background: done ? "linear-gradient(180deg,#e6ff9a,#8fd14f)" : current ? `linear-gradient(0deg,#ffd75e ${legPercent}%,rgba(255,255,255,.28) ${legPercent}%)` : "rgba(255,255,255,.18)", boxShadow: current ? "0 0 0 2px #ffd75e" : "none", color: done ? "#1d3a12" : "#fff", fontSize: 9, fontWeight: 800 }}>
                <span>{done ? "✓" : index + 1}</span>
                {count > 4 && (index === frameAt || index === skinAt || index === count - 1) && <span style={{ fontSize: 11 }}>{index === frameAt ? "🖼️" : index === skinAt ? "👟" : "👑"}</span>}
              </div>
            );
          })}
        </div>

        {nextTier === -1 ? (
          <div style={{ fontSize: 12, fontWeight: 800 }}>{L("Все ступени пройдены 🎉", "All steps climbed 🎉")}</div>
        ) : (
          definition.tiers.slice(nextTier, nextTier + 3).map((tier, offset) => (
            <div key={tier} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, padding: "8px 10px", borderRadius: 12, background: offset === 0 ? "rgba(255,255,255,.18)" : "rgba(255,255,255,.08)", fontSize: 11 }}>
              <b style={{ width: 20 }}>{nextTier + offset + 1}</b>
              <span style={{ flex: 1 }}>{tier.toLocaleString(locale)} {L("шагов", "steps")}{offset === 0 ? ` · ${L("ещё", "to go")} ${(tier - eventSteps).toLocaleString(locale)}` : ""}</span>
              <b style={{ whiteSpace: "nowrap" }}>{prize(nextTier + offset)}</b>
            </div>
          ))
        )}
        <div style={{ marginTop: 8, fontSize: 9, color: "rgba(255,255,255,.65)" }}>
          {L("🖼️ эксклюзивная рамка · 👟 эксклюзивная обувь — только на время события", "🖼️ exclusive frame · 👟 exclusive shoes — only while the event lasts")}
        </div>
      </div>
    );
  })() : upcomingEvent && upcomingEvent.days <= 7 ? (
    <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "0 0 14px", padding: "12px 16px", borderRadius: 20, background: "linear-gradient(135deg,#f1ecff,#e8f0ff)", border: "1px solid #ddd6f7" }}>
      <span style={{ fontSize: 28 }}>{upcomingEvent.definition.emoji}</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: ".06em", color: "#7a62c4" }}>{L("СКОРО", "COMING SOON")}</div>
        <div style={{ marginTop: 2, fontSize: 13, fontWeight: 800, color: "#1d2735" }}>{upcomingEvent.definition.name[lang === "ru" ? 0 : 1]}</div>
        <div style={{ marginTop: 2, fontSize: 10, color: "#6b7a90" }}>{L("Эксклюзивные рамка и обувь за шаги во время события", "Exclusive frame and shoes for steps during the event")}</div>
      </div>
      <span style={{ flex: "none", padding: "6px 9px", borderRadius: 10, background: "#fff", color: "#5b3fa8", fontSize: 10, fontWeight: 800 }}>{L(`через ${upcomingEvent.days} дн.`, `in ${upcomingEvent.days} d`)}</span>
    </div>
  ) : null;

  // ---------- Итоги недели ----------
  const dowNow = new Date().getDay();   // 0 — воскресенье, 1 — понедельник
  const summaryMonday = dowNow === 0 ? addDays(dayNow, -6) : dowNow === 1 ? addDays(dayNow, -7) : null;
  const summary = (() => {
    if (!summaryMonday) return null;
    const days = Array.from({ length: 7 }, (_, index) => addDays(summaryMonday, index));
    const values = days.map((day) => fullHistory[day] || 0);
    const total = values.reduce((sum, value) => sum + value, 0);
    const previousTotal = days.reduce((sum, day) => sum + (fullHistory[addDays(day, -7)] || 0), 0);
    const bestIndex = values.indexOf(Math.max(...values));
    const before = Object.entries(history).reduce((sum, [day, value]) => (day < summaryMonday ? sum + value : sum), 0);
    const citiesBefore = journeyIndexFor(before);
    const citiesAfter = journeyIndexFor(before + total);
    return {
      days,
      values,
      total,
      previousTotal,
      bestIndex,
      goalDays: days.filter((day) => doneOnly.has(day)).length,
      activeDays: values.filter((value) => value > 0).length,
      newCities: JOURNEY.slice(citiesBefore + 1, citiesAfter + 1),
    };
  })();
  useEffect(() => {
    if (dowNow !== 1 || !summaryMonday || !summary || summary.total <= 0) return;
    if (localStorage.getItem("wiw_week_seen") === summaryMonday) return;
    localStorage.setItem("wiw_week_seen", summaryMonday);
    setNewUnlocks((queue) => [...queue, `week:${summaryMonday}`]);
  }, [dowNow, summaryMonday]);

  // ---------- Коллекция: обувь, рамки, титулы ----------
  // счётчики для новых титулов (функции — значения считаются в момент проверки)
  const titleStats = {
    total: () => Object.entries(history).reduce((sum, [day, value]) => (day === dayNow ? sum : sum + value), 0) + realSteps,
    city: () => journeyReached,
    duel: () => duel.wins,
    checkin: () => checkin.total,
    weeks: () => checkin.fullWeeks,
  };
  // сколько уже набрано по условию — для полоски прогресса на карточке титула
  const needValue = (need) => ({
    streak: () => bestStreak, level: () => level, record: () => recordSteps, cards: () => claimedGoals.length,
    water: () => waterDays, active: () => activeGoalDays, ...titleStats,
  })[need.type]();
  const needMet = (need) => {
    if (!need) return true;
    if (need.type === "streak") return bestStreak >= need.value;
    if (need.type === "level") return level >= need.value;
    if (need.type === "record") return recordSteps >= need.value;
    if (need.type === "cards") return claimedGoals.length >= need.value;
    if (need.type === "water") return waterDays >= need.value;
    if (need.type === "active") return activeGoalDays >= need.value;
    if (need.type in titleStats) return titleStats[need.type]() >= need.value;
    return false;
  };
  const needHint = (need) => {
    if (!need) return "";
    if (need.type === "streak") return L(`Серия ${need.value} дн.`, `${need.value}-day streak`);
    if (need.type === "level") return L(`Уровень ${need.value}`, `Level ${need.value}`);
    if (need.type === "record") return L(`${need.value.toLocaleString(locale)} шагов за день`, `${need.value.toLocaleString(locale)} steps in a day`);
    if (need.type === "water") return L(`Вода: ${Math.min(waterDays, need.value)}/${need.value} дн.`, `Water: ${Math.min(waterDays, need.value)}/${need.value} days`);
    if (need.type === "active") return L(`Минуты: ${Math.min(activeGoalDays, need.value)}/${need.value} дн.`, `Minutes: ${Math.min(activeGoalDays, need.value)}/${need.value} days`);
    const num = (value) => value.toLocaleString(locale);
    if (need.type === "total") return L(`${num(need.value)} шагов всего`, `${num(need.value)} steps in total`);
    if (need.type === "city") return need.value >= JOURNEY.length - 1 ? L("Пройди всю кругосветку", "Finish the whole journey") : L(`Дойди до города: ${JOURNEY[need.value].name[0]}`, `Reach ${JOURNEY[need.value].name[1]}`);
    if (need.type === "duel") return L(`${need.value} побед в дуэлях`, `${need.value} duel wins`);
    if (need.type === "checkin") return L(`${need.value} звёздных отметок`, `${need.value} star check-ins`);
    if (need.type === "weeks") return L("Неделя отметок без пропусков", "A full week of check-ins");
    return L(`${need.value} карточки`, `${need.value} cards`);
  };
  const isAvailable = (kind, item) =>
    kind === "titles" ? needMet(item.need) : item.price === 0 || owned[kind].includes(item.id) || (item.need && needMet(item.need));

  const equipItem = (kind, id) => {
    setEquipped((current) => ({ ...current, [kind]: id }));
    // отклик при надевании: титул — торжественнее
    playSound(kind === "titles" ? "winRare" : "win");
    buzz(kind === "titles" ? [35, 30, 70] : 35);
  };
  const buyItem = (kind, item) => {
    if (coins < item.price) {
      showNotice(L(`Нужно ещё ${item.price - coins} монет`, `${item.price - coins} more coins needed`));
      return;
    }
    setCoins((value) => value - item.price);
    setOwned((current) => ({ ...current, [kind]: [...current[kind], item.id] }));
    equipItem(kind, item.id);
    showNotice(L("Куплено и надето", "Bought and equipped"));
  };

  const activeSkin = SKINS.find((item) => item.id === equipped.skins && isAvailable("skins", item)) || SKINS[0];
  const activeFrame = FRAMES.find((item) => item.id === equipped.frames && isAvailable("frames", item)) || FRAMES[0];
  const activeTitle = TITLES.find((item) => item.id === (equipped.titles || "walker") && isAvailable("titles", item));
  const titleName = activeTitle ? activeTitle.name[lang === "ru" ? 0 : 1] : levelName;

  const collectionItem = (kind, item, preview) => {
    const equippedNow = (kind === "skins" ? activeSkin.id : kind === "frames" ? activeFrame.id : activeTitle?.id) === item.id;
    const available = isAvailable(kind, item);
    const buttonBase = { width: "100%", marginTop: 10, padding: "9px 6px", border: 0, borderRadius: 11, fontSize: 10, fontWeight: 800, boxSizing: "border-box", justifyContent: "center", whiteSpace: "nowrap" };
    return (
      <div key={item.id} style={{ padding: "14px 10px 12px", borderRadius: 20, background: "#fff", border: equippedNow ? "2px solid #315da8" : "2px solid #e9edf2", textAlign: "center", boxSizing: "border-box" }}>
        <div style={{ height: 76, display: "grid", placeItems: "center" }}>{preview}</div>
        <div style={{ marginTop: 8, fontSize: 12, fontWeight: 800, color: "#1d2735" }}>{item.name[lang === "ru" ? 0 : 1]}</div>
        {item.audience && <div style={{ marginTop: 2, fontSize: 9, color: "#99a2af" }}>{item.audience[lang === "ru" ? 0 : 1]}</div>}
        {equippedNow ? (
          <button disabled style={{ ...buttonBase, background: "#e6f7ea", color: "#3c9a5a" }}>{L("Надето", "Equipped")}</button>
        ) : available ? (
          <button onClick={() => equipItem(kind, item.id)} style={{ ...buttonBase, background: "#edf3ff", color: "#315da8", cursor: "pointer" }}>{L("Надеть", "Equip")}</button>
        ) : item.price ? (
          <button onClick={() => buyItem(kind, item)} style={{ ...buttonBase, background: "#c9f25c", color: "#14214d", cursor: "pointer" }}>
            {L("Купить", "Buy")} · {item.price} {L("мон.", "coins")}
          </button>
        ) : (
          <button disabled style={{ ...buttonBase, background: "#eef1f6", color: "#8d98a7" }}>🔒 {item.event ? `${EVENTS.find((entry) => entry.id === item.event).emoji} ${L("Событие", "Event")}` : needHint(item.need)}</button>
        )}
      </div>
    );
  };

  const collectionTabs = [
    ["cards", L("Карточки", "Cards")],
    ["frames", L("Рамки", "Frames")],
    ["titles", L("Титулы", "Titles")],
    ["cities", L("Города", "Cities")],
  ];

  const frameStyle = activeFrame.style;

  // ---------- Новые награды: титулы, рамки, обувь ----------
  useEffect(() => {
    const unlockedNow = [];
    TITLES.forEach((item) => item.need && needMet(item.need) && unlockedNow.push(`titles:${item.id}`));
    FRAMES.forEach((item) => item.need && needMet(item.need) && unlockedNow.push(`frames:${item.id}`));
    SKINS.forEach((item) => item.need && needMet(item.need) && unlockedNow.push(`skins:${item.id}`));
    if (seenUnlocks === null) {
      setSeenUnlocks(unlockedNow);   // первый запуск после обновления: уже открытое не показываем
      return;
    }
    const fresh = unlockedNow.filter((id) => !seenUnlocks.includes(id));
    if (fresh.length) {
      setSeenUnlocks([...seenUnlocks, ...fresh]);
      setNewUnlocks((queue) => [...queue, ...fresh]);
    }
  }, [bestStreak, level, recordSteps, claimedGoals.length, waterDays, activeGoalDays]);

  // обувь за уже достигнутые уровни (для тех, кто обновился)
  useEffect(() => {
    const due = Object.entries(LEVEL_ITEMS).filter(([step, gift]) => gift.kind === "skins" && Number(step) <= level).map(([, gift]) => gift.id);
    const missing = due.filter((id) => !owned.skins.includes(id));
    if (!missing.length) return;
    setOwned((current) => ({ ...current, skins: [...new Set([...current.skins, ...missing])] }));
    setEquipped((current) => ({ ...current, skins: missing[missing.length - 1] }));
  }, [level]);

  // ---------- Награды за уровни ----------
  useEffect(() => {
    if (level <= levelAwarded) return;
    let coinsTotal = 0;
    const popups = [];
    const grants = { skins: [], frames: [] };
    for (let step = levelAwarded + 1; step <= level; step += 1) {
      coinsTotal += levelCoins(step);
      popups.push(`levels:${step}`);
      const item = LEVEL_ITEMS[step];
      if (item) grants[item.kind].push(item.id);
    }
    setLevelAwarded(level);
    setCoins((value) => value + coinsTotal);
    if (grants.skins.length) setEquipped((current) => ({ ...current, skins: grants.skins[grants.skins.length - 1] }));
    setOwned((current) => ({
      ...current,
      skins: [...new Set([...current.skins, ...grants.skins])],
      frames: [...new Set([...current.frames, ...grants.frames])],
    }));
    setNewUnlocks((queue) => [...queue, ...popups.slice(-3)]);
  }, [level]);

  // ---------- Золотые и алмазные карточки ----------
  useEffect(() => {
    const next = { ...tierAwarded };
    const popups = [];
    let coinsTotal = 0;
    Object.entries(goalCounts).forEach(([step, count]) => {
      const tier = tierOf(count);
      for (let t = (next[step] || 0) + 1; t <= tier; t += 1) {
        coinsTotal += TIER_REWARDS[t];
        popups.push(`golden:${step}:${t}`);
      }
      if (tier > (next[step] || 0)) next[step] = tier;
    });
    if (popups.length) {
      setTierAwarded(next);
      setCoins((value) => value + coinsTotal);
      setNewUnlocks((queue) => [...queue, ...popups]);
    }
  }, [goalCounts]);

  // ---------- Путешествие по миру ----------
  const lifetimeSteps = Object.entries(history).reduce((sum, [day, value]) => (day === dayNow ? sum : sum + value), 0) + realSteps;
  // открытое на берегу не пропадает, даже если старая история очистится
  const decorSaved = Number(localStorage.getItem("wiw_decor")) || 0;
  const decorCount = Math.max(decorSaved, PET_DECOR.filter((item) => lifetimeSteps >= item.steps).length);
  if (decorCount > decorSaved) localStorage.setItem("wiw_decor", String(decorCount));
  let reachedIdx = 0;
  JOURNEY.forEach((stop, index) => {
    if (lifetimeSteps >= stop.steps || index <= journeyReached) reachedIdx = index;
  });
  const journeyFinished = reachedIdx >= JOURNEY.length - 1;
  const prevStop = JOURNEY[reachedIdx];
  const nextStop = JOURNEY[Math.min(reachedIdx + 1, JOURNEY.length - 1)];
  const legSteps = Math.max(1, nextStop.steps - prevStop.steps);
  const legPercent = journeyFinished ? 100 : Math.min(100, Math.max(0, Math.round(((lifetimeSteps - prevStop.steps) / legSteps) * 100)));
  const stepsToNext = journeyFinished ? 0 : Math.max(0, nextStop.steps - lifetimeSteps);

  useEffect(() => {
    if (reachedIdx <= journeyReached) return;
    let coinsTotal = 0;
    const popups = [];
    for (let i = journeyReached + 1; i <= reachedIdx; i += 1) {
      coinsTotal += JOURNEY[i].coins;
      popups.push(`cities:${i}`);
    }
    setJourneyReached(reachedIdx);
    setCoins((value) => value + coinsTotal);
    setBonusXp((value) => value + coinsTotal * 2);
    setNewUnlocks((queue) => [...queue, ...popups.slice(-3)]);
  }, [reachedIdx]);

  // ---------- Питомец ----------
  const petSteps = lifetimeSteps + petBoost;
  let petStage = 0;
  PET_STAGES.forEach((stage, index) => {
    if (petSteps >= stage.steps) petStage = index;
  });
  const petMaxed = petStage >= PET_STAGES.length - 1;
  const petNext = PET_STAGES[Math.min(petStage + 1, PET_STAGES.length - 1)];
  const petBase = PET_STAGES[petStage];
  const petPercent = petMaxed ? 100 : Math.min(100, Math.round(((petSteps - petBase.steps) / (petNext.steps - petBase.steps)) * 100));
  const petLeft = petMaxed ? 0 : Math.max(0, petNext.steps - petSteps);
  const hourNow = new Date().getHours();
  const goalProgress = realSteps / goal;
  const petMood = hourNow >= 22 || hourNow < 6 ? "sleepy" : goalProgress >= 1 ? "happy" : sittingLong ? "sad" : goalProgress >= 0.5 ? "good" : hourNow >= 18 && realSteps < 1500 ? "sad" : "normal";
  // наряд птенца меняется по ходу дня: повязка → кепка → очки → медаль
  const petTodayTier = goalProgress >= 1 ? 4 : goalProgress >= 0.7 ? 3 : goalProgress >= 0.4 ? 2 : goalProgress >= 0.15 ? 1 : 0;
  // Гардероб навсегда: сколько дней ты достигал каждой ступени (считается по всей истории, с новым днём не сбрасывается)
  const WARDROBE_FRACTION = [0, 0.15, 0.4, 0.7, 1];
  const WARDROBE_NEED = [0, 1, 3, 7, 14];
  const wardrobeDays = [0, 1, 2, 3, 4].map((tier) => {
    if (tier === 0) return 0;
    const past = Object.entries(history).filter(([day, value]) => day !== dayNow && value >= goal * WARDROBE_FRACTION[tier]).length;
    return past + (goalProgress >= WARDROBE_FRACTION[tier] ? 1 : 0);
  });
  let petWardrobe = 0;
  for (let tier = 1; tier <= 4; tier += 1) {
    if (wardrobeDays[tier] >= WARDROBE_NEED[tier]) petWardrobe = tier;
    else break;
  }
  // носит лучшее из навсегда открытого и сегодняшнего
  const petOutfit = Math.max(petWardrobe, petTodayTier);
  const petOutfitNames = ["", L("спортивная повязка", "sports headband"), L("кепка", "cap"), L("крутые очки", "cool shades"), L("медаль чемпиона", "champion medal")];
  const petMoodText = {
    happy: L("Ура! Цель выполнена — я в восторге!", "Yay! Goal reached — I'm thrilled!"),
    good: L("Больше половины цели — так держать!", "Over half the goal — keep it up!"),
    sad: L("Мне грустно… давай прогуляемся?", "I'm a bit sad… shall we go for a walk?"),
    sleepy: L("Тсс… я сплю. До утра!", "Shh… I'm sleeping. See you in the morning!"),
    normal: L("Готов к прогулке! Идём?", "Ready for a walk! Shall we?"),
  }[petMood];
  const idleText = idleMinutes >= 120 ? L(`${Math.floor(idleMinutes / 60)} ч`, `${Math.floor(idleMinutes / 60)} h`) : L(`${idleMinutes} мин`, `${idleMinutes} min`);
  // что говорит птенец: сначала про долгое сидение и воду, потом обычное настроение
  const petSays = petMood === "sleepy" ? petMoodText
    : sittingLong && petMood === "sad" ? L(`Сидим уже ${idleText}. Встанем и пройдёмся?`, `We've been sitting for ${idleText}. Shall we take a walk?`)
      : waterToday >= WATER_GOAL && activeMinutes >= ACTIVE_GOAL ? L("Вода и минуты в норме. Мы молодцы!", "Water and minutes done. Go us!")
        : thirsty ? L("Пить хочется… Нальём по стакану?", "I'm thirsty… Shall we have a glass?")
          : petMoodText;
  const petStageName = petBase.name[lang === "ru" ? 0 : 1];
  // Нажатия на питомца: каждое следующее подряд — другой, более богатый звук
  const petTapRef = useRef({ count: 0, timer: null });
  const outfitRef = useRef(null);
  const wardrobeRef = useRef(null);
  useEffect(() => {
    const before = wardrobeRef.current;
    wardrobeRef.current = petWardrobe;
    if (before !== null && petWardrobe > before && petStage > 0) {
      showNotice(L(`🎁 Наряд «${petOutfitNames[petWardrobe]}» теперь у ${petName} навсегда!`, `🎁 "${petOutfitNames[petWardrobe]}" is now ${petName}'s forever!`));
    }
  }, [petWardrobe]);
  useEffect(() => {
    const before = outfitRef.current;
    outfitRef.current = petOutfit;
    if (before !== null && petOutfit > before && petStage > 0) {
      setPetHop((value) => value + 1);
      buzz(40);
      showNotice(L(`🐦 ${petName} обновил наряд: ${petOutfitNames[petOutfit]}!`, `🐦 ${petName} got a new outfit: ${petOutfitNames[petOutfit]}!`));
    }
  }, [petOutfit]);
  const [petHop, setPetHop] = useState(0);
  const petTalk = () => {
    const tracker = petTapRef.current;
    tracker.count += 1;
    window.clearTimeout(tracker.timer);
    tracker.timer = window.setTimeout(() => { tracker.count = 0; }, 5000);
    const level = Math.min(tracker.count, 6);
    playPetSound(level);
    buzz(level >= 6 ? [30, 25, 30, 25, 60] : level >= 4 ? [25, 20, 25] : 18);
    setPetHop((value) => value + 1);
    const phrases = lang === "ru"
      ? ["Чирик! Идём гулять!", "Мне нравится, когда ты ходишь!", "Каждый шаг — мне крылышко!", "Ещё чуть-чуть — и цель!", "Ты лучший!"]
      : ["Tweet! Let's walk!", "I love it when you walk!", "Every step grows my wings!", "Just a bit more!", "You're the best!"];
    setPetBubble(level >= 6 ? L("Ура-а-а! 🎉", "Yaaay! 🎉") : phrases[Math.floor(Math.random() * phrases.length)]);
    window.setTimeout(() => setPetBubble(""), 2400);
    if (petPetted !== dayNow) {
      setPetPetted(dayNow);
      setCoins((value) => value + 1);
      showNotice(L("+1 монета: питомцу приятно ❤️", "+1 coin: your pet loves it ❤️"));
    }
  };

  useEffect(() => {
    if (petStage <= petStageAwarded) return;
    let coinsTotal = 0;
    const popups = [];
    for (let i = petStageAwarded + 1; i <= petStage; i += 1) {
      coinsTotal += PET_STAGES[i].coins;
      popups.push(`pets:${i}`);
    }
    setPetStageAwarded(petStage);
    setCoins((value) => value + coinsTotal);
    setNewUnlocks((queue) => [...queue, ...popups.slice(-2)]);
  }, [petStage]);

  const petGrown = petSteps - petBase.steps;
  const petRange = petMaxed ? 1 : petNext.steps - petBase.steps;
  const petCard = (
    <div
      role="button"
      tabIndex={0}
      onClick={() => setPetOpen(true)}
      onKeyDown={(event) => event.key === "Enter" && setPetOpen(true)}
      style={{ position: "relative", display: "flex", alignItems: "center", gap: 6, width: "100%", margin: "0 0 14px", padding: "10px 16px 12px 8px", border: "1px solid #dcebe3", borderRadius: 22, background: "linear-gradient(135deg,#f1faf5,#fff9e6)", textAlign: "left", cursor: "pointer", boxSizing: "border-box" }}
    >
      {petBubble && !petOpen && (
        <span style={{ position: "absolute", left: 92, top: -10, zIndex: 2, padding: "6px 11px", borderRadius: 13, background: "#315da8", color: "#fff", fontSize: 11, fontWeight: 700, boxShadow: "0 4px 12px rgba(0,0,0,.18)", animation: "wiw-pop .3s ease-out" }}>{petBubble}</span>
      )}
      <span style={{ flex: "none", width: 96, height: 84, display: "grid", placeItems: "center", overflow: "visible" }}>
        <button
          onClick={(event) => { event.stopPropagation(); petTalk(); }}
          aria-label={petName}
          style={{ display: "block", padding: 0, border: 0, background: "none", cursor: "pointer" }}
        >
          <PetStage3D stage={petStage} mood={petMood} outfit={petOutfit} active={walking} width={96} height={84} hopKey={petHop} drinkKey={petDrink} fallback={<PetArt stage={petStage} mood={petMood} size={66} active={walking} outfit={petOutfit} />} />
        </button>
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ display: "flex", alignItems: "baseline", gap: 6 }}>
          <b style={{ fontSize: 14, color: "#1d2735" }}>{petName}</b>
          <span style={{ fontSize: 10, fontWeight: 800, color: "#c4871a" }}>{petStageName}</span>
        </span>
        <span style={{ display: "block", marginTop: 3, fontSize: 10, lineHeight: 1.35, color: "#6b7a90" }}>
          {petStage === 0 ? L(`Яйцо тёплое. Ещё ${petLeft.toLocaleString(locale)} шагов — и вылупится`, `The egg is warm. ${petLeft.toLocaleString(locale)} more steps to hatch`) : petSays}
        </span>
        <span style={{ display: "block", height: 7, marginTop: 8, borderRadius: 7, background: "rgba(60,120,90,.16)", overflow: "hidden" }}>
          <span style={{ display: "block", width: `${petGrown > 0 ? Math.max(petPercent, 4) : 0}%`, height: "100%", borderRadius: 7, background: "linear-gradient(90deg,#ffc94a,#4fc36d)", transition: "width .6s" }} />
        </span>
        <span style={{ display: "flex", justifyContent: "space-between", marginTop: 4, fontSize: 9, color: "#8d98a7" }}>
          <span>{L("Рост", "Growth")}: {petMaxed ? L("максимум", "max") : `${petGrown.toLocaleString(locale)} / ${petRange.toLocaleString(locale)}`}</span>
          {petBoost > 0 && <span>🐣 +{petBoost.toLocaleString(locale)} {L("от колеса", "from wheel")}</span>}
        </span>
      </span>
      <span style={{ color: "#99a2af", fontSize: 18 }}>›</span>
    </div>
  );

  // ---------- W!W-карты и паи ----------
  const nftOwned = (card) => nft.shares[card.id] || 0;
  const dealCard = nftDealCard(localDay());
  const setBonus = (state) => nftSetBonus(state.shares);
  const nftDividendPerDay = (state) => NFT_CARDS.reduce((sum, card) => sum + (state.shares[card.id] || 0) * nftSharePrice(card) * NFT_RARITY[card.rarity].rate, 0) * (1 + setBonus(state));
  // дивиденды копятся за прошедшие дни (не больше 3 дней без захода); размер зависит от шагов в тот день
  useEffect(() => {
    const today = localDay();
    setNft((current) => {
      if (!current.day) return { ...current, day: today };
      if (current.day === today) return current;
      const [y1, m1, d1] = current.day.split("-").map(Number);
      const [y2, m2, d2] = today.split("-").map(Number);
      const start = new Date(y1, m1 - 1, d1);
      const days = Math.min(3, Math.max(0, Math.round((new Date(y2, m2 - 1, d2) - start) / 86400000)));
      const saved = readJson("wiw_history", {});
      const base = nftDividendPerDay(current);
      let earned = 0;
      for (let i = days - 1; i >= 0; i -= 1) {
        const date = new Date(y2, m2 - 1, d2 - 1 - (days - 1 - i));
        const key = dayKeyOf(date);
        const value = Math.max(saved[key] || 0, history[key] || 0);
        const isYesterday = i === days - 1;
        earned += base * (value > 0 ? nftActivityMult(value) : isYesterday ? 1 : 0.5);
      }
      return { ...current, day: today, pending: current.pending + earned };
    });
  }, [daily.lastDay]);
  const todayMult = nftActivityMult(steps);

  const buyNft = (card, count) => {
    const owned = nftOwned(card);
    const amount = Math.min(count, NFT_SHARES - owned);
    if (amount <= 0) return;
    const discount = card.id === dealCard.id ? 1 - NFT_DEAL_DISCOUNT : 1;
    const cost = Math.round(amount * nftSharePrice(card) * discount);
    if (coins < cost) {
      showNotice(L(`Нужно ещё ${cost - coins} монет`, `${cost - coins} more coins needed`));
      return;
    }
    setCoins((value) => value - cost);
    setNft((current) => ({ ...current, shares: { ...current.shares, [card.id]: owned + amount } }));
    playSound("coin");
    buzz(30);
    if (owned + amount >= NFT_SHARES) setNewUnlocks((queue) => [...queue, `nft:${card.id}`]);
    else showNotice(L(`Куплено паёв: ${amount} · у тебя ${owned + amount}%`, `Shares bought: ${amount} · you own ${owned + amount}%`));
  };
  const sellNft = (card) => {
    const owned = nftOwned(card);
    if (owned <= 0) return;
    const gain = Math.floor(nftSharePrice(card) * NFT_SELL_RATE);
    setNft((current) => ({ ...current, shares: { ...current.shares, [card.id]: owned - 1 } }));
    setCoins((value) => value + gain);
    showNotice(L(`Продан 1 пай: +${gain} монет`, `1 share sold: +${gain} coins`));
  };
  const claimDividends = () => {
    const amount = Math.floor(nft.pending);
    if (amount < 1) return;
    setNft((current) => ({ ...current, pending: current.pending - amount }));
    setCoins((value) => value + amount);
    playSound("coin");
    buzz(30);
    showNotice(L(`Доход от шагов: +${amount} монет`, `Step income: +${amount} coins`));
  };
  const portfolioValue = Math.round(NFT_CARDS.reduce((sum, card) => sum + nftOwned(card) * nftSharePrice(card), 0));
  const dividendsPerDay = nftDividendPerDay(nft);

  // ---------- Заморозка серии ----------
  useEffect(() => {
    const today = localDay();
    const yesterday = addDays(today, -1);
    const dayBefore = addDays(today, -2);
    const isOk = (day) => doneDays.includes(day) || frozenDays.includes(day);
    const savedYesterday = isOk(yesterday) || (history[yesterday] || 0) >= goal;
    if (isOk(dayBefore) && !savedYesterday && freezes > 0) {
      setFreezes((count) => count - 1);
      setFrozenDays((list) => [...list, yesterday].slice(-200));
      setNewUnlocks((queue) => [...queue, `freeze:${yesterday}`]);
    }
  }, [daily.lastDay]);

  // Виджет на рабочем столе показывает те же шаги и цель, что и приложение
  useEffect(() => {
    const send = async () => {
      try {
        const plugin = await loadPlugin();
        await plugin.setWidgetData({ steps: Math.round(stepsRef.current), goal, day: localDay() });
      } catch (error) {
        /* не Android или старая версия плагина */
      }
    };
    const timer = window.setTimeout(send, 800);
    const onHide = () => {
      if (document.visibilityState === "hidden") send();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", onHide);
    };
  }, [steps, goal]);

  // Напоминание ставится на телефоне и приходит даже при закрытом приложении
  useEffect(() => {
    (async () => {
      try {
        const plugin = await loadPlugin();
        const [hour, minute] = reminderTime.split(":").map(Number);
        await plugin.setReminder({ enabled: reminderOn, hour: hour || 0, minute: minute || 0, goal, streak, lang });
      } catch (error) {
        /* не Android или старая версия плагина */
      }
    })();
  }, [reminderTime, reminderOn, goal, streak, lang]);

  // Вода и «встань и пройдись»: приходят и при закрытом приложении, ночью тишина
  useEffect(() => {
    (async () => {
      try {
        const plugin = await loadPlugin();
        const minutes = (time, fallback) => { const [h, m] = String(time).split(":").map(Number); return Number.isFinite(h) ? h * 60 + (m || 0) : fallback; };
        await plugin.setHealthReminders({
          water: healthRemind.water, waterEvery: healthRemind.waterEvery, move: healthRemind.move, moveAfter: healthRemind.moveAfter,
          from: minutes(healthRemind.from, 540), to: minutes(healthRemind.to, 1260), day: dayNow, glasses: waterToday, waterGoal: WATER_GOAL,
          lastDrinkAt: String(lastDrinkAt), lang,
        });
      } catch (error) {
        /* не Android или старая версия плагина */
      }
    })();
  }, [healthRemind, waterToday, lastDrinkAt, dayNow, lang]);
  // раз в минуту обновляем часы и узнаём у шагомера, когда был последний шаг
  useEffect(() => {
    const refresh = async () => {
      if (document.hidden) return;
      setClockNow(Date.now());
      try {
        const info = await (await loadPlugin()).getActivityInfo();
        const at = Number(info && info.lastStepAt) || 0;
        if (at > 0) { localStorage.setItem("wiw_last_move", String(at)); setLastMoveAt(at); }
      } catch (error) {
        /* старая версия плагина — считаем по шагам в приложении */
      }
    };
    refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", refresh); };
  }, []);

  // ---------- Дуэль с собой вчерашним ----------
  const yesterdaySteps = fullHistory[addDays(dayNow, -1)] || 0;
  const duelTarget = Math.max(DUEL_MIN, yesterdaySteps + 1);
  const duelWon = realSteps >= duelTarget;
  const duelClaimed = duel.day === dayNow;
  const claimDuel = () => {
    if (!duelWon || duelClaimed) return;
    setDuel((current) => ({ day: dayNow, wins: (current.wins || 0) + 1 }));
    setCoins((value) => value + DUEL_REWARD);
    playSound("reward");
    buzz([40, 30, 70]);
    showNotice(L(`Ты обогнал себя вчерашнего! +${DUEL_REWARD} монет`, `You beat yesterday's you! +${DUEL_REWARD} coins`));
  };
  const duelTop = Math.max(duelTarget, realSteps, 1);
  const duelCard = (
    <div style={{ margin: "0 0 14px", padding: "12px 14px", borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8, minHeight: 30 }}>
        <b style={{ flex: 1, fontSize: 13, color: "#1d2735" }}>⚔️ {L("Дуэль с собой", "Beat yesterday")}</b>
        {duelWon && !duelClaimed ? (
          <button onClick={claimDuel} style={{ flex: "none", padding: "8px 12px", border: 0, borderRadius: 11, background: "#c9f25c", color: "#14214d", fontSize: 11, fontWeight: 800, cursor: "pointer" }}>{L("Забрать", "Claim")} +{DUEL_REWARD}</button>
        ) : (
          <span style={{ fontSize: 11, fontWeight: 700, color: duelClaimed ? "#3c9a5a" : "#6b7a90" }}>{duelClaimed ? L("Победа сегодня ✓", "Won today ✓") : L(`ещё ${(duelTarget - realSteps).toLocaleString(locale)} до победы`, `${(duelTarget - realSteps).toLocaleString(locale)} to win`)}</span>
        )}
      </div>
      {[[L("Сегодня", "Today"), realSteps, "#4fc36d"], [L("Вчера", "Yesterday"), yesterdaySteps, "#9db9ec"]].map(([label, value, color]) => (
        <div key={label} style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 6, fontSize: 11, color: "#6b7a90" }}>
          <span style={{ width: 54, flex: "none" }}>{label}</span>
          <span style={{ flex: 1, height: 8, borderRadius: 8, background: "#edf0f5", overflow: "hidden" }}><span style={{ display: "block", width: `${(value / duelTop) * 100}%`, height: "100%", borderRadius: 8, background: color, transition: "width .4s" }} /></span>
          <b style={{ minWidth: 44, textAlign: "right", color: "#1d2735" }}>{value.toLocaleString(locale)}</b>
        </div>
      ))}
      {(duel.wins > 0 || yesterdaySteps < DUEL_MIN) && (
        <div style={{ marginTop: 6, fontSize: 10, color: "#8d98a7" }}>
          {yesterdaySteps < DUEL_MIN && !duelClaimed ? L(`Для победы нужно хотя бы ${DUEL_MIN.toLocaleString(locale)} шагов. `, `You need at least ${DUEL_MIN.toLocaleString(locale)} steps to win. `) : ""}
          {duel.wins > 0 ? L(`🏆 Всего побед: ${duel.wins}`, `🏆 Total wins: ${duel.wins}`) : ""}
        </div>
      )}
    </div>
  );

  // ---------- Награды дня: задания, колесо, сундук и событие в одном блоке ----------
  const questsReady = quests.filter((quest) => quest.progress >= quest.target && !claimedIds.includes(quest.id)).length;
  const eventShown = activeEvent ? { emoji: activeEvent.definition.emoji, note: L(`ещё ${eventDaysLeft} дн.`, `${eventDaysLeft} d left`) }
    : upcomingEvent && upcomingEvent.days <= 7 ? { emoji: upcomingEvent.definition.emoji, note: L(`через ${upcomingEvent.days} дн.`, `in ${upcomingEvent.days} d`) } : null;
  // ---------- Звёздная отметка ----------
  const fireWeek = checkin.week === weekMonday ? checkin : { ...checkin, week: weekMonday, days: [], paid: [] };
  const fireToday = fireWeek.days.includes(dayNow);
  const markFire = () => {
    if (fireToday) return;
    const days = [...fireWeek.days, dayNow];
    const prize = FIRE_PRIZES.find((item) => item.days === days.length && !fireWeek.paid.includes(item.days));
    const freezeGift = prize && prize.freeze && freezes < FREEZE_MAX;
    const coinsGain = FIRE_DAY_COINS + (prize ? prize.coins + (prize.freeze && !freezeGift ? 20 : 0) : 0);
    setCheckin({
      ...fireWeek,
      days,
      paid: prize ? [...fireWeek.paid, prize.days] : fireWeek.paid,
      total: fireWeek.total + 1,
      fullWeeks: fireWeek.fullWeeks + (days.length === 7 ? 1 : 0),
    });
    setCoins((value) => value + coinsGain);
    if (prize?.xp) setBonusXp((value) => value + prize.xp);
    if (freezeGift) setFreezes((count) => count + 1);
    playSound(prize ? "winRare" : "coin");
    buzz(prize ? [50, 40, 50, 40, 120] : 35);
    showNotice(prize
      ? L(`${prize.emoji} Приз недели! +${coinsGain} монет${prize.xp ? `, +${prize.xp} XP` : ""}${freezeGift ? ", ❄️ заморозка" : ""}`, `${prize.emoji} Weekly prize! +${coinsGain} coins${prize.xp ? `, +${prize.xp} XP` : ""}${freezeGift ? ", ❄️ freeze" : ""}`)
      : L(`⭐ Звезда дня: +${coinsGain} монеты`, `⭐ Star of the day: +${coinsGain} coins`));
  };
  const fireCard = (
    <div style={{ marginBottom: 14, padding: "16px 14px", borderRadius: 20, background: "linear-gradient(160deg,#141f4d,#3f2b86)", color: "#fff" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <b style={{ fontSize: 14 }}>⭐ {L("Звёздная отметка", "Star check-in")}</b>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.75)" }}>{L(`всего: ${checkin.total}`, `total: ${checkin.total}`)}</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5, marginTop: 12 }}>
        {weekDays.map((day, index) => {
          const marked = fireWeek.days.includes(day);
          const today = day === dayNow;
          return (
            <div key={day} style={{ padding: "7px 0 6px", borderRadius: 12, textAlign: "center", background: marked ? "linear-gradient(180deg,#fff0a8,#ffc52e)" : "rgba(255,255,255,.1)", border: today ? "2px solid #c9f25c" : "2px solid transparent", color: marked ? "#4a1c05" : "#fff" }}>
              <div style={{ fontSize: 9, fontWeight: 800, opacity: 0.8 }}>{(lang === "ru" ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] : ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"])[index]}</div>
              <div style={{ marginTop: 3, fontSize: 17, lineHeight: 1.2, opacity: marked ? 1 : 0.35 }}>{marked ? "⭐" : day < dayNow ? "·" : "☆"}</div>
            </div>
          );
        })}
      </div>
      <button onClick={markFire} disabled={fireToday} style={{ width: "100%", marginTop: 12, padding: "13px 10px", border: 0, borderRadius: 14, background: fireToday ? "rgba(255,255,255,.14)" : "#c9f25c", color: fireToday ? "rgba(255,255,255,.75)" : "#14214d", fontSize: 14, fontWeight: 800, cursor: fireToday ? "default" : "pointer" }}>
        {fireToday ? L("✓ Сегодня отмечено — приходи завтра", "✓ Checked in — come back tomorrow") : L(`Поставить звезду · +${FIRE_DAY_COINS} монеты`, `Add a star · +${FIRE_DAY_COINS} coins`)}
      </button>
      <div style={{ marginTop: 12, fontSize: 11, fontWeight: 800, color: "#ffd75e" }}>{L("Призы этой недели", "This week's prizes")}</div>
      {FIRE_PRIZES.map((prize) => {
        const got = fireWeek.paid.includes(prize.days);
        return (
          <div key={prize.days} style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 7, padding: "9px 11px", borderRadius: 13, background: got ? "rgba(79,195,109,.3)" : "rgba(255,255,255,.1)" }}>
            <span style={{ fontSize: 22 }}>{got ? "✅" : prize.emoji}</span>
            <span style={{ flex: 1, minWidth: 0 }}>
              <b style={{ display: "block", fontSize: 11 }}>{L(`${prize.days} ${prize.days > 4 ? "отметок" : "отметки"}`, `${prize.days} check-ins`)}</b>
              <span style={{ display: "block", marginTop: 1, fontSize: 10, color: "rgba(255,255,255,.75)" }}>
                +{prize.coins} {L("монет", "coins")}{prize.xp ? ` · +${prize.xp} XP` : ""}{prize.freeze ? L(" · ❄️ заморозка", " · ❄️ freeze") : ""}
              </span>
            </span>
            <b style={{ fontSize: 11 }}>{Math.min(fireWeek.days.length, prize.days)}/{prize.days}</b>
          </div>
        );
      })}
      <div style={{ marginTop: 9, fontSize: 9, lineHeight: 1.4, color: "rgba(255,255,255,.6)" }}>
        {L("Неделя идёт с понедельника по воскресенье. Дни не обязаны быть подряд.", "The week runs Monday to Sunday. Days don't have to be consecutive.")}
      </div>
    </div>
  );

  const rewardTiles = [
    { id: "fire", emoji: "⭐", name: L("Отметка", "Check-in"), note: `${fireWeek.days.length}/7`, ready: !fireToday },
    { id: "quests", emoji: "📋", name: L("Задания", "Quests"), note: `${quests.filter((quest) => claimedIds.includes(quest.id)).length}/${quests.length}`, ready: questsReady > 0 },
    { id: "wheel", emoji: "🎡", name: L("Колесо", "Wheel"), note: wheelAvailable ? L("бесплатно", "free") : L("5 монет", "5 coins"), ready: wheelAvailable },
    { id: "chest", emoji: weekDoneCount >= 7 ? "👑" : "🎁", name: L("Сундук", "Chest"), note: chestOpened ? L("открыт", "opened") : `${weekDoneCount}/5`, ready: chestReady },
    ...(eventShown ? [{ id: "event", emoji: eventShown.emoji, name: L("Событие", "Event"), note: eventShown.note, ready: false }] : []),
  ];
  const rewardsCard = (
    <div style={{ margin: "0 0 14px" }}>
      <div style={{ padding: 12, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
        <b style={{ display: "block", fontSize: 13, color: "#1d2735" }}>{L("Награды дня", "Today's rewards")}</b>
        <div style={{ display: "flex", gap: 7, marginTop: 9 }}>
          {rewardTiles.map((tile) => (
            <button
              key={tile.id}
              onClick={() => setRewardOpen(rewardOpen === tile.id ? "" : tile.id)}
              aria-expanded={rewardOpen === tile.id}
              style={{ position: "relative", flex: "1 1 0", minWidth: 0, padding: "10px 2px 9px", border: rewardOpen === tile.id ? "2px solid #315da8" : tile.ready ? "2px solid #c9f25c" : "2px solid transparent", borderRadius: 16, background: tile.ready ? "#f6fde4" : "#f3f6fb", textAlign: "center", cursor: "pointer", boxSizing: "border-box" }}
            >
              {tile.ready && <span aria-hidden="true" style={{ position: "absolute", right: 6, top: 6, width: 9, height: 9, borderRadius: "50%", background: "#ff5a5f" }} />}
              <span style={{ display: "block", fontSize: 25, lineHeight: 1.15 }}>{tile.emoji}</span>
              <span style={{ display: "block", marginTop: 4, fontSize: 11, fontWeight: 800, color: "#1d2735" }}>{tile.name}</span>
              <span style={{ display: "block", marginTop: 1, fontSize: 10, color: "#6b7a90", whiteSpace: "nowrap" }}>{tile.note}</span>
            </button>
          ))}
        </div>
      </div>
      {rewardOpen && (
        <div style={{ marginTop: 10 }}>
          {rewardOpen === "fire" ? fireCard : rewardOpen === "quests" ? questsCard : rewardOpen === "wheel" ? fortuneCard : rewardOpen === "chest" ? chestCard : eventCard}
        </div>
      )}
    </div>
  );

  const buyFreeze = () => {
    if (freezes >= FREEZE_MAX) {
      showNotice(L(`Можно хранить не больше ${FREEZE_MAX} заморозок`, `You can keep at most ${FREEZE_MAX} freezes`));
      return;
    }
    if (coins < FREEZE_PRICE) {
      showNotice(L(`Нужно ещё ${FREEZE_PRICE - coins} монет`, `${FREEZE_PRICE - coins} more coins needed`));
      return;
    }
    setCoins((value) => value - FREEZE_PRICE);
    setFreezes((count) => count + 1);
    showNotice(L("Заморозка куплена ❄️", "Streak freeze bought ❄️"));
  };

  const journeyCard = (
    <button
      onClick={() => setJourneyOpen(true)}
      style={{ display: "block", width: "100%", margin: "0 0 14px", padding: "14px 16px", border: "1px solid #e1e8f3", borderRadius: 22, background: "linear-gradient(135deg,#f0f6ff,#e7f3ee)", textAlign: "left", cursor: "pointer", boxSizing: "border-box" }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 9, fontWeight: 800, letterSpacing: ".06em", color: "#7b8aa3" }}>{L("ПУТЕШЕСТВИЕ ПО МИРУ", "AROUND THE WORLD")}</div>
        <span style={{ color: "#99a2af", fontSize: 18, lineHeight: 1 }}>›</span>
      </div>
      {journeyFinished ? (
        <div style={{ marginTop: 6, fontSize: 15, fontWeight: 800, color: "#1d2735" }}>{L("Кругосветка завершена! 🏆", "Around the world done! 🏆")}</div>
      ) : (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginTop: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
            <span style={{ width: 40, height: 40, flex: "none", display: "grid", placeItems: "center", borderRadius: 13, background: "#fff", fontSize: 22, boxShadow: "0 4px 10px rgba(49,93,168,.12)" }}>{prevStop.emoji}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: "#8d98a7" }}>{reachedIdx === 0 ? L("СТАРТ", "START") : L("СЕЙЧАС", "NOW")}</div>
              <div style={{ fontSize: 15, lineHeight: 1.15, fontWeight: 800, color: "#1d2735" }}>{JOURNEY_INFO[prevStop.id].flag} {prevStop.name[lang === "ru" ? 0 : 1].replace(/ \(.*\)| —.*$/, "")}</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0, flexDirection: "row-reverse", textAlign: "right" }}>
            <span style={{ width: 40, height: 40, flex: "none", display: "grid", placeItems: "center", borderRadius: 13, background: "#fff", fontSize: 22, boxShadow: "0 4px 10px rgba(49,93,168,.12)" }}>{nextStop.emoji}</span>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 9, fontWeight: 800, color: "#8d98a7" }}>{L("ДАЛЬШЕ", "NEXT")}</div>
              <div style={{ fontSize: 15, lineHeight: 1.15, fontWeight: 800, color: "#1d2735" }}>{JOURNEY_INFO[nextStop.id].flag} {nextStop.name[lang === "ru" ? 0 : 1]}</div>
            </div>
          </div>
        </div>
      )}
      <div style={{ height: 7, margin: "11px 0 6px", borderRadius: 7, background: "rgba(49,93,168,.12)", overflow: "hidden" }}>
        <div style={{ width: `${legPercent}%`, height: "100%", borderRadius: 7, background: "linear-gradient(90deg,#5b8ee6,#4fc36d)", transition: "width .4s" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#6b7a90" }}>
        <span>{legPercent}%</span>
        <span>{journeyFinished ? L("Всего шагов", "Total steps") + ": " + lifetimeSteps.toLocaleString(locale) : L(`ещё ${stepsToNext.toLocaleString(locale)} шагов`, `${stepsToNext.toLocaleString(locale)} steps to go`)}</span>
      </div>
    </button>
  );

  // ---------- Награда за ежедневный вход ----------
  const dailyPending = daily.lastDay === dayNow && daily.claimedDay !== dayNow;
  const dailyIndex = Math.max(0, (daily.streak - 1) % 7);
  const dailyBase = DAILY_REWARDS[dailyIndex];
  const earlyBonus = new Date().getHours() < 10;          // зашёл до 10:00 — награда ×2
  const dailyCoins = dailyBase * (earlyBonus ? 2 : 1);
  const claimDaily = () => {
    playSound("coin");
    buzz(35);
    setCoins((value) => value + dailyCoins);
    setDaily((current) => ({ ...current, claimedDay: dayNow }));
    showNotice(L(`+${dailyCoins} монет за вход`, `+${dailyCoins} coins for logging in`));
  };

  // ---------- Карточка опыта на главной ----------
  const levelCard = (
    <div style={{ margin: "0 0 14px", padding: "16px 18px", borderRadius: 22, background: "#fff", border: "1px solid #e9edf2" }}>
      <div style={{ fontSize: 11, color: "#8d98a7" }}>{L("Опыт", "Experience")}</div>
      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 4 }}>
        <b style={{ color: "#315da8", fontSize: 21, whiteSpace: "nowrap" }}>{xp.toLocaleString(locale)} XP</b>
        <div style={{ flex: 1, height: 8, borderRadius: 8, background: "#eef1f6", overflow: "hidden" }}>
          <div style={{ width: `${levelProgress}%`, height: "100%", borderRadius: 8, background: "#5b8ee6", transition: "width .4s" }} />
        </div>
        <span style={{ fontSize: 10, color: "#99a2af", whiteSpace: "nowrap" }}>
          {L(`До уровня ${level + 1}: ${500 - (xp % 500)} XP`, `To level ${level + 1}: ${500 - (xp % 500)} XP`)}
        </span>
      </div>
      <div style={{ marginTop: 8, fontSize: 21, fontWeight: 500, color: "#1d2735" }}>{L(`Уровень ${level}`, `Level ${level}`)}</div>
      <div style={{ marginTop: 3, fontSize: 10, color: "#8d98a7" }}>
        {L(`Награда за ${level + 1} уровень: +${levelCoins(level + 1)} монет`, `Reward for level ${level + 1}: +${levelCoins(level + 1)} coins`)}{LEVEL_ITEMS[level + 1] ? L(" и новый предмет 🎁", " and a new item 🎁") : ""}
      </div>
    </div>
  );

  const addGlass = () => {
    buzz(20);
    playSound("coin");
    const next = waterToday + 1;
    setWaterLog((log) => ({ ...log, [localDay()]: (log[localDay()] || 0) + 1 }));
    setLastDrinkAt(Date.now());
    setPetDrink((value) => value + 1);
    setPetBubble(
      petStage === 0 ? L("Яйцу тоже приятно 💧", "The egg likes it too 💧")
        : next === WATER_GOAL ? L("Ура, норма воды! 💧🎉", "Yay, water goal! 💧🎉")
          : L("Буль-буль! Я с тобой 💧", "Glug-glug! Me too 💧")
    );
    window.setTimeout(() => setPetBubble(""), 2600);
  };
  const removeGlass = () => {
    setWaterLog((log) => ({ ...log, [localDay()]: Math.max(0, (log[localDay()] || 0) - 1) }));
  };
  // ---------- Топ участников ----------
  const weekSteps = Math.round(Object.entries(fullHistory).reduce((sum, [day, value]) => (day >= monday && day <= dayNow ? sum + value : sum), 0));
  const totalSteps = Math.round(lifetimeSteps);
  lbScores.current = { week: monday, weekSteps, totalSteps };

  const lbErrorText = (code) => {
    if (code === "OFFLINE") return L("Нет связи с сервером. Проверь интернет.", "Can't reach the server. Check your internet.");
    if (code === "ADMIN_ONLY_OPERATION" || code === "OPERATION_NOT_ALLOWED") return L("В Firebase не включён вход Anonymous (Authentication).", "Anonymous sign-in is disabled in Firebase.");
    if (code === "PERMISSION_DENIED") return L("Сервер не пускает: проверь правила (Rules) в Firestore.", "Access denied: check Firestore Rules.");
    if (code === "NOT_FOUND") return L("База Firestore ещё не создана.", "Firestore database is not created yet.");
    return `${L("Ошибка сервера", "Server error")}: ${code}`;
  };

  // отправляет мои шаги, если они изменились
  const lbUpload = async (profile, session) => {
    const { week, weekSteps: mine, totalSteps: all } = lbScores.current;
    const photo = profile.photo === false ? "" : await makeThumb(avatar);
    const stamp = `${profile.name}|${week}|${mine}|${all}|${photo.length}:${photo.slice(-40)}`;
    if (lbSent.current === stamp) return;
    const okTotal = await saveScore(session, "total", week, profile.name, all, photo);
    const okWeek = await saveScore(session, "week", week, profile.name, mine, photo);
    setLbPhotoBlocked(!(okTotal && okWeek));
    lbSent.current = stamp;
    if (!profile.weeks?.includes(week)) setLb((current) => ({ ...current, weeks: [...new Set([...(current.weeks || []), week])] }));
  };

  const lbRefresh = async (profile = lb, period = lbPeriod) => {
    if (!profile.on) return;
    const ticket = ++lbTicket.current;
    setLbView((view) => ({ ...view, loading: true, error: "" }));
    try {
      const session = await signIn(profile);
      await lbUpload(profile, session);
      const { week, weekSteps: mine, totalSteps: all } = lbScores.current;
      const result = await loadTop(session, period, week, period === "week" ? mine : all);
      if (ticket === lbTicket.current) setLbView({ period, list: result.list, place: result.place, uid: session.uid, loading: false, error: "" });
    } catch (error) {
      if (ticket === lbTicket.current) setLbView((view) => ({ ...view, loading: false, error: error.message }));
    }
  };

  const lbJoin = async () => {
    const name = lbName.trim().slice(0, 24);
    if (!name) {
      showNotice(L("Впиши имя", "Enter a name"));
      return;
    }
    setLbView((view) => ({ ...view, loading: true, error: "" }));
    try {
      const session = await signIn(lb);
      const profile = { ...lb, on: true, name, refresh: session.refresh, weeks: lb.weeks || [] };
      setLb(profile);
      lbSent.current = "";
      await lbRefresh(profile);
    } catch (error) {
      setLbView((view) => ({ ...view, loading: false, error: error.message }));
    }
  };

  // выход: удаляем свои записи на сервере
  const lbLeave = async () => {
    if (!lbLeaveArmed) {
      setLbLeaveArmed(true);
      window.setTimeout(() => setLbLeaveArmed(false), 3500);
      return;
    }
    setLbLeaveArmed(false);
    setLbView((view) => ({ ...view, loading: true, error: "" }));
    try {
      const session = await signIn(lb);
      lbTicket.current += 1;
      await removeScore(session, "total", monday);
      for (const week of new Set([...(lb.weeks || []), monday])) await removeScore(session, "week", week);
      setLb((current) => ({ ...current, on: false, weeks: [] }));
      lbSent.current = "";
      setLbView({ period: "week", list: [], place: 0, uid: "", loading: false, error: "" });
      showNotice(L("Ты вышел из топа", "You left the leaderboard"));
    } catch (error) {
      setLbView((view) => ({ ...view, loading: false, error: error.message }));
    }
  };

  useEffect(() => {
    if (active === "top") lbRefresh(lb, lbPeriod);
  }, [active, lbPeriod]);

  // пока приложение открыто, раз в 5 минут отправляем свежие шаги (и сразу после запуска)
  useEffect(() => {
    if (!lb.on) return undefined;
    const send = () => signIn(lb).then((session) => lbUpload(lb, session)).catch(() => {});
    const first = window.setTimeout(send, 4000);
    const timer = window.setInterval(send, 5 * 60000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(timer);
    };
  }, [lb.on, lb.name, lb.photo, avatar]);

  const lbTogglePhoto = () => {
    const profile = { ...lb, photo: lb.photo === false };
    setLb(profile);
    if (profile.on) lbRefresh(profile);
  };
  const lbFace = (picture, name, size = 38) => (
    <span aria-hidden="true" style={{ width: size, height: size, flex: "none", display: "grid", placeItems: "center", borderRadius: Math.round(size * 0.34), background: "#dbe8ff", backgroundImage: picture ? `url(${picture})` : "none", backgroundSize: "cover", backgroundPosition: "center", color: "#213c73", fontSize: Math.round(size * 0.42), fontWeight: 800 }}>
      {!picture && name.trim().slice(0, 1).toUpperCase()}
    </span>
  );
  const lbPhotoSwitch = (
    <label style={{ display: "flex", alignItems: "center", gap: 10, margin: "0 2px 12px", fontSize: 12, fontWeight: 700, color: "#6b7a90", cursor: "pointer" }}>
      {lbFace(lb.photo === false ? "" : avatar, lbName || lb.name || "?", 34)}
      <span style={{ flex: 1 }}>
        {L("Показывать мою аватарку", "Show my photo")}
        {!avatar && <small style={{ display: "block", fontWeight: 600, color: "#99a2af" }}>{L("Фото можно добавить в «Профиле»", "Add a photo in Profile")}</small>}
      </span>
      <input type="checkbox" checked={lb.photo !== false} onChange={lbTogglePhoto} style={{ width: 20, height: 20, flex: "none" }} />
    </label>
  );

  const lbMySteps = lbPeriod === "week" ? weekSteps : totalSteps;
  const lbReady = lbView.period === lbPeriod;
  const lbRows = lbReady ? lbView.list : [];
  const lbCard = { padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" };
  const lbButton = { width: "100%", padding: "13px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 13, fontWeight: 800, cursor: "pointer" };
  const lbRow = (place, name, value, me, key, picture) => (
    <div key={key} style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 12px", marginBottom: 6, borderRadius: 15, background: me ? "#edf3ff" : "#fff", border: me ? "2px solid #315da8" : "2px solid #e9edf2" }}>
      <b style={{ width: 34, textAlign: "center", fontSize: place <= 3 ? 20 : 13, color: "#6b7a90" }}>{place <= 3 ? ["🥇", "🥈", "🥉"][place - 1] : place}</b>
      {lbFace(picture, name)}
      <span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 13, fontWeight: 800, color: "#1d2735" }}>
        {name}
        {me && <span style={{ marginLeft: 6, fontSize: 10, color: "#315da8" }}>{L("это ты", "you")}</span>}
      </span>
      <b style={{ fontSize: 13, color: "#1d2735", whiteSpace: "nowrap" }}>{value.toLocaleString(locale)}</b>
    </div>
  );

  const topPage = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("СОРЕВНОВАНИЕ", "COMPETITION")}</p>
        <h2>{L("Топ участников", "Leaderboard")}</h2>
        <p>{L("Кто сколько прошёл и какое у тебя место", "Who walked how much, and your place")}</p>
      </div>

      {lbView.error && (
        <div style={{ ...lbCard, marginBottom: 10, background: "#fff4ec", borderColor: "#f4d3b5", color: "#a4561b", fontSize: 12, lineHeight: 1.45 }}>
          {lbErrorText(lbView.error)}
        </div>
      )}

      {!lb.on ? (
        <div style={lbCard}>
          <b style={{ fontSize: 14, color: "#1d2735" }}>{L("Участвовать в топе", "Join the leaderboard")}</b>
          <p style={{ margin: "6px 0 12px", fontSize: 12, lineHeight: 1.5, color: "#6b7a90" }}>
            {L("Другие участники увидят это имя, количество шагов и аватарку, если она включена. Выйти можно в любой момент.", "Others will see this name, your step count and your photo if enabled. You can leave at any time.")}
          </p>
          <input
            value={lbName}
            maxLength={24}
            onChange={(event) => setLbName(event.target.value)}
            placeholder={L("Твоё имя в топе", "Your name")}
            style={{ width: "100%", boxSizing: "border-box", marginBottom: 10, padding: "12px", borderRadius: 12, border: "1px solid #e9edf2", background: "#fff", color: "#1d2735", fontSize: 14, fontWeight: 700 }}
          />
          {lbPhotoSwitch}
          <button onClick={lbJoin} disabled={lbView.loading} style={lbButton}>
            {lbView.loading ? L("Подключаюсь…", "Connecting…") : L("Участвовать", "Join")}
          </button>
        </div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 2, padding: 4, marginBottom: 12, borderRadius: 16, background: "#eaeef5" }}>
            {[["week", L("За неделю", "This week")], ["total", L("За всё время", "All time")]].map(([id, label]) => (
              <button key={id} onClick={() => setLbPeriod(id)} style={{ flex: 1, padding: "10px 6px", border: 0, borderRadius: 12, background: lbPeriod === id ? "#fff" : "transparent", color: lbPeriod === id ? "#315da8" : "#6b7a90", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, padding: 16, marginBottom: 12, borderRadius: 20, background: "#1f3a72", color: "#fff" }}>
            <div style={{ textAlign: "center", minWidth: 70 }}>
              <div style={{ fontSize: 30, fontWeight: 800 }}>{lbReady && lbView.place ? lbView.place : "—"}</div>
              <div style={{ fontSize: 10, opacity: 0.75 }}>{L("место", "place")}</div>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", fontSize: 14, fontWeight: 800 }}>{lb.name}</div>
              <div style={{ fontSize: 12, opacity: 0.8 }}>{lbMySteps.toLocaleString(locale)} {L("шагов", "steps")}</div>
            </div>
            <button onClick={() => lbRefresh()} disabled={lbView.loading} aria-label={L("Обновить", "Refresh")} style={{ width: 40, height: 40, border: 0, borderRadius: 13, background: "rgba(255,255,255,.16)", color: "#fff", fontSize: 18, cursor: "pointer" }}>
              {lbView.loading ? "…" : "↻"}
            </button>
          </div>

          {lbPhotoBlocked && lb.photo !== false && (
            <div style={{ ...lbCard, marginBottom: 10, background: "#fff4ec", borderColor: "#f4d3b5", color: "#a4561b", fontSize: 12, lineHeight: 1.45 }}>
              {L("Шаги отправлены, но фото сервер не принял: обнови правила (Rules) в Firestore.", "Steps sent, but the photo was rejected: update Firestore Rules.")}
            </div>
          )}
          {lbPhotoSwitch}

          {lbRows.map((row, index) => lbRow(index + 1, row.name, row.steps, row.uid === lbView.uid, row.uid, row.avatar))}
          {lbReady && lbView.place > TOP_LIMIT && lbRow(lbView.place, lb.name, lbMySteps, true, "me", lb.photo === false ? "" : avatar)}
          {!lbRows.length && !lbView.loading && !lbView.error && (
            <div className="empty-coupon">{L("Пока никого нет", "Nobody here yet")}</div>
          )}

          <button onClick={lbLeave} style={{ width: "100%", marginTop: 8, padding: "12px", border: 0, borderRadius: 14, background: "transparent", color: lbLeaveArmed ? "#d4453b" : "#8d98a7", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
            {lbLeaveArmed ? L("Нажми ещё раз, чтобы выйти", "Tap again to leave") : L("Выйти из топа", "Leave the leaderboard")}
          </button>
        </>
      )}
    </>
  );

  const healthIds = healthClaimed.day === dayNow ? healthClaimed.ids : [];
  const claimHealth = (id) => {
    if (healthIds.includes(id)) return;
    setHealthClaimed({ day: dayNow, ids: [...healthIds, id] });
    setCoins((value) => value + HEALTH_REWARD);
    playSound("reward");
    buzz([30, 25, 50]);
    setPetHop((value) => value + 1);
    showNotice(id === "water" ? L(`+${HEALTH_REWARD} монеты за воду 💧`, `+${HEALTH_REWARD} coins for water 💧`) : L(`+${HEALTH_REWARD} монеты за активность 💪`, `+${HEALTH_REWARD} coins for activity 💪`));
  };
  const healthReward = (id, done, hint) =>
    healthIds.includes(id) ? (
      <div style={{ marginTop: 6, fontSize: 10, fontWeight: 800, color: "#3c9a5a" }}>✓ {L("Норма, награда получена", "Done, reward claimed")}</div>
    ) : done ? (
      <button onClick={() => claimHealth(id)} style={{ ...healthButton, width: "100%", marginTop: 8, padding: "0 6px", background: "#c9f25c", color: "#14214d", fontSize: 12 }}>{L("Забрать", "Claim")} +{HEALTH_REWARD}</button>
    ) : (
      <div style={{ marginTop: 6, fontSize: 10, color: "#8d98a7" }}>{hint}</div>
    );
  // ближайшая постоянная награда за воду или минуты; нажатие открывает коллекцию
  const nextAward = (type, count) => {
    const next = [...TITLES.map((item) => ["titles", item]), ...FRAMES.map((item) => ["frames", item])]
      .filter(([, item]) => item.need && item.need.type === type && item.need.value > count)
      .sort((a, b) => a[1].need.value - b[1].need.value)[0];
    const tab = next ? next[0] : "titles";
    const name = next ? next[1].name[lang === "ru" ? 0 : 1] : "";
    return (
      <div role="button" onClick={() => { setCollectionTab(tab); setActive("books"); }} style={{ marginTop: 8, paddingTop: 7, borderTop: "1px solid rgba(60,90,140,.14)", fontSize: 10, lineHeight: 1.4, color: "#6b7a90", cursor: "pointer" }}>
        {next ? (
          <>
            🏅 {next[0] === "titles" ? L("Титул", "Title") : L("Рамка", "Frame")} «{name}»
            <b style={{ display: "block", color: "#1d2735" }}>{count} / {next[1].need.value} {L("дней с нормой", "goal days")}</b>
          </>
        ) : (
          <>🏅 {L("Все награды открыты", "All awards unlocked")}</>
        )}
      </div>
    );
  };
  const healthButton = { display: "inline-flex", alignItems: "center", justifyContent: "center", width: "auto", height: 34, padding: "0 12px", border: 0, borderBottom: 0, borderRadius: 11, fontSize: 15, fontWeight: 800, cursor: "pointer", boxSizing: "border-box" };
  const columnStyle = (background) => ({ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", padding: "12px 10px", borderRadius: 16, background });
  const gridStyle = { display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px 2px", justifyItems: "center", margin: "8px 0" };
  const rowStyle = { display: "flex", alignItems: "center", justifyContent: "space-between", height: 52 };
  const sideStyle = { ...healthButton, width: 34, minWidth: 0, padding: 0, fontSize: 14 };
  const noteStyle = { minHeight: 30, marginTop: 4, fontSize: 10, lineHeight: 1.45, textAlign: "center" };
  const minutesClaimed = healthIds.includes("minutes");
  const waterClaimed = healthIds.includes("water");
  const columnNote = (claimed, done, hint) => (
    <div style={{ ...noteStyle, color: claimed || done ? "#2f8a4c" : "#6b7a90", fontWeight: claimed ? 800 : 600 }}>
      {claimed ? `✓ ${L("Награда получена", "Reward claimed")}` : hint}
    </div>
  );
  const healthCard = (
    <div style={{ margin: "14px 0 12px", padding: "12px", borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
      <style>{HEALTH_CSS}</style>
      <div style={{ fontSize: 11, fontWeight: 800, letterSpacing: ".06em", color: "#8d98a7" }}>{L("ЗДОРОВЬЕ СЕГОДНЯ", "HEALTH TODAY")}</div>
      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <div style={columnStyle("#eefaf3")}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#3c9a5a", whiteSpace: "nowrap" }}>⏱️ {L("Активные минуты", "Active minutes")}</div>
          <div style={{ marginTop: 4, fontSize: 22, fontWeight: 800, color: "#1d2735" }}>
            {activeMinutes}
            <span style={{ marginLeft: 4, fontSize: 11, fontWeight: 600, color: "#8d98a7" }}>/ {ACTIVE_GOAL} {L("мин", "min")}</span>
          </div>
          <div style={gridStyle}>
            {Array.from({ length: 8 }, (_, index) => <MinuteDot key={index} part={(activeMinutes / ACTIVE_GOAL) * 8 - index} />)}
          </div>
          <div style={rowStyle}>
            <span style={{ ...sideStyle, cursor: "default", background: "#dcf3e4", color: "#2f8a4c", fontSize: 12 }}>+{HEALTH_REWARD}🪙</span>
            <button
              onClick={() => activeMinutes >= ACTIVE_GOAL && !minutesClaimed && claimHealth("minutes")}
              aria-label={L("Награда за активные минуты", "Active minutes reward")}
              style={{ width: 46, height: 46, padding: 0, border: "3px solid #4fc36d", borderRadius: "50%", background: activeMinutes >= ACTIVE_GOAL && !minutesClaimed ? "#c9f25c" : "#dcf3e4", fontSize: 22, cursor: "pointer" }}
            >
              {activeMinutes >= ACTIVE_GOAL && !minutesClaimed ? "🎁" : "🏃"}
            </button>
            <span style={{ ...sideStyle, cursor: "default", background: "#dcf3e4", color: "#2f8a4c", fontSize: activeMinutes >= ACTIVE_GOAL ? 16 : 12 }}>{activeMinutes >= ACTIVE_GOAL ? "✓" : ACTIVE_GOAL - activeMinutes}</span>
          </div>
          {columnNote(minutesClaimed, activeMinutes >= ACTIVE_GOAL, activeMinutes >= ACTIVE_GOAL ? L("Нажми на подарок", "Tap the gift") : L(`Ещё ${ACTIVE_GOAL - activeMinutes} мин до награды`, `${ACTIVE_GOAL - activeMinutes} min to the reward`))}
          <div style={{ marginTop: "auto" }}>{nextAward("active", activeGoalDays)}</div>
        </div>
        <div style={columnStyle("#eaf4ff")}>
          <div style={{ fontSize: 11, fontWeight: 800, color: "#2f6fb8" }}>💧 {L("Вода", "Water")}</div>
          <div style={{ marginTop: 4, fontSize: 22, fontWeight: 800, color: "#1d2735" }}>
            {waterToday}
            <span style={{ marginLeft: 4, fontSize: 11, fontWeight: 600, color: "#8d98a7" }}>/ {WATER_GOAL} {L("стаканов", "glasses")}</span>
          </div>
          <div style={gridStyle}>
            {Array.from({ length: WATER_GOAL }, (_, index) => <WaterGlass key={index} id={index} full={index < waterToday} />)}
          </div>
          <div style={rowStyle}>
            <button onClick={removeGlass} aria-label={L("Убрать стакан", "Remove glass")} style={{ ...sideStyle, background: "#dbe9f8", color: "#2f6fb8", opacity: waterToday === 0 ? 0.5 : 1 }} disabled={waterToday === 0}>−1</button>
            <button onClick={addGlass} aria-label={L("Выпить стакан", "Drink a glass")} style={{ padding: "0 2px", border: 0, background: "none", cursor: "pointer" }}>
              <WaterGlass id="main" full lime width={36} />
            </button>
            <button onClick={addGlass} aria-label={L("Добавить стакан", "Add glass")} style={{ ...sideStyle, background: "#c9f25c", color: "#2f4a06" }}>+1</button>
          </div>
          {waterToday >= WATER_GOAL && !waterClaimed ? (
            <button onClick={() => claimHealth("water")} style={{ ...healthButton, width: "100%", height: 30, marginTop: 4, padding: 0, background: "#c9f25c", color: "#14214d", fontSize: 12 }}>{L("Забрать", "Claim")} +{HEALTH_REWARD}</button>
          ) : (
            columnNote(waterClaimed, false, L(`Ещё ${WATER_GOAL - waterToday} ст. до награды`, `${WATER_GOAL - waterToday} more to the reward`))
          )}
          <div style={{ marginTop: "auto" }}>{nextAward("water", waterDays)}</div>
        </div>
      </div>
    </div>
  );

const home = (
    <>

      <section className="hero-card" style={season ? { background: SEASONS[season].hero } : undefined}>
        <SeasonTop season={season} />
        <div className="hero-top">
          <div>
            <div style={{ position: "relative", zIndex: 2, margin: "-22px 0 8px -12px", lineHeight: 0 }}>
              <DateSigns lang={lang} season={season} />
            </div>
            <h2>{sloganFor(steps, lang)}</h2>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12, flex: "none" }}>
          <span style={{ position: "relative", display: "flex", flex: "none", marginTop: season ? 14 : 0 }}>
            <SeasonHat season={season} />
            <button
              className="round-button profile-hero-avatar"
              onClick={() => setActive("profile")}
              aria-label={L("Открыть профиль", "Open profile")}
              style={{ width: 100, height: 84, ...(avatar ? { backgroundImage: `url(${avatar})` } : {}), ...frameStyle }}
            >
              {!avatar && profileName.trim().slice(0, 1).toUpperCase()}
            </button>
            <FrameArt art={activeFrame.art} />
            {activeTitle && (
              <span style={{ position: "absolute", right: -7, bottom: -7, zIndex: 3 }}>
                <TitleBadge id={activeTitle.id} size={28} />
              </span>
            )}
          </span>
          <span className="hero-level-label" style={{ position: "static", display: "inline-flex", alignItems: "center", gap: 5, whiteSpace: "nowrap" }}>
            {activeTitle && <TitleBadge id={activeTitle.id} size={15} />}
            <span>{L(`Уровень ${level}`, `Level ${level}`)}{activeTitle ? ` · ${titleName}` : ""}</span>
          </span>
          </div>
        </div>
        <div className="hero-main" style={{ marginTop: 14 }}>
          <ProgressRing progress={progress} lang={lang} walking={walking} />
          <div className="hero-number">
            <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: "6px 10px" }}>
              <span style={{ display: "block", fontSize: 32, lineHeight: 1.1, fontWeight: 800, letterSpacing: "-1.3px" }}>{steps.toLocaleString(locale)}</span>
              <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                <MiniRing value={distance} label={L("км", "km")} progress={(steps * 0.00072) / Math.max(0.1, goal * 0.00072)} color="#c9f25c" />
                <MiniRing value={calories.toLocaleString(locale)} label={L("ккал", "kcal")} progress={(steps * 0.045) / Math.max(1, goal * 0.045)} color="#ffb25c" />
                <button onClick={explainLife} aria-label={L("Прибавка к жизни сегодня", "Life added today")} style={{ position: "relative", padding: 0, border: 0, background: "none", cursor: "pointer", display: "flex" }}>
                  {/* значок «инфо»: видно, что по кругу можно нажать */}
                  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" style={{ position: "absolute", top: -12, right: -5, zIndex: 3, filter: "drop-shadow(0 2px 3px rgba(0,0,0,.4))" }}>
                    <circle cx="10" cy="10" r="10" fill="#ffffff" />
                    <circle cx="10" cy="5.600" r="1.700" fill="#23479a" />
                    <rect x="8.500" y="8.400" width="3" height="7.600" rx="1.500" fill="#23479a" />
                  </svg>
                  <MiniRing value={lifeMinutes < 100 ? `+${lifeMinutes}` : `+${(lifeMinutes / 60).toFixed(1)}`} label={lifeMinutes < 100 ? L("мин ♥", "min ♥") : L("час ♥", "hr ♥")} progress={lifeMinutes / LIFE_MAX} color="#ff7eb0" />
                </button>
              </span>
            </div>
            <small>{L("из", "of")} {goal.toLocaleString(locale)} {L("шагов", "steps")}</small>
            <div className="goal-line">
              <span style={{ width: `${progress}%` }} />
            </div>
            <p>
              {goal - steps > 0
                ? L(`Осталось ${(goal - steps).toLocaleString(locale)} шагов`, `${(goal - steps).toLocaleString(locale)} steps left`)
                : L("Цель выполнена — отлично!", "Goal complete — great job!")}
            </p>
          </div>
        </div>
        <div className="hero-actions">
          <button onClick={cycleGoal}>
            <Icon name="target" size={17} /> {L("Цель:", "Goal:")} {goalLabel}
          </button>
          <button onClick={() => startSensor(false)}>
            <WingedLogo walking={walking} className="action-winged-logo" />{" "}
            {sensorState === "active" ? L("Шагомер включён", "Step counter on") : L("Включить шагомер", "Enable step counter")}
          </button>
        </div>
      </section>

      {healthCard}
      {petCard}

      {summary && summary.total > 0 && (
        <button
          onClick={() => setWeekOpen(true)}
          style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", margin: "0 0 14px", padding: "13px 16px", border: "1px solid #f0dfb2", borderRadius: 20, background: "linear-gradient(135deg,#fff8e1,#fff1cf)", textAlign: "left", cursor: "pointer", boxSizing: "border-box" }}
        >
          <span style={{ fontSize: 28 }}>📅</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <b style={{ display: "block", fontSize: 13, color: "#3a2705" }}>{dowNow === 1 ? L("Итоги прошлой недели готовы", "Last week's summary is ready") : L("Итоги недели", "Weekly summary")}</b>
            <small style={{ display: "block", marginTop: 2, fontSize: 10, color: "#8a6a2a" }}>
              {summary.total.toLocaleString(locale)} {L("шагов", "steps")} · {L(`цель ${summary.goalDays} из 7 дней`, `goal on ${summary.goalDays} of 7 days`)}
            </small>
          </span>
          <span style={{ color: "#b08a3a", fontSize: 18 }}>›</span>
        </button>
      )}



      <div style={{ display: "flex", gap: 8, margin: "0 0 12px" }}>
        {[["🔥", streak], ["🎯", `${weekDoneCount}/7`], ["🪙", coins.toLocaleString(locale)]].map(([icon, value], index) => (
          <div key={index} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6, padding: "10px 8px", borderRadius: 14, background: "#fff", border: "1px solid #e9edf2", fontSize: 15, fontWeight: 800, color: "#1d2735" }}>
            <span style={{ fontSize: 17 }}>{icon}</span>
            {value}
          </div>
        ))}
      </div>
      {rewardsCard}
      <Rest
        lang={lang}
        day={dayNow}
        steps={realSteps}
        coins={coins}
        onCoins={(delta) => setCoins((value) => Math.max(0, value + delta))}
        cities={JOURNEY.filter((stop, index) => lifetimeSteps >= stop.steps || index <= journeyReached)}
        renderCard={(id) => {
          const index = JOURNEY.findIndex((stop) => stop.id === id);
          return <Postcard id={id} index={index} flag={JOURNEY_INFO[id].flag} title={id === "finish" ? (lang === "ru" ? "Кругосветка" : "Around the world") : JOURNEY[index].name[lang === "ru" ? 0 : 1].replace(/ \(.*\)/, "")} art={JOURNEY_ART[id].art} back={JOURNEY_BACK[id]?.art} />;
        }}
        onWin={(message) => { playSound("winRare"); buzz([50, 40, 50, 40, 120]); showNotice(message); }}
        onTap={() => buzz(12)}
      />
      {duelCard}
      {journeyCard}
      {levelCard}

      <div className="reminder-card">
        <Icon name="bell" size={20} />
        <div>
          <b>{L("Время напоминания", "Reminder time")}</b>
          <small>{L("Можно изменить в профиле", "Change it in Profile")}</small>
        </div>
        <strong>{reminderTime}</strong>
      </div>

      <div className={`sensor-banner ${sensorState}`}>
        <span className="sensor-dot" />
        <span>{sensorLabel}</span>
        {sensorState === "denied" && (
          <button className="permission-button" onClick={openPermissionSettings}>
            {L("Открыть настройки", "Open settings")}
          </button>
        )}
      </div>
    </>
  );

  // Вода и активные минуты по дням: для статистики и итогов недели
  // минуты жизни считаются из шагов каждого дня, поэтому прошлые дни не теряются
  const lifeOfDay = (day) => lifeMinutesFor(day === dayNow ? realSteps : fullHistory[day] || 0);
  const lifeSum = (days) => days.reduce((sum, day) => sum + lifeOfDay(day), 0);
  const lifeChart = (days, selectable) => {
    const values = days.map(lifeOfDay);
    return (
      <div style={{ margin: "14px 0", padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
        <b style={{ fontSize: 13, color: "#1d2735" }}>💗 {L("Прибавка к жизни по дням", "Life added by day")}</b>
        <div style={{ marginTop: 3, fontSize: 11, color: "#6b7a90" }}>
          {L("За 7 дней", "7 days")}: <b style={{ color: "#c93d63" }}>+{lifeText(lifeSum(days), lang)}</b> · {L("ч:мин", "h:min")}
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 8 }}>
          {days.map((day, index) => (
            <div key={day} role={selectable ? "button" : undefined} onClick={() => selectable && setSelectedDay(day)} style={{ flex: 1, minWidth: 0, textAlign: "center", cursor: selectable ? "pointer" : "default" }}>
              <div style={{ height: 76, display: "flex", flexDirection: "column", justifyContent: "flex-end" }}>
                <span style={{ fontSize: 9, fontWeight: 700, color: "#6b7a90" }}>{values[index] ? lifeClock(values[index]) : ""}</span>
                <span style={{ display: "block", height: Math.max(3, (values[index] / LIFE_MAX) * 60), marginTop: 2, borderRadius: 5, background: values[index] > 0 ? "linear-gradient(180deg,#ff6f91,#ffa08a)" : "#edf0f5" }} />
              </div>
              <span style={{ display: "block", marginTop: 4, fontSize: 9, fontWeight: 800, color: selectable && day === selectedDay ? "#c93d63" : "#8d98a7" }}>{weekdayLabels[(new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8))).getDay() + 6) % 7]}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const healthWeek = (days, selectable) => (
    <div style={{ margin: "14px 0", padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
      <b style={{ fontSize: 13, color: "#1d2735" }}>{L("Здоровье по дням", "Health by day")}</b>
      {[
        ["⏱️", L("Минуты", "Minutes"), days.map(minutesOf), ACTIVE_GOAL, "#4fc36d", "#bfe8cc"],
        ["💧", L("Вода", "Water"), days.map(waterOf), WATER_GOAL, "#4a9be8", "#bcdcf9"],
      ].map(([emoji, title, values, target, full, part]) => {
        const top = Math.max(target, ...values);
        return (
          <div key={title} style={{ marginTop: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#6b7a90" }}>
              <span>{emoji} {title}</span>
              <span>{L(`норма ${target}: ${values.filter((value) => value >= target).length} из 7 дн.`, `goal ${target}: ${values.filter((value) => value >= target).length} of 7 days`)}</span>
            </div>
            <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
              {values.map((value, index) => (
                <div key={days[index]} role={selectable ? "button" : undefined} onClick={() => selectable && setSelectedDay(days[index])} style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "flex-end", height: 62, cursor: selectable ? "pointer" : "default" }}>
                  <span style={{ textAlign: "center", fontSize: 9, fontWeight: 700, color: "#6b7a90" }}>{value || ""}</span>
                  <span style={{ display: "block", height: Math.max(3, (value / top) * 44), marginTop: 2, borderRadius: 5, background: value >= target ? full : value > 0 ? part : "#edf0f5" }} />
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <div style={{ display: "flex", gap: 6, marginTop: 5 }}>
        {days.map((day) => (
          <span key={day} style={{ flex: 1, textAlign: "center", fontSize: 9, fontWeight: 800, color: selectable && day === selectedDay ? "#315da8" : "#8d98a7" }}>{weekdayLabels[(new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8))).getDay() + 6) % 7]}</span>
        ))}
      </div>
    </div>
  );

  const statsPage = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("АНАЛИТИКА", "ANALYTICS")}</p>
        <h2>{L("Статистика", "Statistics")}</h2>
      </div>
      <div style={{ display: "flex", gap: 2, padding: 4, margin: "0 0 14px", borderRadius: 16, background: "#eaeef5" }}>
        {[["week", L("Неделя", "Week")], ["month", L("Месяц", "Month")], ["records", L("Рекорды", "Records")]].map(([id, label]) => (
          <button key={id} onClick={() => setStatsTab(id)} style={{ flex: 1, padding: "10px 4px", border: 0, borderRadius: 12, background: statsTab === id ? "#fff" : "transparent", color: statsTab === id ? "#315da8" : "#6b7a90", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
            {label}
          </button>
        ))}
      </div>

      {statsTab === "week" && (
        <>
      <WeekChart data={weekData} today={realSteps} selectedKey={selectedDay} onSelect={setSelectedDay} lang={lang} goal={goalLabel} />
      {(() => {
        const [sy, sm, sd] = selectedDay.split("-").map(Number);
        const picked = fullHistory[selectedDay] || 0;
        const pickedPercent = Math.min(100, Math.round((picked / goal) * 100));
        const reached = picked >= goal || doneOnly.has(selectedDay);
        const title = new Date(sy, sm - 1, sd).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
        return (
          <div style={{ margin: "14px 0", padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <b style={{ fontSize: 13, color: "#1d2735", textTransform: "capitalize" }}>{title}</b>
              <span style={{ padding: "4px 8px", borderRadius: 8, fontSize: 9, fontWeight: 800, background: reached ? "#e6f7ea" : picked > 0 ? "#eef3fb" : "#f1f3f6", color: reached ? "#3c9a5a" : picked > 0 ? "#5b7fb8" : "#99a2af" }}>
                {reached ? L("✓ Цель выполнена", "✓ Goal reached") : picked > 0 ? L(`Не хватило ${(goal - picked).toLocaleString(locale)}`, `${(goal - picked).toLocaleString(locale)} short`) : L("Нет данных", "No data")}
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, margin: "12px 0" }}>
              {[
                [picked.toLocaleString(locale), L("шагов", "steps")],
                [(picked * 0.00072).toFixed(1), L("км", "km")],
                [Math.round(picked * 0.045).toLocaleString(locale), L("ккал", "kcal")],
              ].map(([value, label]) => (
                <div key={label} style={{ padding: "10px 4px", borderRadius: 14, background: "#f5f7fb", textAlign: "center" }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#1d2735" }}>{value}</div>
                  <div style={{ marginTop: 2, fontSize: 9, color: "#99a2af" }}>{label}</div>
                </div>
              ))}
            </div>
            <div style={{ height: 8, borderRadius: 8, background: "#edf0f5", overflow: "hidden" }}>
              <div style={{ width: `${pickedPercent}%`, height: "100%", borderRadius: 8, background: reached ? "#4fc36d" : "#5b8ee6" }} />
            </div>
            <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: 10, color: "#8d98a7" }}>
              <span>{L(`${pickedPercent}% от цели`, `${pickedPercent}% of goal`)}</span>
              <span>{L("цель", "goal")} {goal.toLocaleString(locale)}</span>
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 9, fontSize: 11, fontWeight: 700, color: "#44546b" }}>
              <span>⏱️ {minutesOf(selectedDay)} {L("мин", "min")}</span>
              <span>💧 {waterOf(selectedDay)} {L(`из ${WATER_GOAL}`, `of ${WATER_GOAL}`)}</span>
            </div>
            {(picked > 0 && picked === recordSteps) && <div style={{ marginTop: 8, fontSize: 10, fontWeight: 800, color: "#c4871a" }}>🏅 {L("Рекорд дня", "Daily record")}</div>}
            {doneSet.has(selectedDay) && <div style={{ marginTop: 4, fontSize: 10, fontWeight: 800, color: "#3c9a5a" }}>🔥 {L("День входит в серию", "Counts toward your streak")}</div>}
            {frozenSet.has(selectedDay) && !doneOnly.has(selectedDay) && <div style={{ marginTop: 4, fontSize: 10, fontWeight: 800, color: "#2a6fb8" }}>❄️ {L("Серию сохранила заморозка", "A streak freeze saved your streak")}</div>}
            {selectedDay === dayNow && bonusToday > 0 && (
              <div style={{ marginTop: 4, fontSize: 10, color: "#8d98a7" }}>
                {L(`В кольце на главной ещё ${bonusToday.toLocaleString(locale)} бонусных шагов с колеса`, `The home ring also has ${bonusToday.toLocaleString(locale)} bonus steps from the wheel`)}
              </div>
            )}
          </div>
        );
      })()}
      {lifeChart(weekData.map((item) => item.key), true)}
      {healthWeek(weekData.map((item) => item.key), true)}
        </>
      )}

      {statsTab === "month" && (
        <>
      <div style={{ margin: "14px 0", padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
        <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 10 }}>
          <b style={{ fontSize: 13, color: "#1d2735" }}>{L("История за 4 недели — нажми на день", "Last 4 weeks — tap a day")}</b>
          <span style={{ fontSize: 9, color: "#99a2af" }}>{L("среднее", "average")}: {averageSteps.toLocaleString(locale)}</span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 6 }}>
          {weekdayLabels.map((label) => (
            <div key={label} style={{ textAlign: "center", fontSize: 9, color: "#99a2af", fontWeight: 700 }}>{label}</div>
          ))}
          {calendarDays.map((day) => {
            const [background, color] = dayColor(day);
            const future = day > dayNow;
            return (
              <button
                key={day}
                onClick={() => !future && setSelectedDay(day)}
                disabled={future}
                style={{ aspectRatio: "1", display: "grid", placeItems: "center", padding: 0, borderRadius: 10, background, color, fontSize: 10, fontWeight: 800, opacity: future ? 0.35 : 1, boxSizing: "border-box", border: day === selectedDay ? "2px solid #1d2735" : day === dayNow ? "2px solid #315da8" : "2px solid transparent", cursor: future ? "default" : "pointer" }}
              >
                {frozenSet.has(day) && !doneOnly.has(day) ? "❄" : Number(day.slice(8))}
              </button>
            );
          })}
        </div>
        <div style={{ display: "flex", gap: 12, marginTop: 12, fontSize: 9, color: "#8d98a7", flexWrap: "wrap" }}>
          <span><b style={{ color: "#4fc36d" }}>■</b> {L("цель выполнена", "goal reached")}</span>
          <span><b style={{ color: "#a9c8f5" }}>■</b> {L("больше половины", "over half")}</span>
          <span><b style={{ color: "#dbe8ff" }}>■</b> {L("есть шаги", "some steps")}</span>
        </div>
      </div>
      {(() => {
        const [sy, sm, sd] = selectedDay.split("-").map(Number);
        const picked = fullHistory[selectedDay] || 0;
        const pickedPercent = Math.min(100, Math.round((picked / goal) * 100));
        const reached = picked >= goal || doneOnly.has(selectedDay);
        const title = new Date(sy, sm - 1, sd).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" });
        return (
          <div style={{ margin: "14px 0", padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <b style={{ fontSize: 13, color: "#1d2735", textTransform: "capitalize" }}>{title}</b>
              <span style={{ padding: "4px 8px", borderRadius: 8, fontSize: 9, fontWeight: 800, background: reached ? "#e6f7ea" : picked > 0 ? "#eef3fb" : "#f1f3f6", color: reached ? "#3c9a5a" : picked > 0 ? "#5b7fb8" : "#99a2af" }}>
                {reached ? L("✓ Цель выполнена", "✓ Goal reached") : picked > 0 ? L(`Не хватило ${(goal - picked).toLocaleString(locale)}`, `${(goal - picked).toLocaleString(locale)} short`) : L("Нет данных", "No data")}
              </span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8, margin: "12px 0" }}>
              {[
                [picked.toLocaleString(locale), L("шагов", "steps")],
                [(picked * 0.00072).toFixed(1), L("км", "km")],
                [Math.round(picked * 0.045).toLocaleString(locale), L("ккал", "kcal")],
              ].map(([value, label]) => (
                <div key={label} style={{ padding: "10px 4px", borderRadius: 14, background: "#f5f7fb", textAlign: "center" }}>
                  <div style={{ fontSize: 17, fontWeight: 800, color: "#1d2735" }}>{value}</div>
                  <div style={{ marginTop: 2, fontSize: 9, color: "#99a2af" }}>{label}</div>
                </div>
              ))}
            </div>
            <div style={{ height: 8, borderRadius: 8, background: "#edf0f5", overflow: "hidden" }}>
              <div style={{ width: `${pickedPercent}%`, height: "100%", borderRadius: 8, background: reached ? "#4fc36d" : "#5b8ee6" }} />
            </div>
            <div style={{ marginTop: 6, display: "flex", justifyContent: "space-between", fontSize: 10, color: "#8d98a7" }}>
              <span>{L(`${pickedPercent}% от цели`, `${pickedPercent}% of goal`)}</span>
              <span>{L("цель", "goal")} {goal.toLocaleString(locale)}</span>
            </div>
            <div style={{ display: "flex", gap: 14, marginTop: 9, fontSize: 11, fontWeight: 700, color: "#44546b" }}>
              <span>⏱️ {minutesOf(selectedDay)} {L("мин", "min")}</span>
              <span>💧 {waterOf(selectedDay)} {L(`из ${WATER_GOAL}`, `of ${WATER_GOAL}`)}</span>
            </div>
            {(picked > 0 && picked === recordSteps) && <div style={{ marginTop: 8, fontSize: 10, fontWeight: 800, color: "#c4871a" }}>🏅 {L("Рекорд дня", "Daily record")}</div>}
            {doneSet.has(selectedDay) && <div style={{ marginTop: 4, fontSize: 10, fontWeight: 800, color: "#3c9a5a" }}>🔥 {L("День входит в серию", "Counts toward your streak")}</div>}
            {frozenSet.has(selectedDay) && !doneOnly.has(selectedDay) && <div style={{ marginTop: 4, fontSize: 10, fontWeight: 800, color: "#2a6fb8" }}>❄️ {L("Серию сохранила заморозка", "A streak freeze saved your streak")}</div>}
            {selectedDay === dayNow && bonusToday > 0 && (
              <div style={{ marginTop: 4, fontSize: 10, color: "#8d98a7" }}>
                {L(`В кольце на главной ещё ${bonusToday.toLocaleString(locale)} бонусных шагов с колеса`, `The home ring also has ${bonusToday.toLocaleString(locale)} bonus steps from the wheel`)}
              </div>
            )}
          </div>
        );
      })()}
        </>
      )}

      {statsTab === "records" && (
        <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 14 }}>
        {[
          ["🔥", streak, L("серия, дн.", "day streak")],
          ["🏅", bestStreak, L("лучшая серия", "best streak")],
          ["👟", recordSteps.toLocaleString(locale), L("рекорд дня", "daily record")],
        ].map(([emoji, value, label]) => (
          <div key={label} style={{ padding: "12px 8px", borderRadius: 18, background: "#fff", border: "1px solid #e9edf2", textAlign: "center" }}>
            <div style={{ fontSize: 18 }}>{emoji}</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 800, color: "#1d2735" }}>{value}</div>
            <div style={{ marginTop: 2, fontSize: 9, color: "#99a2af" }}>{label}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12, margin: "0 0 14px", padding: "12px 14px", borderRadius: 18, background: "linear-gradient(135deg,#eaf5ff,#f3f0ff)", border: "1px solid #dde8f7" }}>
        <span style={{ fontSize: 26 }}>❄️</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 12, fontWeight: 800, color: "#1d2735" }}>{L("Заморозка серии", "Streak freeze")}: {freezes}/{FREEZE_MAX}</div>
          <div style={{ marginTop: 2, fontSize: 10, lineHeight: 1.4, color: "#6b7a90" }}>{L("Спасает серию, если пропустишь один день. Работает сама.", "Saves your streak if you miss one day. Works automatically.")}</div>
        </div>
        <button onClick={buyFreeze} style={{ flex: "none", padding: "9px 11px", border: 0, borderRadius: 11, background: "#c9f25c", color: "#14214d", fontSize: 10, fontWeight: 800, cursor: "pointer", whiteSpace: "nowrap" }}>
          {L("Купить", "Buy")} · {FREEZE_PRICE}
        </button>
      </div>
      <div className="detail-list">
        {[
          [L("Всего пройдено", "Total walked"), `${Math.round(lifetimeSteps).toLocaleString(locale)} ${L("шагов", "steps")}`],
          [L("Всего километров", "Total distance"), `${(lifetimeSteps * 0.00072).toFixed(1)} ${L("км", "km")}`],
          [L("В среднем за день", "Daily average"), `${averageSteps.toLocaleString(locale)} ${L("шагов", "steps")}`],
          [L("Дней с нормой воды", "Water goal days"), waterDays],
          [L("Дней с 30 активными минутами", "Active goal days"), activeGoalDays],
          [L("Прибавлено к жизни", "Life added"), `+${lifeText(lifeSum([...new Set([...Object.keys(fullHistory), dayNow])]), lang)}`],
          [L("Монет на счету", "Coin balance"), coins.toLocaleString(locale)],
        ].map(([label, value]) => (
          <div key={label}>
            <span>{label}</span>
            <b>{value}</b>
          </div>
        ))}
      </div>
        </>
      )}
    </>
  );

  const rewards = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("МОНЕТЫ И КАРТЫ", "COINS & CARDS")}</p>
        <h2>{L("Маркет", "Market")}</h2>
        <p>{L("1 монета за 100 шагов · XP за каждый шаг", "1 coin per 100 steps · XP for every step")}</p>
      </div>
      <div className="balance-card">
        <div>
          <span>{L("Твой баланс", "Your balance")}</span>
          <strong>{coins} <small>{L("монет", "coins")}</small></strong>
        </div>
        <CoinWW />
      </div>

      <div className="section-heading compact">
        <h3>{L("W!W-карты", "W!W cards")}</h3>
      </div>
      <div style={{ margin: "0 0 10px", padding: 14, borderRadius: 20, background: "linear-gradient(135deg,#1f3a8a,#5b3fa8)", color: "#fff", boxShadow: "0 8px 20px rgba(49,60,140,.25)" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 6, textAlign: "center" }}>
          {[
            [portfolioValue.toLocaleString(locale), L("мои карты, мон.", "my cards, coins")],
            [(dividendsPerDay * todayMult).toFixed(1), L("доход сегодня", "income today")],
            [`×${todayMult}`, L("за ходьбу", "walk bonus")],
          ].map(([value, label]) => (
            <div key={label} style={{ padding: "8px 2px", borderRadius: 12, background: "rgba(255,255,255,.13)" }}>
              <div style={{ fontSize: 17, fontWeight: 800 }}>{value}</div>
              <div style={{ marginTop: 2, fontSize: 9, opacity: 0.8 }}>{label}</div>
            </div>
          ))}
        </div>
        <button
          onClick={claimDividends}
          disabled={Math.floor(nft.pending) < 1}
          style={{ width: "100%", marginTop: 10, padding: "11px", border: 0, borderRadius: 12, background: Math.floor(nft.pending) >= 1 ? "#c9f25c" : "rgba(255,255,255,.18)", color: Math.floor(nft.pending) >= 1 ? "#14214d" : "rgba(255,255,255,.65)", fontSize: 12, fontWeight: 800, cursor: Math.floor(nft.pending) >= 1 ? "pointer" : "default" }}
        >
          {Math.floor(nft.pending) >= 1 ? L(`Забрать доход: ${Math.floor(nft.pending)}`, `Collect income: ${Math.floor(nft.pending)}`) : L("Доход пока копится", "Income is building up")}
        </button>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10, margin: "0 0 8px", padding: "10px 12px", borderRadius: 16, background: "#fff1f3", border: "1px solid #ffd3da", fontSize: 11, color: "#7a2236" }}>
        <span style={{ fontSize: 20 }}>🔥</span>
        <span style={{ flex: 1 }}><b>{dealCard.name[lang === "ru" ? 0 : 1]}</b> — {L("карта дня", "card of the day")}</span>
        <b style={{ padding: "4px 8px", borderRadius: 999, background: "#ff4d6d", color: "#fff" }}>−{Math.round(NFT_DEAL_DISCOUNT * 100)}%</b>
      </div>

      <div style={{ margin: "0 0 14px", borderRadius: 16, background: "#fff", border: "1px solid #e9edf2", overflow: "hidden" }}>
        <button onClick={() => setNftHelp(!nftHelp)} aria-expanded={nftHelp} style={{ display: "flex", justifyContent: "space-between", width: "100%", padding: "12px 14px", border: 0, background: "none", color: "#315da8", fontSize: 12, fontWeight: 800, cursor: "pointer" }}>
          <span>ⓘ {L("Как это работает и бонусы", "How it works and bonuses")}</span>
          <span>{nftHelp ? "▲" : "▼"}</span>
        </button>
        {nftHelp && (
          <div style={{ padding: "0 14px 14px", fontSize: 11, lineHeight: 1.55, color: "#56657d" }}>
            <div>{L("Карты покупаются за игровые монеты целиком или по паям (100 паёв = вся карта). Чем больше ходишь, тем больше доход. Это игра: не криптовалюта и не настоящие инвестиции.", "Cards are bought with in-game coins, whole or by shares (100 shares = the whole card). They pay income daily. It is a game: not cryptocurrency and not real investing.")}</div>
            <div style={{ marginTop: 8 }}>🚶 {L("Доход зависит от шагов: меньше 3 000 — ×0.5, от 3 000 — ×1, цель дня — ×1.5.", "Income depends on steps: under 3,000 ×0.5, 3,000+ ×1, daily goal ×1.5.")}</div>
            <div style={{ marginTop: 8, fontWeight: 800, color: "#4b3a86" }}>🧩 {L("Бонус за полный набор", "Full set bonus")}{setBonus(nft) > 0 ? ` · ${L("сейчас", "now")} +${Math.round(setBonus(nft) * 100)}%` : ""}</div>
          <div style={{ marginTop: 5, display: "flex", flexWrap: "wrap", gap: 6 }}>
            {NFT_SETS.map((set) => {
              const cards = NFT_CARDS.filter((card) => card.rarity === set.rarity);
              const have = cards.filter((card) => nftOwned(card) >= NFT_SHARES).length;
              const done = have === cards.length;
              return (
                <span key={set.rarity} style={{ padding: "4px 8px", borderRadius: 999, background: done ? "#c9f25c" : "#f1edff", color: done ? "#14214d" : "#4b3a86", fontWeight: 700, fontSize: 10 }}>
                  {NFT_RARITY[set.rarity].name[lang === "ru" ? 0 : 1]} {have}/{cards.length} → +{Math.round(set.bonus * 100)}%
                </span>
              );
            })}
            <span style={{ padding: "4px 8px", borderRadius: 999, background: "#ffe9a8", color: "#6b4b00", fontWeight: 700, fontSize: 10 }}>
              {L("Все 12 карт", "All 12 cards")} → +{Math.round(NFT_ALL_BONUS * 100)}%
            </span>
          </div>
          </div>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 18 }}>
        {NFT_CARDS.map((card) => {
          const owned = nftOwned(card);
          const isDeal = card.id === dealCard.id;
          const sharePrice = nftSharePrice(card) * (isDeal ? 1 - NFT_DEAL_DISCOUNT : 1);
          const remaining = NFT_SHARES - owned;
          const perDay = card.price * NFT_RARITY[card.rarity].rate;
          const buttonStyle = { display: "block", width: "100%", padding: "10px 4px", border: 0, borderRadius: 10, fontSize: 11, fontWeight: 800, cursor: "pointer", boxSizing: "border-box", justifyContent: "center" };
          return (
            <div key={card.id} style={{ padding: 8, borderRadius: 22, background: "#fff", border: owned >= NFT_SHARES ? "2px solid #f0b42a" : "1px solid #e9edf2", boxSizing: "border-box", minWidth: 0 }}>
              <div style={{ display: "grid", placeItems: "center" }}><NftArt card={card} owned={owned} size={190} deal={isDeal} /></div>
              <div style={{ margin: "8px 2px 0", fontSize: 10, color: "#6b7a90", lineHeight: 1.4 }}>
                {isDeal && <div style={{ color: "#d6264b", fontWeight: 800 }}>🔥 {L("Цена карты", "Card price")}: <s style={{ opacity: 0.6 }}>{card.price.toLocaleString(locale)}</s> {Math.round(card.price * (1 - NFT_DEAL_DISCOUNT)).toLocaleString(locale)}</div>}
                {!isDeal && <div>{L("Цена карты", "Card price")}: <b style={{ color: "#1d2735" }}>{card.price.toLocaleString(locale)}</b></div>}
                <div>{L("Пай", "Share")}: {sharePrice.toLocaleString(locale, { maximumFractionDigits: 1 })} · {L("доход", "income")} ≈ {perDay.toFixed(1)}/{L("день", "day")}</div>
              </div>
              <div style={{ display: "grid", gap: 5, marginTop: 8 }}>
                {remaining > 0 ? (
                  <>
                    <button onClick={() => buyNft(card, remaining)} style={{ ...buttonStyle, background: "#c9f25c", color: "#14214d" }}>
                      {owned > 0 ? L("Докупить всё", "Buy the rest") : L("Купить целиком", "Buy outright")} · {Math.round(remaining * sharePrice).toLocaleString(locale)}
                    </button>
                    <div style={{ display: "flex", gap: 5 }}>
                      <button onClick={() => buyNft(card, 1)} style={{ ...buttonStyle, background: "#edf3ff", color: "#315da8" }}>+1% · {Math.round(sharePrice).toLocaleString(locale)}</button>
                      <button onClick={() => buyNft(card, 10)} style={{ ...buttonStyle, background: "#edf3ff", color: "#315da8" }}>+10% · {Math.round(sharePrice * 10).toLocaleString(locale)}</button>
                    </div>
                  </>
                ) : (
                  <div style={{ padding: "10px 4px", borderRadius: 10, background: "#fff4cf", color: "#8a6a2a", fontSize: 11, fontWeight: 800, textAlign: "center" }}>{L("💎 Ты владелец карты", "💎 You own this card")}</div>
                )}
                {owned > 0 && (
                  <button onClick={() => sellNft(card)} style={{ ...buttonStyle, background: "transparent", color: "#99a2af", fontWeight: 700, fontSize: 10 }}>
                    {L("Продать 1%", "Sell 1%")} · {Math.floor(nftSharePrice(card) * NFT_SELL_RATE).toLocaleString(locale)}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </>
  );

  const timesWord = (n) => (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? "раза" : "раз");
  const renderGoalCard = (card, count = 0) => {
    const tier = tierOf(count);
    const tierStyle = tier === 2
      ? { boxShadow: "0 0 0 3px #8fd3ff, 0 0 0 6px #b79cf0, 0 12px 30px rgba(150,120,230,.55)" }
      : tier === 1
        ? { boxShadow: "0 0 0 3px #f5c542, 0 12px 28px rgba(245,197,66,.55)" }
        : undefined;
    const toNext = tier === 0 ? GOLD_AT - count : tier === 1 ? DIAMOND_AT - count : 0;
    return (
      <article className={`goal-card ${card.tone}`} key={card.steps} style={{ ...tierStyle, gridColumn: "1 / -1", display: "flex", flexDirection: "column", padding: "12px 11px 11px", borderRadius: 22, minWidth: 0 }}>
        <div className="goal-card-top">
          <span className="goal-medal">WW</span>
          <span className="goal-card-steps">
            {card.steps >= 20000 ? "MAX" : `${card.steps.toLocaleString(locale)} ${L("шагов", "steps")}`}
          </span>
        </div>
        <div style={{ position: "relative", zIndex: 1, margin: "8px 0 10px" }}><GoalArt steps={card.steps} label={card.title} /></div>
        <h3 style={{ fontSize: 14, lineHeight: 1.2 }}>{card.title}</h3>
        <p style={{ margin: "3px 0 7px", fontSize: 9.5 }}>{card.subtitle}</p>
        <b style={{ fontSize: 9 }}>{tier === 2 ? L("💎 Алмазная карточка", "💎 Diamond card") : tier === 1 ? L("🥇 Золотая карточка", "🥇 Golden card") : L("Цель выполнена", "Goal completed")}</b>
        {count > 0 && (
          <div style={{ marginTop: 8, padding: "5px 9px", borderRadius: 9, background: "rgba(255,255,255,.55)", color: "#1d2735", fontSize: 10, fontWeight: 800, textAlign: "center" }}>
            {L(`Получена ${count} ${timesWord(count)}`, `Earned ${count}×`)}
            {toNext > 0 && (
              <span style={{ fontWeight: 700, opacity: 0.75 }}>
                {" · "}{tier === 0 ? L(`до золотой: ${toNext}`, `to golden: ${toNext}`) : L(`до алмазной: ${toNext}`, `to diamond: ${toNext}`)}
              </span>
            )}
          </div>
        )}
      </article>
    );
  };

  const popupId = newCards.length ? Math.max(...newCards) : null;
  const popupCard = popupId ? goalCards.find((card) => card.steps === popupId) : null;
  const extraCards = new Set(newCards).size - 1;
  const dismissCard = (openCollection) => {
    setNewCards([]);
    if (openCollection) {
      setCollectionTab("cards");
      setActive("books");
    }
  };

  const collectionGrid = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 };
  const previewBox = { width: 62, height: 62, display: "grid", placeItems: "center", borderRadius: 18, background: "linear-gradient(145deg,#dff3e8,#b8e7d3)" };

  const books = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("КОЛЛЕКЦИЯ", "COLLECTION")}</p>
        <h2>{L("Коллекция", "Collection")}</h2>
        <p>{L("Карточки, рамки, титулы и города", "Cards, frames, titles and cities")}</p>
      </div>

      <div style={{ display: "flex", gap: 2, padding: 4, margin: "4px 0 16px", borderRadius: 16, background: "#eaeef5", overflowX: "auto" }}>
        {collectionTabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => setCollectionTab(id)}
            style={{ flex: "1 0 auto", padding: "10px 6px", border: 0, borderRadius: 12, background: collectionTab === id ? "#fff" : "transparent", boxShadow: collectionTab === id ? "0 2px 6px rgba(26,54,108,.12)" : "none", color: collectionTab === id ? "#315da8" : "#6b7a90", fontSize: 11, fontWeight: 800, cursor: "pointer" }}
          >
            {label}
          </button>
        ))}
      </div>

      {collectionTab === "cards" && (
      <div className="collection-grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        {goalCards.filter((card) => claimedGoals.includes(card.steps)).map((card) => renderGoalCard(card, goalCounts[card.steps] || 1))}
        {claimedGoals.length === 0 && (
          <div className="empty-coupon" style={{ gridColumn: "1 / -1" }}>
            {L("Выполни первую цель — здесь появится твоя карточка", "Complete your first goal and your card will appear here")}
          </div>
        )}
      </div>
      )}

      {collectionTab === "frames" && (
        <div style={collectionGrid}>
          {FRAMES.map((item) =>
            collectionItem("frames", item, (
              <span style={{ position: "relative", display: "block", width: 52, height: 52 }}>
                <span
                  style={{ width: 52, height: 52, display: "grid", placeItems: "center", borderRadius: 17, background: "#dbe8ff", backgroundImage: avatar ? `url(${avatar})` : "none", backgroundSize: "cover", backgroundPosition: "center", color: "#213c73", fontSize: 22, fontWeight: 800, ...item.style }}
                >
                  {!avatar && profileName.trim().slice(0, 1).toUpperCase()}
                </span>
                <FrameArt art={item.art} />
              </span>
            ))
          )}
        </div>
      )}

      {collectionTab === "titles" && (
        <>
          <div style={{ margin: "0 0 12px", padding: "14px 16px", borderRadius: 20, background: "linear-gradient(135deg,#1f2f6e,#5b2f8f)", color: "#fff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, fontWeight: 800 }}>
              <span>{L("Открыто титулов", "Titles unlocked")}</span>
              <span>{TITLES.filter((item) => isAvailable("titles", item)).length} / {TITLES.length}</span>
            </div>
            <div style={{ height: 8, marginTop: 8, borderRadius: 8, background: "rgba(255,255,255,.18)", overflow: "hidden" }}>
              <div style={{ width: `${(TITLES.filter((item) => isAvailable("titles", item)).length / TITLES.length) * 100}%`, height: "100%", background: "#c9f25c" }} />
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              {Object.entries(RARITY).map(([key, rarity]) => (
                <span key={key} style={{ padding: "3px 8px", borderRadius: 999, background: rarity.color, fontSize: 9, fontWeight: 800 }}>
                  {rarity.name[lang === "ru" ? 0 : 1]} {TITLES.filter((item) => item.rarity === key && isAvailable("titles", item)).length}/{TITLES.filter((item) => item.rarity === key).length}
                </span>
              ))}
            </div>
          </div>
          {TITLE_GROUPS.map((group) => (
            <div key={group.id}>
              <div style={{ margin: "4px 2px 8px", fontSize: 13, fontWeight: 800, color: "#1d2735" }}>{group.emoji} {group.name[lang === "ru" ? 0 : 1]}</div>
              <div style={collectionGrid}>
                {TITLES.filter((item) => item.group === group.id).map((item) => {
                  const rarity = RARITY[item.rarity];
                  const available = isAvailable("titles", item);
                  const equippedNow = activeTitle?.id === item.id;
                  const have = item.need ? Math.min(needValue(item.need), item.need.value) : 0;
                  return (
                    <div key={item.id} style={{ display: "flex", flexDirection: "column", alignItems: "center", padding: "12px 9px 11px", borderRadius: 20, background: available ? rarity.soft : "#fff", border: equippedNow ? "2px solid #315da8" : `2px solid ${available ? rarity.color : "#e9edf2"}`, textAlign: "center", boxSizing: "border-box" }}>
                      <div style={{ height: 86, display: "grid", placeItems: "center" }}><TitleBadge id={item.id} size={62} locked={!available} /></div>
                      <div style={{ marginTop: 6, fontSize: 9, fontWeight: 800, textTransform: "uppercase", letterSpacing: ".06em", color: rarity.text }}>{rarity.name[lang === "ru" ? 0 : 1]}</div>
                      <div style={{ marginTop: 2, fontSize: 13, fontWeight: 800, color: "#1d2735" }}>{item.name[lang === "ru" ? 0 : 1]}</div>
                      <div style={{ marginTop: 2, marginBottom: 8, fontSize: 10, lineHeight: 1.35, color: "#6b7a90" }}>{item.motto[lang === "ru" ? 0 : 1]}</div>
                      <div style={{ width: "100%", marginTop: "auto" }}>
                        {equippedNow ? (
                          <button disabled style={{ width: "100%", padding: "9px 6px", border: 0, borderRadius: 11, fontSize: 10, fontWeight: 800, background: "#e6f7ea", color: "#3c9a5a" }}>{L("Надето", "Equipped")}</button>
                        ) : available ? (
                          <button onClick={() => equipItem("titles", item.id)} style={{ width: "100%", padding: "9px 6px", border: 0, borderRadius: 11, fontSize: 10, fontWeight: 800, background: "#315da8", color: "#fff", cursor: "pointer" }}>{L("Надеть", "Equip")}</button>
                        ) : (
                          <>
                            <div style={{ height: 6, borderRadius: 6, background: "#edf0f5", overflow: "hidden" }}>
                              <div style={{ width: `${(have / item.need.value) * 100}%`, height: "100%", background: rarity.color }} />
                            </div>
                            <div style={{ marginTop: 5, fontSize: 9, lineHeight: 1.3, color: "#8d98a7" }}>{needHint(item.need)}</div>
                            <div style={{ fontSize: 9, fontWeight: 800, color: "#56657d" }}>{have.toLocaleString(locale)} / {item.need.value.toLocaleString(locale)}</div>
                          </>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </>
      )}

      {collectionTab === "cities" && (
        <>
          <div style={{ margin: "0 2px 10px", fontSize: 12, lineHeight: 1.4, color: "#6b7a90" }}>
            {L(`Собрано ${reachedIdx + 1} из ${JOURNEY.length}. Дойди до города, и его карта твоя. Нажми на карту, чтобы рассмотреть.`, `${reachedIdx + 1} of ${JOURNEY.length} collected. Reach a city and its card is yours. Tap a card to look closer.`)}
          </div>
          <div style={collectionGrid}>
            {JOURNEY.map((stop, index) => {
              const got = index <= reachedIdx;
              return (
                <div key={stop.id} role={got ? "button" : undefined} onClick={() => got && setCityView(stop.id)} style={{ cursor: got ? "pointer" : "default" }}>
                  <CityCard index={index} lang={lang} locked={!got} stepsLeft={Math.max(0, stop.steps - lifetimeSteps)} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </>
  );

  // Резервная копия прогресса: текст, который можно сохранить и вставить после переустановки
  const makeBackup = () => {
    const data = {};
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("wiw_") && key !== "wiw_avatar") data[key] = localStorage.getItem(key);
    });
    return JSON.stringify({ app: "world-in-walk", version: 1, savedAt: new Date().toISOString(), data });
  };
  const openBackup = () => {
    setBackupText(makeBackup());
    setBackupInput("");
    setRestoreArmed(false);
    setBackupOpen(!backupOpen);
  };
  const copyBackup = async () => {
    try {
      await navigator.clipboard.writeText(backupText);
      showNotice(L("Скопировано — сохрани текст в заметках", "Copied — save the text in your notes"));
    } catch (error) {
      showNotice(L("Не удалось скопировать — выдели текст вручную", "Copy failed — select the text manually"));
    }
  };
  const restoreBackup = () => {
    let parsed;
    try {
      parsed = JSON.parse(backupInput.trim());
    } catch (error) {
      parsed = null;
    }
    if (!parsed || parsed.app !== "world-in-walk" || !parsed.data) {
      showNotice(L("Это не похоже на резервную копию", "That does not look like a backup"));
      return;
    }
    if (!restoreArmed) {
      setRestoreArmed(true);
      window.setTimeout(() => setRestoreArmed(false), 4000);
      return;
    }
    Object.entries(parsed.data).forEach(([key, value]) => {
      if (key.startsWith("wiw_") && typeof value === "string") localStorage.setItem(key, value);
    });
    window.location.reload();
  };

  const pickAvatar = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(String(reader.result));
    reader.readAsDataURL(file);
    event.target.value = "";
  };

  const sectionTitle = { margin: "22px 4px 8px", color: "#99a2af", fontSize: 10, fontWeight: 800, letterSpacing: ".09em", textTransform: "uppercase" };
  const editButton = { display: "inline-flex", alignItems: "center", justifyContent: "center", height: 38, padding: "0 14px", border: 0, borderRadius: 12, background: "#edf3ff", color: "#315da8", fontSize: 11, fontWeight: 800, cursor: "pointer", width: "auto", boxSizing: "border-box" };

  const [profOpen, setProfOpen] = useState("");
  const profAcc = (id, emoji, title, summary) => {
    const open = profOpen === id;
    return (
      <button
        key={id}
        onClick={() => setProfOpen(open ? "" : id)}
        aria-expanded={open}
        style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", boxSizing: "border-box", margin: "10px 0 0", padding: "13px 14px", border: open ? "1.5px solid #315da8" : "1px solid #e2e8f1", borderRadius: 18, background: "#fff", boxShadow: open ? "0 8px 18px rgba(49,93,168,.12)" : "0 2px 8px rgba(26,54,108,.05)", textAlign: "left", cursor: "pointer", color: "#1d2735" }}
      >
        <span className="settings-icon blue" style={{ fontSize: 18, flex: "none" }}>{emoji}</span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <b style={{ display: "block", fontSize: 14 }}>{title}</b>
          <small style={{ display: "block", marginTop: 2, fontSize: 11, color: "#7a8698", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{summary}</small>
        </span>
        <span style={{ flex: "none", fontSize: 18, color: "#8f99a7", transform: open ? "rotate(90deg)" : "none", transition: "transform .2s" }}>›</span>
      </button>
    );
  };

  const profile = (
    <>
      <div className="profile-header" style={{ gap: 14 }}>
        <label style={{ position: "relative", flex: "none", cursor: "pointer" }} aria-label={L("Сменить фото", "Change photo")}>
          <div className="avatar" style={{ width: 72, height: 72, borderRadius: 24, fontSize: 28, boxShadow: "0 8px 18px rgba(49,93,168,.18)", ...(avatar ? { backgroundImage: `url(${avatar})` } : {}), ...frameStyle }}>
            {!avatar && profileName.trim().slice(0, 1).toUpperCase()}
          </div>
          <span style={{ position: "absolute", right: -5, bottom: -5, width: 26, height: 26, display: "grid", placeItems: "center", borderRadius: "50%", background: "#315da8", color: "#fff", border: "2px solid #f5f7fb" }}>
            <Icon name="camera" size={13} />
          </span>
          <FrameArt art={activeFrame.art} />
          <input type="file" accept="image/*" onChange={pickAvatar} style={{ display: "none" }} />
        </label>
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow">{L("ТВОЙ ПРОФИЛЬ", "YOUR PROFILE")}</p>
          <h2 style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profileName}</h2>
          <p style={{ display: "flex", alignItems: "center", gap: 6 }}>
            {activeTitle && <TitleBadge id={activeTitle.id} size={18} />}
            <span>{L(`Уровень ${level} · ${titleName}`, `Level ${level} · ${titleName}`)}</span>
          </p>
        </div>
        <button
          className="round-button"
          onClick={() => setProfileMenu(!profileMenu)}
          aria-label={L("Изменить профиль", "Edit profile")}
        >
          <Icon name="pencil" size={18} />
        </button>
      </div>

      {profileMenu && (
        <div style={{ margin: "-8px 0 14px", padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e2e8f1", boxShadow: "0 14px 28px rgba(26,54,108,.10)" }}>
          <label style={{ display: "block", color: "#8f99a7", fontSize: 10, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase" }}>
            {L("Имя", "Name")}
            <input
              value={profileName}
              onChange={(event) => setProfileName(event.target.value)}
              maxLength={28}
              style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: 7, padding: "12px 13px", border: "1px solid #e4e8ee", borderRadius: 12, outline: "none", color: "#202a37", background: "#fafbfd", fontSize: 14, fontWeight: 700, textTransform: "none", letterSpacing: 0 }}
            />
          </label>
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <label style={editButton}>
              {L("Сменить фото", "Change photo")}
              <input type="file" accept="image/*" onChange={pickAvatar} style={{ display: "none" }} />
            </label>
            {avatar && (
              <button style={editButton} onClick={() => setAvatar("")}>{L("Убрать фото", "Remove photo")}</button>
            )}
            <button
              style={{ ...editButton, marginLeft: "auto", background: "#315da8", color: "#fff" }}
              onClick={() => {
                if (!profileName.trim()) setProfileName(L("Ходок", "Walker"));
                setProfileMenu(false);
              }}
            >
              {L("Готово", "Done")}
            </button>
          </div>
        </div>
      )}

      <div className="level-card">
        <div className="level-row">
          <b>{L(`Уровень ${level} · ${levelName}`, `Level ${level} · ${levelName}`)}</b>
          <span>{xp % 500} / 500 XP</span>
        </div>
        <div className="level-line">
          <span style={{ width: `${levelProgress}%` }} />
        </div>
        <p>{L(`Ещё ${500 - (xp % 500)} XP до следующего уровня`, `${500 - (xp % 500)} XP to the next level`)}</p>
      </div>

            {profAcc("goals", "🎯", L("Цели и напоминания", "Goals & reminders"), `${goalLabel} · ${reminderOn ? reminderTime : L("без напоминаний", "no reminders")}`)}
      {profOpen === "goals" && (
        <div style={{ margin: "8px 0 4px" }}>
      <div className="settings-list" style={{ marginTop: 0 }}>
        <button onClick={cycleGoal}>
          <span className="settings-icon blue"><Icon name="target" /></span>
          <span>
            <b>{L("Цель шагов", "Daily step goal")}</b>
            <small>{goalLabel} {L("в день", "per day")}</small>
          </span>
          <strong>›</strong>
        </button>
        <div className="reminder-setting">
          <span className="settings-icon purple"><Icon name="bell" /></span>
          <span>
            <b>{L("Присылать напоминания", "Send reminders")}</b>
            <small>{reminderOn ? L("Покажем, сколько шагов осталось до цели", "We will show how many steps are left") : L("Выключены", "Turned off")}</small>
          </span>
          <button
            role="switch"
            aria-checked={reminderOn}
            onClick={() => setReminderOn(!reminderOn)}
            style={{ position: "relative", display: "block", flex: "none", width: 46, height: 28, padding: 0, border: 0, borderBottom: 0, borderRadius: 14, background: reminderOn ? "#4fc36d" : "#cfd6e2", transition: "background .2s", cursor: "pointer" }}
          >
            <i style={{ position: "absolute", top: 3, left: reminderOn ? 21 : 3, display: "block", width: 22, height: 22, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .2s" }} />
          </button>
        </div>
        <label className="reminder-setting">
          <span className="settings-icon blue" style={{ fontSize: 18 }}>🎄</span>
          <span>
            <b>{L("Праздничный стиль", "Holiday style")}</b>
            <small>{season ? SEASONS[season].name[lang === "ru" ? 0 : 1] : L("Выключен", "Off")}</small>
          </span>
          <select
            value={seasonChoice}
            onChange={(event) => {
              setSeasonChoice(event.target.value);
              localStorage.setItem("wiw_season", event.target.value);
            }}
            style={{ maxWidth: 110, padding: "8px 6px", borderRadius: 10, border: "1px solid #dbe3f0", background: "#fff", color: "#1d2735", fontSize: 12, fontWeight: 700 }}
          >
            <option value="auto">{L("По дате", "By date")}</option>
            {Object.entries(SEASONS).map(([id, item]) => <option key={id} value={id}>{item.name[lang === "ru" ? 0 : 1]}</option>)}
            <option value="off">{L("Выключить", "Off")}</option>
          </select>
        </label>
        <label className="reminder-setting" style={{ borderBottom: 0, opacity: reminderOn ? 1 : 0.5 }}>
          <span className="settings-icon purple"><Icon name="bell" /></span>
          <span>
            <b>{L("Время напоминания", "Reminder time")}</b>
            <small>{L("Выбери удобное время", "Choose a convenient time")}</small>
          </span>
          <input type="time" value={reminderTime} disabled={!reminderOn} onChange={(event) => setReminderTime(event.target.value)} />
        </label>
        {[
          { id: "water", emoji: "💧", title: L("Попить воды", "Drink water"), every: "waterEvery", options: [60, 120, 180], label: (value) => L(`каждые ${value / 60} ч`, `every ${value / 60} h`), hint: L("Замолкает, когда норма выпита", "Stops when you reach the goal") },
          { id: "move", emoji: "🚶", title: L("Встать и пройтись", "Get up and walk"), every: "moveAfter", options: [45, 60, 90], label: (value) => L(`${value} мин`, `${value} min`), hint: L("Если долго нет шагов", "When there are no steps for a while") },
        ].map((item) => {
          const on = healthRemind[item.id];
          return (
            <div key={item.id} style={{ padding: "13px 0", borderTop: "1px solid #edf0f5" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 22, width: 36, textAlign: "center", flex: "none" }}>{item.emoji}</span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <b style={{ display: "block", fontSize: 13, color: "#1d2735" }}>{item.title}</b>
                  <small style={{ display: "block", marginTop: 2, fontSize: 11, color: "#7a8698" }}>{item.hint}</small>
                </span>
                <button
                  role="switch"
                  aria-checked={on}
                  aria-label={item.title}
                  onClick={() => setHealthRemind((current) => ({ ...current, [item.id]: !current[item.id] }))}
                  style={{ position: "relative", display: "block", flex: "none", width: 46, height: 28, padding: 0, border: 0, borderBottom: 0, borderRadius: 14, background: on ? "#4fc36d" : "#cfd6e2", cursor: "pointer" }}
                >
                  <i style={{ position: "absolute", top: 3, left: on ? 21 : 3, display: "block", width: 22, height: 22, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .2s" }} />
                </button>
              </div>
              {on && (
                <div style={{ display: "flex", gap: 5, marginTop: 10, padding: 3, borderRadius: 12, background: "#eef1f6" }}>
                  {item.options.map((value) => (
                    <button key={value} onClick={() => setHealthRemind((current) => ({ ...current, [item.every]: value }))} style={{ display: "block", flex: 1, width: "auto", padding: "8px 2px", border: 0, borderBottom: 0, borderRadius: 10, textAlign: "center", background: healthRemind[item.every] === value ? "#315da8" : "transparent", color: healthRemind[item.every] === value ? "#fff" : "#52607a", fontSize: 11, fontWeight: 800, cursor: "pointer" }}>{item.label(value)}</button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
        {(healthRemind.water || healthRemind.move) && (
          <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, padding: "13px 0", borderTop: "1px solid #edf0f5", fontSize: 12, color: "#44546b" }}>
            <span style={{ width: "100%" }}>🌙 {L("Когда напоминать (в другое время тишина)", "When to remind (quiet at other times)")}</span>
            <input type="time" aria-label={L("С", "From")} value={healthRemind.from} onChange={(event) => event.target.value && setHealthRemind((current) => ({ ...current, from: event.target.value }))} style={{ border: "1px solid #dfe5ee", borderRadius: 10, padding: "7px 6px", background: "#fafbfd", color: "#315da8", fontSize: 12, fontWeight: 800 }} />
            <span>{L("до", "to")}</span>
            <input type="time" aria-label={L("До", "To")} value={healthRemind.to} onChange={(event) => event.target.value && setHealthRemind((current) => ({ ...current, to: event.target.value }))} style={{ border: "1px solid #dfe5ee", borderRadius: 10, padding: "7px 6px", background: "#fafbfd", color: "#315da8", fontSize: 12, fontWeight: 800 }} />
          </div>
        )}
      </div>

              </div>
      )}
      {profAcc("look", "🎨", L("Оформление и язык", "Appearance & language"), `${themePref === "dark" ? L("Тёмная", "Dark") : themePref === "auto" ? L("Как в системе", "System") : L("Светлая", "Light")} · ${lang === "ru" ? "РУС" : "ENG"}`)}
      {profOpen === "look" && (
        <div style={{ margin: "8px 0 4px" }}>
      <div className="settings-list" style={{ marginTop: 0 }}>
        {[
          ["🌓", L("Тема", "Theme"), themePref, setThemePref, [["light", L("Светлая", "Light")], ["dark", L("Тёмная", "Dark")], ["auto", L("Как в системе", "System")]]],
          ["🔠", L("Размер интерфейса", "Interface size"), textScale, setTextScale, [["normal", L("Обычный", "Normal")], ["large", L("Крупный", "Large")], ["xlarge", L("Очень крупный", "Extra large")]]],
        ].map(([emoji, title, value, change, options], index) => (
          <div key={title} style={{ padding: "14px 16px", borderBottom: index === 0 ? "1px solid #edf0f5" : 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span className="settings-icon blue" style={{ fontSize: 16 }}>{emoji}</span>
              <b style={{ fontSize: 13, color: "#1d2735" }}>{title}</b>
            </div>
            <div style={{ display: "flex", gap: 4, padding: 3, borderRadius: 12, background: "#eef2f8" }}>
              {options.map(([id, label]) => (
                <button
                  key={id}
                  onClick={() => change(id)}
                  style={{ display: "block", flex: 1, width: "auto", padding: "9px 4px", border: 0, borderBottom: 0, borderRadius: 9, background: value === id ? "#315da8" : "transparent", color: value === id ? "#ffffff" : "#6b7a90", fontSize: 11, fontWeight: 800, textAlign: "center", cursor: "pointer" }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      
      <div className="settings-list" style={{ marginTop: 10 }}>
        <div className="reminder-setting" style={{ borderBottom: 0 }}>
          <span className="settings-icon blue"><Icon name="globe" /></span>
          <span>
            <b>{L("Язык", "Language")}</b>
            <small>{L("Язык приложения", "App language")}</small>
          </span>
          <div style={{ display: "flex", gap: 2, padding: 3, borderRadius: 12, background: "#eef2f8" }}>
            {[["ru", "РУС"], ["en", "ENG"]].map(([code, label]) => (
              <button
                key={code}
                onClick={() => setLang(code)}
                style={{ display: "block", width: "auto", padding: "7px 12px", border: 0, borderBottom: 0, borderRadius: 9, background: lang === code ? "#315da8" : "transparent", color: lang === code ? "#fff" : "#6b7a90", fontSize: 10, fontWeight: 800, textAlign: "center", cursor: "pointer" }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

        </div>
      )}
      {profAcc("sound", "🔊", L("Звук и вибрация", "Sound & vibration"), `${soundOn ? L("звук вкл", "sound on") : L("звук выкл", "sound off")} · ${vibrationOn ? L("вибрация вкл", "vibration on") : L("вибрация выкл", "vibration off")}`)}
      {profOpen === "sound" && (
        <div style={{ margin: "8px 0 4px" }}>
      <div className="settings-list" style={{ marginTop: 0 }}>
        {[
          ["🔊", L("Звуки", "Sounds"), L("Щелчки колеса, монеты, награды", "Wheel clicks, coins, rewards"), soundOn, () => { const next = !soundOn; setSoundOn(next); if (next) { setFeedback(true, vibrationOn); playSound("coin"); } }],
          ["📳", L("Вибрация", "Vibration"), L("Лёгкий отклик при наградах", "Light feedback on rewards"), vibrationOn, () => { const next = !vibrationOn; setVibrationOn(next); if (next) { setFeedback(soundOn, true); buzz(40); } }],
        ].map(([emoji, title, hint, on, toggle], index) => (
          <div key={title} className="reminder-setting" style={index === 1 ? { borderBottom: 0 } : undefined}>
            <span className="settings-icon blue" style={{ fontSize: 16 }}>{emoji}</span>
            <span>
              <b>{title}</b>
              <small>{hint}</small>
            </span>
            <button role="switch" aria-checked={on} onClick={toggle} style={{ position: "relative", display: "block", flex: "none", width: 46, height: 28, padding: 0, border: 0, borderBottom: 0, borderRadius: 14, background: on ? "#4fc36d" : "#cfd6e2", transition: "background .2s", cursor: "pointer" }}>
              <i style={{ position: "absolute", top: 3, left: on ? 21 : 3, display: "block", width: 22, height: 22, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .2s" }} />
            </button>
          </div>
        ))}
      </div>

              </div>
      )}
      {profAcc("steps", "👟", L("Шагомер и источник шагов", "Pedometer & step source"), `${batteryOk === false ? L("нужно разрешение", "needs permission") : L("работает в фоне", "runs in background")} · Health Connect ${hcEnabled ? L("вкл", "on") : L("выкл", "off")}`)}
      {profOpen === "steps" && (
        <div style={{ margin: "8px 0 4px" }}>
      <div className="settings-list" style={{ marginTop: 0 }}>
        <div className="reminder-setting" style={{ borderBottom: 0 }}>
          <span className="settings-icon" style={{ background: batteryOk === false ? "#fff3df" : "#e6f7ea", color: batteryOk === false ? "#d98a1c" : "#3c9a5a" }}><Icon name="battery" /></span>
          <span>
            <b>{L("Шагомер при закрытом приложении", "Pedometer when the app is closed")}</b>
            <small>
              {batteryOk === false
                ? L("Телефон может усыплять шагомер — разреши работу без ограничений", "The phone may put the pedometer to sleep — allow unrestricted battery use")
                : L("Без ограничений батареи: шаги считаются в фоне", "Unrestricted battery use: steps are counted in the background")}
            </small>
          </span>
          {batteryOk === false && (
            <button onClick={allowBackground} style={{ display: "block", flex: "none", width: "auto", padding: "9px 12px", border: 0, borderBottom: 0, borderRadius: 11, background: "#c9f25c", color: "#14214d", fontSize: 10, fontWeight: 800, cursor: "pointer" }}>
              {L("Разрешить", "Allow")}
            </button>
          )}
        </div>
      </div>

      
      <div className="settings-list" style={{ marginTop: 10 }}>
        <div className="reminder-setting" style={{ borderBottom: 0 }}>
          <span className="settings-icon" style={{ background: "#ffeceb", color: "#e0483e" }}><Icon name="heart" /></span>
          <span>
            <b>Health Connect</b>
            <small>
              {hcEnabled
                ? L("Включено: шаги из Google Fit и часов тоже считаются", "On: steps from Google Fit and watches count too")
                : L("Подтягивать шаги из Google Fit, часов и других приложений", "Pull steps from Google Fit, watches and other apps")}
            </small>
          </span>
          <button
            role="switch"
            aria-checked={hcEnabled}
            onClick={toggleHealth}
            style={{ position: "relative", display: "block", flex: "none", width: 46, height: 28, padding: 0, border: 0, borderBottom: 0, borderRadius: 14, background: hcEnabled ? "#4fc36d" : "#cfd6e2", transition: "background .2s", cursor: "pointer" }}
          >
            <i style={{ position: "absolute", top: 3, left: hcEnabled ? 21 : 3, display: "block", width: 22, height: 22, borderRadius: "50%", background: "#fff", boxShadow: "0 1px 3px rgba(0,0,0,.25)", transition: "left .2s" }} />
          </button>
        </div>
      </div>
      {(hcNote || (hcEnabled && hcToday !== null)) && (
        <p style={{ margin: "8px 4px 0", fontSize: 10, lineHeight: 1.5, color: hcNote ? "#d4453b" : "#6b7a90" }}>
          {hcNote || L(`Сегодня в Health Connect: ${hcToday.toLocaleString(locale)} шагов. Если 0 — ни одно приложение (Google Fit, часы) не записывает шаги.`, `Today in Health Connect: ${hcToday.toLocaleString(locale)} steps. If 0, no app (Google Fit, watch) is recording steps.`)}
        </p>
      )}

              </div>
      )}
      {profAcc("data", "💾", L("Данные и копия", "Data & backup"), L("Сброс дня, резервная копия", "Reset day, backup"))}
      {profOpen === "data" && (
        <div style={{ margin: "8px 0 4px" }}>
      <div className="settings-list" style={{ marginTop: 0 }}>
        <button
          onClick={() => {
            if (!resetArmed) {
              setResetArmed(true);
              window.setTimeout(() => setResetArmed(false), 3500);
              return;
            }
            setResetArmed(false);
            setSteps(0);
            setBonusSteps({ day: localDay(), value: 0 });
            showNotice(L("Данные за сегодня сброшены", "Today's data was reset"));
          }}
        >
          <span className="settings-icon" style={{ background: "#ffeceb", color: "#e0483e" }}><Icon name="refresh" /></span>
          <span>
            <b style={{ color: resetArmed ? "#d4453b" : undefined }}>{resetArmed ? L("Нажми ещё раз для сброса", "Tap again to reset") : L("Сбросить сегодня", "Reset today")}</b>
            <small>{L("Начать день заново", "Start the day over")}</small>
          </span>
          <strong>›</strong>
        </button>
        <button onClick={openBackup} style={{ borderBottom: 0 }}>
          <span className="settings-icon blue"><Icon name="save" /></span>
          <span>
            <b>{L("Резервная копия", "Backup")}</b>
            <small>{L("Сохранить или вернуть прогресс", "Save or restore your progress")}</small>
          </span>
          <strong>{backupOpen ? "⌃" : "›"}</strong>
        </button>
      </div>

      {backupOpen && (
        <div style={{ marginTop: 12, padding: 16, borderRadius: 20, background: "#fff", border: "1px solid #e2e8f1" }}>
          <p style={{ margin: "0 0 10px", fontSize: 11, lineHeight: 1.5, color: "#6b7a90" }}>
            {L("Нажми «Скопировать» и сохрани текст в заметках. Если придётся переустановить приложение — вставь его в поле ниже и нажми «Восстановить».", "Tap Copy and keep the text in your notes. If you ever reinstall the app, paste it below and tap Restore.")}
          </p>
          <textarea
            readOnly
            value={backupText}
            onFocus={(event) => event.target.select()}
            style={{ width: "100%", height: 74, boxSizing: "border-box", padding: 10, border: "1px solid #e4e8ee", borderRadius: 12, background: "#fafbfd", color: "#6b7a90", fontSize: 10, resize: "none" }}
          />
          <button onClick={copyBackup} style={{ display: "block", width: "100%", margin: "8px 0 14px", padding: "11px 8px", border: 0, borderRadius: 12, background: "#edf3ff", color: "#315da8", fontSize: 11, fontWeight: 800, justifyContent: "center" }}>
            {L("Скопировать", "Copy")}
          </button>
          <textarea
            value={backupInput}
            onChange={(event) => setBackupInput(event.target.value)}
            placeholder={L("Вставь сюда сохранённый текст", "Paste your saved text here")}
            style={{ width: "100%", height: 74, boxSizing: "border-box", padding: 10, border: "1px solid #e4e8ee", borderRadius: 12, background: "#fff", color: "#202a37", fontSize: 10, resize: "none" }}
          />
          <button
            onClick={restoreBackup}
            disabled={!backupInput.trim()}
            style={{ display: "block", width: "100%", marginTop: 8, padding: "11px 8px", border: 0, borderRadius: 12, background: backupInput.trim() ? "#c9f25c" : "#eef1f6", color: backupInput.trim() ? "#14214d" : "#a6aebb", fontSize: 11, fontWeight: 800, justifyContent: "center" }}
          >
            {restoreArmed ? L("Нажми ещё раз — текущие данные заменятся", "Tap again — current data will be replaced") : L("Восстановить", "Restore")}
          </button>
        </div>
      )}
        </div>
      )}
      {profAcc("help", "💡", L("Помощь", "Help"), L("Как это работает", "How it works"))}
      {profOpen === "help" && (
        <div style={{ margin: "8px 0 4px" }}>
      <div className="settings-list" style={{ marginTop: 0 }}>
        <button onClick={() => { setOnboardStep(0); setOnboardNote(""); setOnboardingOpen(true); }} style={{ borderBottom: 0 }}>
          <span className="settings-icon blue" style={{ fontSize: 16 }}>💡</span>
          <span>
            <b>{L("Как это работает", "How it works")}</b>
            <small>{L("Короткое знакомство с приложением", "A quick tour of the app")}</small>
          </span>
          <strong>›</strong>
        </button>
      </div>

              </div>
      )}
    </>
  );

  const showDaily = active === "home" && dailyPending && !onboardingOpen;

  const unlockId = newUnlocks[0];
  const [unlockKind, unlockKey, unlockExtra, unlockThird, unlockFourth] = unlockId ? unlockId.split(":") : [];
  const unlockItem = unlockKind === "week" ? { id: unlockKey } : unlockKind === "events" ? EVENTS.find((entry) => entry.id === unlockKey.split("-")[0]) : unlockKind === "pets" ? { stage: Number(unlockKey) } : unlockKind === "chest" ? { id: "chest" } : unlockKind === "levels" ? { level: Number(unlockKey) } : unlockKind === "golden" ? goalCards.find((card) => card.steps === Number(unlockKey)) : unlockKind === "cities" ? JOURNEY[Number(unlockKey)] : unlockKind === "freeze" ? { id: unlockKey } : unlockKind === "titles" ? TITLES.find((item) => item.id === unlockKey) : unlockKind === "frames" ? FRAMES.find((item) => item.id === unlockKey) : unlockKind === "skins" ? SKINS.find((item) => item.id === unlockKey) : unlockKind === "nft" ? NFT_CARDS.find((item) => item.id === unlockKey) : null;
  // сначала важные награды (уровень, город, сундук…), потом карточки; показываются на любом экране
  const showUnlock = !showDaily && !onboardingOpen && Boolean(unlockItem);
  const showCard = !showDaily && !showUnlock && Boolean(popupCard) && !onboardingOpen;

  // звук и вибрация, когда появляется окно награды
  const popupKey = showDaily ? "daily" : showCard ? `card${popupId}` : showUnlock ? `u:${unlockId}` : "";
  useEffect(() => {
    if (!popupKey) return;
    playSound(popupKey.startsWith("u:") && /^u:(levels|golden|chest|pets|events|cities)/.test(popupKey) ? "winEpic" : "reward");
    buzz([40, 30, 70]);
  }, [popupKey]);
  const pendingPopups = (dailyPending ? 1 : 0) + (newCards.length ? 1 : 0) + newUnlocks.length;

  return (
    <SkinContext.Provider value={activeSkin.filter}>
    <div className="app-shell">
      {(showCard || showUnlock || showDaily) && pendingPopups >= 2 && (
        <div style={{ position: "fixed", left: "50%", top: "calc(env(safe-area-inset-top, 0px) + 14px)", transform: "translateX(-50%)", zIndex: 95, padding: "6px 12px", borderRadius: 999, background: "rgba(255,255,255,.92)", color: "#315da8", fontSize: 11, fontWeight: 800, boxShadow: "0 4px 14px rgba(0,0,0,.2)" }}>
          {L(`Наград в очереди: ${pendingPopups}`, `Rewards waiting: ${pendingPopups}`)}
        </div>
      )}
      {(showCard || showUnlock) && pendingPopups >= 4 && (
        <button
          onClick={() => { setNewCards([]); setNewUnlocks([]); }}
          style={{ position: "fixed", left: "50%", bottom: "calc(env(safe-area-inset-bottom, 0px) + 22px)", transform: "translateX(-50%)", zIndex: 95, padding: "10px 16px", border: 0, borderRadius: 999, background: "rgba(255,255,255,.92)", color: "#315da8", fontSize: 12, fontWeight: 800, boxShadow: "0 6px 18px rgba(0,0,0,.25)", cursor: "pointer" }}
        >
          {L(`Пропустить все (${(newCards.length ? 1 : 0) + newUnlocks.length})`, `Skip all (${(newCards.length ? 1 : 0) + newUnlocks.length})`)}
        </button>
      )}
      <style>{"@keyframes wiw-pop{0%{transform:scale(.6) translateY(30px);opacity:0}70%{transform:scale(1.04)}100%{transform:scale(1);opacity:1}} @keyframes wiw-wander{0%,100%{transform:perspective(520px) translateX(0) rotateY(0deg)}22%{transform:perspective(520px) translateX(24px) rotateY(0deg)}30%{transform:perspective(520px) translateX(24px) rotateY(180deg)}58%{transform:perspective(520px) translateX(-8px) rotateY(180deg)}66%{transform:perspective(520px) translateX(-8px) rotateY(360deg)}} @keyframes wiw-wander-big{0%,100%{transform:perspective(700px) translateX(0) rotateY(0deg)}20%{transform:perspective(700px) translateX(80px) rotateY(0deg)}28%{transform:perspective(700px) translateX(80px) rotateY(180deg)}56%{transform:perspective(700px) translateX(-80px) rotateY(180deg)}64%{transform:perspective(700px) translateX(-80px) rotateY(360deg)}} @keyframes wiw-sway{0%,100%{transform:perspective(700px) rotateY(-14deg)}50%{transform:perspective(700px) rotateY(14deg)}} @keyframes wiw-foil{0%,25%{transform:translateX(0)}70%,100%{transform:translateX(190px)}} @keyframes wiw-bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}} @keyframes wiw-breathe{0%,100%{transform:scale(1,1)}50%{transform:scale(1.035,.965)}} @keyframes wiw-breathe-slow{0%,100%{transform:scale(1,1)}50%{transform:scale(1.02,.985)}} @keyframes wiw-droop{0%,100%{transform:rotate(-2deg) scale(1,.985)}50%{transform:rotate(-4deg) scale(1,.97)}} @keyframes wiw-tilt{0%,45%,100%{transform:rotate(0)}55%,70%{transform:rotate(-5deg)}80%,92%{transform:rotate(4deg)}} @keyframes wiw-blink{0%,91%,100%{transform:scaleY(1)}94%{transform:scaleY(.08)}97%{transform:scaleY(1)}} @keyframes wiw-look{0%,100%{transform:translateX(0)}20%{transform:translateX(1.7px)}55%{transform:translateX(-1.7px)}75%{transform:translateX(0)}} @keyframes wiw-flap-l{0%,100%{transform:rotate(0)}50%{transform:rotate(12deg)}} @keyframes wiw-flap-r{0%,100%{transform:rotate(0)}50%{transform:rotate(-12deg)}} @keyframes wiw-step{0%,100%{transform:translateY(0)}50%{transform:translateY(-3.5px)}} @keyframes wiw-waddle{0%,100%{transform:rotate(-5deg) translateY(0)}50%{transform:rotate(5deg) translateY(-2.5px)}} @keyframes wiw-wobble{0%,100%{transform:rotate(0)}30%{transform:rotate(-3deg)}70%{transform:rotate(3deg)}} @keyframes wiw-wobble-fast{0%,100%{transform:rotate(-6deg)}50%{transform:rotate(6deg)}} @keyframes wiw-zfloat{0%{transform:translate(0,0);opacity:0}30%{opacity:1}100%{transform:translate(6px,-14px);opacity:0}} @keyframes wiw-heart{0%{transform:translateY(0) scale(.6);opacity:0}25%{opacity:1}100%{transform:translateY(-22px) scale(1.1);opacity:0}} @keyframes wiw-hop-small{0%,100%{transform:translateY(0) scale(1)}40%{transform:translateY(-5px) scale(.98,1.03)}60%{transform:translateY(0) scale(1.03,.97)}} @keyframes wiw-tuft{0%,100%{transform:rotate(0)}50%{transform:rotate(8deg)}} @keyframes wiw-chirp{0%,70%,100%{transform:scaleY(1)}80%{transform:scaleY(1.6)}90%{transform:scaleY(1)}} @keyframes wiw-twinkle{0%,100%{opacity:.35}50%{opacity:1}} @keyframes wiw-tear{0%{transform:translateY(-1px);opacity:0}30%{opacity:1}100%{transform:translateY(7px);opacity:0}} @keyframes wiw-shadow{0%,100%{transform:scaleX(1)}50%{transform:scaleX(.85)}} @media (prefers-reduced-motion: reduce){.pet-anim{animation:none!important}} @keyframes wiw-hop{0%{transform:translateY(0) scale(1)}35%{transform:translateY(-14px) scale(1.06)}70%{transform:translateY(0) scale(.96,1.04)}100%{transform:translateY(0) scale(1)}} @keyframes wiw-neon{0%,100%{box-shadow:0 0 0 2px #c9f25c,0 0 10px 1px rgba(201,242,92,.7),inset 0 0 8px rgba(201,242,92,.3)}50%{box-shadow:0 0 0 2px #dfff7a,0 0 18px 3px rgba(201,242,92,.95),inset 0 0 12px rgba(201,242,92,.5)}} .bottom-nav button{margin:7px 4px;border-radius:16px;transition:box-shadow .2s} .bottom-nav button.active,.bottom-nav button:active{box-shadow:0 0 0 2px #c9f25c,0 0 14px 2px rgba(201,242,92,.8),inset 0 0 10px rgba(201,242,92,.35);animation:wiw-neon 1.8s ease-in-out infinite} @media (prefers-reduced-motion: reduce){.bottom-nav button.active{animation:none}}"}</style>
      {showDaily && (
        <div style={{ position: "fixed", inset: 0, zIndex: 85, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.7)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(320px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#25418a,#1b2f66)", color: "#fff", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.4)" }}>
            <div style={{ fontSize: 18, fontWeight: 800 }}>🎁 {L("Награда за вход", "Daily reward")}</div>
            <div style={{ margin: "4px 0 14px", fontSize: 12, color: "rgba(255,255,255,.72)" }}>
              {L(`День ${daily.streak} подряд`, `Day ${daily.streak} in a row`)}
            </div>
            <div style={{ display: "flex", justifyContent: "center", margin: "6px 0" }}><CoinWW size={92} /></div>
            <div style={{ fontSize: 30, fontWeight: 800, color: "#ffd75e" }}>+{dailyCoins}</div>
            <div style={{ margin: "6px auto 0", display: "inline-block", padding: "4px 10px", borderRadius: 10, fontSize: 10, fontWeight: 800, background: earlyBonus ? "rgba(255,215,94,.22)" : "rgba(255,255,255,.1)", color: earlyBonus ? "#ffd75e" : "rgba(255,255,255,.6)" }}>
              {earlyBonus ? L("☀️ Утренний бонус ×2 до 10:00", "☀️ Morning bonus ×2 until 10 AM") : L("☀️ Зайди до 10:00 — награда ×2", "☀️ Come before 10 AM for ×2")}
            </div>
            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 5 }}>
              {DAILY_REWARDS.map((amount, index) => {
                const past = index < dailyIndex;
                const current = index === dailyIndex;
                return (
                  <div key={index} style={{ padding: "7px 0", borderRadius: 10, background: current ? "#ffd75e" : past ? "rgba(79,195,109,.35)" : "rgba(255,255,255,.1)", color: current ? "#3a2705" : "#fff", fontSize: 10, fontWeight: 800 }}>
                    <div style={{ opacity: current ? 0.7 : 0.6, fontSize: 8 }}>{index + 1}</div>
                    <div>{past ? "✓" : amount}</div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop: 10, fontSize: 10, color: "rgba(255,255,255,.6)" }}>
              {L("Заходи каждый день — награда растёт, на 7-й день бонус", "Come back every day — the reward grows, big bonus on day 7")}
            </div>
            <button onClick={claimDaily} style={{ width: "100%", marginTop: 16, padding: "13px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
              {L(`Забрать +${dailyCoins}`, `Claim +${dailyCoins}`)}
            </button>
          </div>
        </div>
      )}
      {lifeOpen && (
        <div onClick={() => setLifeOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 90, display: "grid", placeItems: "center", padding: 20, background: "rgba(12,22,50,.7)", backdropFilter: "blur(3px)" }}>
          <div onClick={(event) => event.stopPropagation()} style={{ width: "min(320px, 100%)", maxHeight: "100%", overflowY: "auto", borderRadius: 28, background: "#fff", animation: "wiw-pop .4s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.35)" }}>
            <div style={{ padding: "22px 18px 18px", textAlign: "center", color: "#fff", background: "linear-gradient(150deg,#ff6f91,#ff9a6b)" }}>
              <div style={{ fontSize: 46, lineHeight: 1 }}>💗</div>
              <div style={{ marginTop: 8, fontSize: 13, fontWeight: 800, color: "rgba(255,255,255,.92)" }}>{L("Сегодня ты добавил себе примерно", "Today you added about")}</div>
              <div style={{ marginTop: 4, fontSize: 32, fontWeight: 800 }}>
                {Math.floor(lifeMinutes / 60) > 0 ? `${Math.floor(lifeMinutes / 60)} ${L("ч", "h")} ` : ""}{lifeMinutes % 60} {L("мин", "min")}
              </div>
              <div style={{ fontSize: 12, fontWeight: 700 }}>{L("жизни", "of life")}</div>
              <div style={{ height: 9, margin: "12px 0 5px", borderRadius: 9, background: "rgba(255,255,255,.35)", overflow: "hidden" }}>
                <div style={{ width: `${(lifeMinutes / LIFE_MAX) * 100}%`, height: "100%", borderRadius: 9, background: "#fff" }} />
              </div>
              <div style={{ fontSize: 10, fontWeight: 700 }}>{L("Максимум за день — 8 ч 20 мин (10 000 шагов)", "Daily maximum: 8 h 20 min (10,000 steps)")}</div>
            </div>
            <div style={{ padding: "14px 16px 16px" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 12 }}>
                {[
                  [L("За 7 дней", "Last 7 days"), lifeSum(weekData.map((item) => item.key))],
                  [L("За всё время", "All time"), lifeSum([...new Set([...Object.keys(fullHistory), dayNow])])],
                ].map(([label, value]) => (
                  <div key={label} style={{ padding: "10px 6px", borderRadius: 14, background: "#fff0f4", textAlign: "center" }}>
                    <div style={{ fontSize: 14, fontWeight: 800, color: "#c93d63" }}>+{lifeText(value, lang)}</div>
                    <div style={{ marginTop: 2, fontSize: 10, color: "#6b7a90" }}>{label}</div>
                  </div>
                ))}
              </div>
              <div style={{ padding: "14px 10px", borderRadius: 16, background: "#f4f6fa", textAlign: "center" }}>
                <div style={{ fontSize: 20, fontWeight: 800, color: "#c93d63" }}>👣 {L("20 шагов = 1 минута", "20 steps = 1 minute")}</div>
                <div style={{ marginTop: 6, fontSize: 12, color: "#44546b" }}>{L("1 000 шагов = 50 минут жизни", "1,000 steps = 50 minutes of life")}</div>
              </div>
              <div style={{ marginTop: 10, fontSize: 11, lineHeight: 1.5, color: "#6b7a90" }}>
                {L("По исследованию 2024 года (BJSM), час ходьбы добавляет малоподвижным людям старше 40 лет до 6 часов жизни. Тем, кто и так много ходит, — меньше. Это игровая оценка, а не медицинский прогноз.", "A 2024 BJSM study found an hour of walking adds up to 6 hours of life for the least active people over 40. Already active people gain less. This is a game estimate, not a medical forecast.")}
              </div>
              <button onClick={() => setLifeOpen(false)} style={{ width: "100%", marginTop: 12, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>{L("Понятно", "Got it")}</button>
            </div>
          </div>
        </div>
      )}
      {cityView && (() => {
        const index = JOURNEY.findIndex((stop) => stop.id === cityView);
        return (
          <div onClick={() => setCityView("")} style={{ position: "fixed", inset: 0, zIndex: 75, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.72)", backdropFilter: "blur(3px)" }}>
            <div onClick={(event) => event.stopPropagation()} style={{ width: "min(320px, 100%)", maxHeight: "88vh", overflowY: "auto", textAlign: "center", animation: "wiw-pop .4s ease-out" }}>
              <CityMemoryView index={index} lang={lang} petStage={petStage} petOutfit={petOutfit} />
              <div style={{ marginTop: 12, padding: "12px 14px", borderRadius: 18, background: "#fff", fontSize: 13, lineHeight: 1.45, color: "#33425b", textAlign: "left" }}>💡 {JOURNEY_INFO[cityView].fact[lang === "ru" ? 0 : 1]}</div>
              <button
                onClick={async () => {
                  const image = await cityAvatar(index, document.querySelector("#wiw-city-art > svg"), lang);
                  if (!image) { showNotice(L("Не получилось сделать аватарку", "Could not make the avatar")); return; }
                  setAvatar(image);
                  setCityView("");
                  showNotice(L("Город теперь на твоей аватарке", "This city is now your avatar"));
                }}
                style={{ width: "100%", marginTop: 10, padding: "12px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 13, fontWeight: 800, cursor: "pointer" }}
              >
                🖼️ {L("Поставить на аватарку", "Use as avatar")}
              </button>
              <button onClick={() => setCityView("")} style={{ width: "100%", marginTop: 10, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>{L("Закрыть", "Close")}</button>
            </div>
          </div>
        );
      })()}
      {showUnlock && unlockItem && unlockKind === "cities" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.66)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#f0f6ff,#e3f3ea)", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.35)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#1d2735" }}>✈️ {L("Ты прибыл!", "You have arrived!")}</div>
            <div style={{ margin: "3px 0 12px", fontSize: 12, fontWeight: 700, color: "#315da8" }}>{L("Карта города теперь твоя", "The city card is yours")}</div>
            <div style={{ display: "grid", placeItems: "center", marginBottom: 10 }}><CityCard index={Number(unlockKey)} lang={lang} width={190} /></div>
            <div style={{ marginTop: 4, fontSize: 11, color: "#6b7a90" }}>
              {L(`Пройдено ${unlockItem.steps.toLocaleString(locale)} шагов в сумме`, `${unlockItem.steps.toLocaleString(locale)} steps walked in total`)}
            </div>
            <div style={{ margin: "12px 0 0", padding: "9px 12px", borderRadius: 14, background: "#fff", fontSize: 13, fontWeight: 800, color: "#3a2705" }}>
              {L(`Награда: +${unlockItem.coins} монет и +${unlockItem.coins * 2} XP`, `Reward: +${unlockItem.coins} coins and +${unlockItem.coins * 2} XP`)}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Отлично!", "Great!")}
            </button>
            <button onClick={() => { setNewUnlocks((queue) => queue.slice(1)); setJourneyOpen(false); setPetOpen(false); setWeekOpen(false); setCollectionTab("cities"); setActive("books"); }} style={{ width: "100%", marginTop: 6, padding: "10px", border: 0, borderRadius: 14, background: "transparent", color: "#315da8", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {L("Посмотреть в коллекции", "See it in the collection")}
            </button>
          </div>
        </div>
      )}
      {showUnlock && unlockItem && unlockKind === "week" && summary && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.68)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#fff8e1,#ffeab8)", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.38)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#3a2705" }}>📅 {L("Итоги недели", "Weekly summary")}</div>
            <div style={{ margin: "12px 0 2px", fontSize: 34, fontWeight: 900, color: "#315da8" }}>{summary.total.toLocaleString(locale)}</div>
            <div style={{ fontSize: 12, color: "#6b7a90" }}>{L("шагов за неделю", "steps this week")}</div>
            <div style={{ margin: "12px 0 0", padding: "10px 12px", borderRadius: 14, background: "#fff", fontSize: 12, fontWeight: 800, color: "#3a2705" }}>
              {summary.goalDays >= 5 ? L("Отличная неделя! 🏆", "Great week! 🏆") : summary.goalDays >= 3 ? L("Хорошая неделя 👍", "Good week 👍") : L("Новая неделя — новый шанс 💪", "A new week, a new chance 💪")}
              <div style={{ marginTop: 3, fontWeight: 700, color: "#8a6a2a" }}>{L(`Цель выполнена в ${summary.goalDays} из 7 дней`, `Goal reached on ${summary.goalDays} of 7 days`)}</div>
              <div style={{ marginTop: 6, color: "#c93d63" }}>💗 {L("Жизнь", "Life")}: +{lifeText(lifeSum(summary.days), lang)}</div>
            </div>
            <button onClick={() => { setNewUnlocks((queue) => queue.slice(1)); setWeekOpen(true); }} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Подробнее", "Details")}
            </button>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 6, padding: "10px", border: 0, borderRadius: 14, background: "transparent", color: "#8a6a2a", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {L("Закрыть", "Close")}
            </button>
          </div>
        </div>
      )}
      {weekOpen && summary && (
        <div style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", flexDirection: "column", background: "#f5f7fb" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "calc(env(safe-area-inset-top, 0px) + 14px) 18px 12px", background: "#fff", borderBottom: "1px solid #e9edf2" }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#1d2735" }}>{L("Итоги недели", "Weekly summary")}</div>
              <div style={{ marginTop: 2, fontSize: 10, color: "#8d98a7" }}>
                {new Date(Number(summary.days[0].slice(0, 4)), Number(summary.days[0].slice(5, 7)) - 1, Number(summary.days[0].slice(8))).toLocaleDateString(locale, { day: "numeric", month: "long" })} — {new Date(Number(summary.days[6].slice(0, 4)), Number(summary.days[6].slice(5, 7)) - 1, Number(summary.days[6].slice(8))).toLocaleDateString(locale, { day: "numeric", month: "long" })}
              </div>
            </div>
            <button onClick={() => setWeekOpen(false)} aria-label={L("Закрыть", "Close")} style={{ width: 36, height: 36, border: 0, borderRadius: 12, background: "#eef1f6", color: "#52607a", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px calc(env(safe-area-inset-bottom, 0px) + 24px)" }}>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
              {[
                [summary.total.toLocaleString(locale), L("шагов", "steps")],
                [(summary.total * 0.00072).toFixed(1), L("км", "km")],
                [Math.round(summary.total * 0.045).toLocaleString(locale), L("ккал", "kcal")],
              ].map(([value, label]) => (
                <div key={label} style={{ padding: "12px 4px", borderRadius: 16, background: "#fff", border: "1px solid #e9edf2", textAlign: "center" }}>
                  <div style={{ fontSize: 18, fontWeight: 800, color: "#1d2735" }}>{value}</div>
                  <div style={{ marginTop: 2, fontSize: 9, color: "#99a2af" }}>{label}</div>
                </div>
              ))}
            </div>
            <div style={{ margin: "14px 0", padding: "16px 14px 10px", borderRadius: 18, background: "#fff", border: "1px solid #e9edf2" }}>
              <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120 }}>
                {summary.values.map((value, index) => {
                  const top = Math.max(...summary.values, 1);
                  const reached = doneOnly.has(summary.days[index]);
                  return (
                    <div key={summary.days[index]} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", height: "100%" }}>
                      <div style={{ fontSize: 8, color: "#99a2af", marginBottom: 3 }}>{value > 0 ? (value >= 1000 ? `${(value / 1000).toFixed(1)}k` : value) : ""}</div>
                      <div style={{ width: "100%", height: `${Math.max(value > 0 ? 6 : 2, (value / top) * 86)}px`, borderRadius: 6, background: index === summary.bestIndex && value > 0 ? "#f0b42a" : reached ? "#4fc36d" : "#9db9ec" }} />
                      <div style={{ marginTop: 5, fontSize: 9, fontWeight: 800, color: "#8d98a7" }}>{weekdayLabels[index]}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            {lifeChart(summary.days, false)}
            {healthWeek(summary.days, false)}
            {[
              ["🏅", L("Лучший день", "Best day"), summary.values[summary.bestIndex] > 0 ? `${weekdayLabels[summary.bestIndex]} · ${summary.values[summary.bestIndex].toLocaleString(locale)} ${L("шагов", "steps")}` : "—"],
              ["🎯", L("Цель выполнена", "Goal reached"), L(`${summary.goalDays} из 7 дней`, `${summary.goalDays} of 7 days`)],
              ["👟", L("Активных дней", "Active days"), L(`${summary.activeDays} из 7`, `${summary.activeDays} of 7`)],
              ["📈", L("К прошлой неделе", "Versus last week"), summary.previousTotal > 0 ? `${summary.total >= summary.previousTotal ? "+" : "−"}${Math.abs(Math.round(((summary.total - summary.previousTotal) / summary.previousTotal) * 100))}%` : L("первая неделя с данными", "first week with data")],
              ["💗", L("Прибавка к жизни", "Life added"), `+${lifeText(lifeSum(summary.days), lang)}`],
              ["✈️", L("Новые города", "New cities"), summary.newCities.length ? summary.newCities.map((city) => `${city.emoji} ${city.name[lang === "ru" ? 0 : 1]}`).join(", ") : L("на этой неделе без новых", "none this week")],
            ].map(([emoji, label, value]) => (
              <div key={label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", marginBottom: 8, borderRadius: 16, background: "#fff", border: "1px solid #e9edf2" }}>
                <span style={{ fontSize: 20 }}>{emoji}</span>
                <span style={{ flex: 1, fontSize: 12, color: "#6b7a90" }}>{label}</span>
                <b style={{ fontSize: 12, color: "#1d2735", textAlign: "right" }}>{value}</b>
              </div>
            ))}
            <div style={{ marginTop: 6, padding: "13px 14px", borderRadius: 16, background: "#fff8e1", border: "1px solid #f0dfb2", fontSize: 13, fontWeight: 800, color: "#3a2705", textAlign: "center" }}>
              {summary.goalDays >= 5 ? L("Отличная неделя! 🏆 Так держать!", "Great week! 🏆 Keep it up!") : summary.goalDays >= 3 ? L("Хорошая неделя 👍 Можно ещё лучше!", "Good week 👍 You can do even better!") : L("Новая неделя — новый шанс 💪", "A new week, a new chance 💪")}
            </div>
          </div>
        </div>
      )}
      {onboardingOpen && (() => {
        const inputStyle = { width: "100%", maxWidth: 320, boxSizing: "border-box", marginTop: 18, padding: "14px", borderRadius: 14, border: "1px solid #dbe3f0", background: "#fff", color: "#1d2735", fontSize: 16, fontWeight: 700, textAlign: "center" };
        const steps = [
          {
            art: <WingedLogo style={{ width: 120, height: 96, objectFit: "contain" }} />,
            title: L("Добро пожаловать в World in Walk", "Welcome to World in Walk"),
            text: L("Ходи, заботься о здоровье и открывай мир. Как тебя зовут?", "Walk, look after yourself and discover the world. What is your name?"),
            extra: <input value={profileName === "Куп Гокуп" ? "" : profileName} maxLength={24} onChange={(event) => setProfileName(event.target.value)} placeholder={L("Твоё имя", "Your name")} style={inputStyle} />,
          },
          {
            art: <span style={{ fontSize: 76 }}>👣</span>,
            title: L("Шаги считаются сами", "Steps are counted for you"),
            text: L("Приложение считает шаги, даже когда закрыто. Для этого нужно разрешение на физическую активность.", "The app counts your steps even when it is closed. It needs the physical activity permission."),
            action: true,
          },
          {
            art: <span style={{ fontSize: 76 }}>🎯</span>,
            title: L("Выбери цель на день", "Pick your daily goal"),
            text: L("Начни с посильной. Изменить можно в любой момент.", "Start with a comfortable one. You can change it any time."),
            extra: (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, width: "100%", maxWidth: 320, marginTop: 18 }}>
                {[[3000, L("Спокойно", "Easy")], [5000, L("Бодро", "Steady")], [8000, L("Активно", "Active")], [10000, L("Спортивно", "Sporty")]].map(([value, label]) => (
                  <button key={value} onClick={() => setGoal(value)} style={{ padding: "12px 6px", borderRadius: 14, border: goal === value ? "2px solid #315da8" : "2px solid #e1e7f1", background: goal === value ? "#edf3ff" : "#fff", color: "#1d2735", cursor: "pointer" }}>
                    <b style={{ display: "block", fontSize: 16 }}>{value.toLocaleString(locale)}</b>
                    <small style={{ fontSize: 11, color: "#6b7a90" }}>{label}</small>
                  </button>
                ))}
              </div>
            ),
          },
          {
            art: <span style={{ fontSize: 76 }}>💚</span>,
            title: L("Здоровье", "Health"),
            bullets: [L("💧 Отмечай воду: приложение напомнит попить", "💧 Log water: the app reminds you to drink"), L("⏱️ 30 активных минут в день и напоминания размяться", "⏱️ 30 active minutes a day and reminders to move"), L("♥ Круг «жизнь»: игровая оценка пользы твоих шагов", "♥ The life ring: a game estimate of what your steps give")],
          },
          {
            art: <span style={{ fontSize: 76 }}>🎁</span>,
            title: L("Награды", "Rewards"),
            bullets: [L("🎁 Награда за вход (до 10:00 — ×2)", "🎁 Daily reward (×2 before 10 AM)"), L("🎯 5 заданий дня и недельный сундук", "🎯 5 daily quests and a weekly chest"), L("🎡 Колесо фортуны и праздничные лесенки", "🎡 Fortune wheel and holiday ladders")],
          },
          {
            art: <PetArt stage={0} mood="happy" size={120} />,
            title: L("Питомец и путешествие", "Your pet and the journey"),
            text: L("Твои шаги выращивают птенца и ведут по миру от Одессы. За каждый город ты получаешь его карту в коллекцию.", "Your steps raise a chick and take you around the world from Odesa. Every city gives you its card."),
          },
          {
            art: <span style={{ fontSize: 76 }}>🏆</span>,
            title: L("Топ и коллекция", "Leaderboard and collection"),
            bullets: [L("🏆 Сравни шаги с другими участниками (по желанию)", "🏆 Compare steps with others (optional)"), L("🔥 Выполняй цель каждый день — растёт серия", "🔥 Hit your goal daily to grow a streak"), L("🃏 Карточки, рамки и титулы; обувь — за уровни", "🃏 Cards, frames and titles; shoes come with levels")],
          },
        ];
        const step = steps[onboardStep];
        const last = onboardStep === steps.length - 1;
        const finish = () => {
          if (!profileName.trim()) setProfileName("Куп Гокуп");
          localStorage.setItem("wiw_onboarded", "1");
          setOnboardingOpen(false);
        };
        return (
          <div style={{ position: "fixed", inset: 0, zIndex: 100, display: "flex", flexDirection: "column", background: "linear-gradient(180deg,#e9f1ff,#f5f7fb 60%)" }}>
            <div style={{ display: "flex", justifyContent: "flex-end", padding: "calc(env(safe-area-inset-top, 0px) + 12px) 18px 0" }}>
              <button onClick={finish} style={{ padding: "8px 12px", border: 0, borderRadius: 12, background: "transparent", color: "#8d98a7", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>{L("Пропустить", "Skip")}</button>
            </div>
            <div key={onboardStep} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: 0, overflowY: "auto", padding: "0 28px", textAlign: "center", animation: "wiw-pop .4s ease-out" }}>
              <div style={{ flex: "none", display: "grid", placeItems: "center", width: 170, height: 170, borderRadius: 48, background: "#fff", boxShadow: "0 14px 34px rgba(49,93,168,.16)" }}>{step.art}</div>
              <div style={{ marginTop: 26, fontSize: 22, fontWeight: 800, color: "#1d2735", lineHeight: 1.2 }}>{step.title}</div>
              {step.text && <div style={{ marginTop: 10, fontSize: 14, lineHeight: 1.5, color: "#6b7a90" }}>{step.text}</div>}
              {step.extra}
              {step.bullets && (
                <div style={{ marginTop: 14, display: "grid", gap: 8, textAlign: "left", width: "100%", maxWidth: 320 }}>
                  {step.bullets.map((line) => <div key={line} style={{ padding: "10px 13px", borderRadius: 14, background: "#fff", fontSize: 13, fontWeight: 700, color: "#33425b", boxShadow: "0 2px 8px rgba(49,93,168,.08)" }}>{line}</div>)}
                </div>
              )}
              {step.action && (
                <>
                  <button onClick={async () => { await startSensor(false); setOnboardNote(L("Готово! Если появилось окно — нажми «Разрешить».", "Done! If a window appeared, tap Allow.")); }} style={{ marginTop: 18, padding: "13px 20px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
                    {L("Разрешить доступ к шагам", "Allow step access")}
                  </button>
                  {onboardNote && <div style={{ marginTop: 10, fontSize: 12, color: "#3c9a5a", fontWeight: 700 }}>{onboardNote}</div>}
                </>
              )}
            </div>
            <div style={{ padding: "0 24px calc(env(safe-area-inset-bottom, 0px) + 22px)" }}>
              <div style={{ display: "flex", justifyContent: "center", gap: 7, marginBottom: 16 }}>
                {steps.map((_, index) => <span key={index} style={{ width: index === onboardStep ? 22 : 7, height: 7, borderRadius: 7, background: index === onboardStep ? "#315da8" : "#cdd6e5", transition: "width .25s" }} />)}
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {onboardStep > 0 && (
                  <button onClick={() => setOnboardStep(onboardStep - 1)} style={{ flex: "none", padding: "14px 18px", border: 0, borderRadius: 14, background: "#e3e9f4", color: "#52607a", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>{L("Назад", "Back")}</button>
                )}
                <button onClick={() => (last ? finish() : setOnboardStep(onboardStep + 1))} style={{ flex: 1, padding: "14px 18px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
                  {last ? L("Поехали!", "Let's go!") : L("Далее", "Next")}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
      {showUnlock && unlockItem && unlockKind === "events" && (() => {
        const isFrame = Number(unlockExtra) === (unlockItem.frameAt ?? 1);
        const isSkin = Number(unlockExtra) === (unlockItem.skinAt ?? 2);
        return (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.7)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#2a3f86,#5b3fa8)", color: "#fff", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.4)" }}>
            <div style={{ fontSize: 18, fontWeight: 800 }}>{unlockItem.emoji} {L("Награда события!", "Event reward!")}</div>
            <div style={{ marginTop: 3, fontSize: 12, color: "rgba(255,255,255,.75)" }}>{unlockItem.name[lang === "ru" ? 0 : 1]}</div>
            <div style={{ display: "grid", placeItems: "center", height: 96, margin: "12px 0 4px" }}>
              {isFrame && (
                <span style={{ position: "relative", display: "block", width: 66, height: 66 }}>
                  <span style={{ width: 66, height: 66, display: "grid", placeItems: "center", borderRadius: 21, background: "#dbe8ff", backgroundImage: avatar ? `url(${avatar})` : "none", backgroundSize: "cover", backgroundPosition: "center", color: "#213c73", fontSize: 26, fontWeight: 800, boxShadow: `0 0 0 2px ${unlockItem.frame.ring}` }}>{!avatar && profileName.trim().slice(0, 1).toUpperCase()}</span>
                  <FrameArt art={unlockItem.frame.art} />
                </span>
              )}
              {isSkin && (
                <span style={{ width: 90, height: 90, display: "grid", placeItems: "center", borderRadius: 26, background: "linear-gradient(145deg,#dff3e8,#b8e7d3)" }}>
                  <img src="/cards/winged-mint.png" alt="" style={{ width: 72, height: 58, objectFit: "contain", filter: unlockItem.skin.filter }} />
                </span>
              )}
              {!isFrame && !isSkin && <CoinWW size={84} />}
            </div>
            <div style={{ margin: "6px 0 0", padding: "9px 12px", borderRadius: 14, background: "rgba(255,255,255,.14)", fontSize: 13, fontWeight: 800 }}>
              +{(unlockItem.coins || EVENT_COINS)[Number(unlockExtra)]} {L("монет", "coins")}
              {isFrame && <div style={{ marginTop: 5, color: "#ffd75e" }}>🖼️ {L("Эксклюзивная рамка:", "Exclusive frame:")} {unlockItem.frame.name[lang === "ru" ? 0 : 1]}</div>}
              {isSkin && <div style={{ marginTop: 5, color: "#ffd75e" }}>👟 {L("Эксклюзивная обувь:", "Exclusive shoes:")} {unlockItem.skin.name[lang === "ru" ? 0 : 1]}</div>}
            </div>
            {(isFrame || isSkin) && (
              <button onClick={() => { equipItem(isFrame ? "frames" : "skins", `ev_${unlockItem.id}`); setNewUnlocks((queue) => queue.slice(1)); }} style={{ width: "100%", marginTop: 14, padding: "12px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
                {L("Надеть", "Equip")}
              </button>
            )}
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 8, padding: "11px 10px", border: 0, borderRadius: 14, background: "transparent", color: "#ffffffcc", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {!isFrame && !isSkin ? L("Отлично!", "Great!") : L("Позже", "Later")}
            </button>
          </div>
        </div>
      );
      })()}
      {showUnlock && unlockItem && unlockKind === "pets" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.68)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#f1faf5,#fff4d1)", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.38)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#1d2735" }}>{unlockItem.stage === 1 ? L("🐣 Питомец вылупился!", "🐣 Your pet hatched!") : L("🎉 Питомец вырос!", "🎉 Your pet grew!")}</div>
            <div style={{ display: "grid", placeItems: "center", margin: "10px 0 2px", animation: "wiw-hop 1.2s ease-in-out infinite" }}>
              <PetArt stage={unlockItem.stage} mood="happy" size={130} />
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#c4871a" }}>{petName} · {PET_STAGES[unlockItem.stage].name[lang === "ru" ? 0 : 1]}</div>
            <div style={{ marginTop: 4, fontSize: 11, color: "#6b7a90" }}>{L(`Пройдено ${PET_STAGES[unlockItem.stage].steps.toLocaleString(locale)} шагов в сумме`, `${PET_STAGES[unlockItem.stage].steps.toLocaleString(locale)} steps walked in total`)}</div>
            <div style={{ margin: "12px 0 0", padding: "9px 12px", borderRadius: 14, background: "#fff", fontSize: 13, fontWeight: 800, color: "#3a2705" }}>
              {L(`Награда: +${PET_STAGES[unlockItem.stage].coins} монет`, `Reward: +${PET_STAGES[unlockItem.stage].coins} coins`)}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Здорово!", "Awesome!")}
            </button>
          </div>
        </div>
      )}
      {petOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", flexDirection: "column", background: "linear-gradient(180deg,#e9f6ef,#f5f7fb 45%)" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "calc(env(safe-area-inset-top, 0px) + 14px) 18px 8px" }}>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#1d2735" }}>{L("Мой питомец", "My pet")}</div>
            <button onClick={() => setPetOpen(false)} aria-label={L("Закрыть", "Close")} style={{ width: 36, height: 36, border: 0, borderRadius: 12, background: "rgba(255,255,255,.8)", color: "#52607a", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "0 18px calc(env(safe-area-inset-bottom, 0px) + 24px)" }}>
            <div style={{ position: "relative", padding: "4px 0 10px" }}>
              {petBubble && (
                <div style={{ position: "absolute", zIndex: 2, top: 16, left: "50%", transform: "translateX(-50%)", whiteSpace: "nowrap", padding: "7px 12px", borderRadius: 14, background: "#fff", boxShadow: "0 4px 12px rgba(0,0,0,.18)", fontSize: 12, fontWeight: 700, color: "#315da8" }}>{petBubble}</div>
              )}
              <PetScene count={decorCount}>
                <button onClick={petTalk} aria-label={petName} style={{ display: "block", padding: 0, border: 0, background: "none", cursor: "pointer" }}>
                  <PetStage3D stage={petStage} mood={petMood} outfit={petOutfit} active={walking} width={320} height={240} hopKey={petHop} drinkKey={petDrink} fallback={<PetArt stage={petStage} mood={petMood} size={190} active={walking} outfit={petOutfit} />} />
                </button>
              </PetScene>
              {/* что уже открылось на берегу и что следующее */}
              <div style={{ margin: "10px 0 0", fontSize: 11, fontWeight: 800, color: "#1d2735", textAlign: "center" }}>
                {decorCount < PET_DECOR.length
                  ? L(`Следующее: ${PET_DECOR[decorCount].name[0]} — ещё ${Math.max(0, PET_DECOR[decorCount].steps - lifetimeSteps).toLocaleString(locale)} шагов`, `Next: ${PET_DECOR[decorCount].name[1]} — ${Math.max(0, PET_DECOR[decorCount].steps - lifetimeSteps).toLocaleString(locale)} steps to go`)
                  : L("Весь берег открыт 🎉", "The whole beach is open 🎉")}
              </div>
              <div style={{ display: "flex", gap: 6, overflowX: "auto", padding: "8px 0 4px" }}>
                {PET_DECOR.map((item, index) => {
                  const open = index < decorCount;
                  return (
                    <div key={item.id} style={{ flex: "none", width: 66, padding: "7px 2px", borderRadius: 14, textAlign: "center", background: open ? "#e6f7ea" : "#fff", border: index === decorCount ? "2px solid #ffc94a" : "2px solid #e6ebf2" }}>
                      <div style={{ fontSize: 22, filter: open ? "none" : "grayscale(1)", opacity: open ? 1 : 0.5 }}>{item.emoji}</div>
                      <div style={{ marginTop: 2, fontSize: 9, fontWeight: 800, color: open ? "#2f8a4c" : "#8d98a7" }}>{open ? "✓" : item.steps.toLocaleString(locale)}</div>
                    </div>
                  );
                })}
              </div>
            </div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: 12, fontWeight: 800, color: "#c4871a" }}>{petStageName}</div>
              <div style={{ marginTop: 4, fontSize: 12, color: "#6b7a90" }}>{petStage === 0 ? L("Погладь яйцо — оно тёплое", "Tap the egg — it is warm") : petSays}</div>
              {petStage > 0 && (
                <div style={{ marginTop: 8, display: "flex", justifyContent: "center", gap: 6, flexWrap: "wrap" }}>
                  {[1, 2, 3, 4].map((tier) => (
                    <span key={tier} style={{ padding: "4px 9px", borderRadius: 999, fontSize: 10, fontWeight: 800, background: petOutfit >= tier ? "#e6f7ea" : "#eef1f6", color: petOutfit >= tier ? "#2f8a4c" : "#a6aebb" }}>
                      {["", "🎀", "🧢", "😎", "🏅"][tier]} {petWardrobe >= tier ? L("навсегда ✓", "forever ✓") : petOutfit >= tier ? `${L("сегодня", "today")} · ${Math.min(wardrobeDays[tier], WARDROBE_NEED[tier])}/${WARDROBE_NEED[tier]}${L(" дн.", "d")}` : `${[0, 15, 40, 70, 100][tier]}% · ${Math.min(wardrobeDays[tier], WARDROBE_NEED[tier])}/${WARDROBE_NEED[tier]}${L(" дн.", "d")}`}
                    </span>
                  ))}
                </div>
              )}
              {petStage > 0 && <div style={{ marginTop: 6, fontSize: 10, color: "#99a2af" }}>{L("Наряд открывается навсегда, когда ты достиг его ступени нужное число дней. Он не сбрасывается с новым днём.", "An outfit unlocks forever once you reach its step enough days. It never resets with a new day.")}</div>}
              <div style={{ marginTop: 6, fontSize: 10, color: "#99a2af" }}>{petPetted === dayNow ? L("Сегодня ты уже погладил питомца ✓ (но звуки можно слушать сколько угодно!)", "You already petted your pet today ✓ (but the sounds are unlimited!)") : L("Нажимай на питомца: чем чаще, тем веселее звук. Первое нажатие дня — +1 монета", "Tap your pet: the more taps, the merrier the sound. First tap of the day: +1 coin")}</div>
              <div style={{ margin: "14px auto 0", maxWidth: 320, padding: "11px 14px", borderRadius: 16, background: "#fff", border: "1px solid #e4efe8" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, fontWeight: 800, color: "#1d2735" }}>
                  <span>{L("Рост", "Growth")}</span>
                  <span>{petMaxed ? L("максимум", "max") : `${petGrown.toLocaleString(locale)} / ${petRange.toLocaleString(locale)}`}</span>
                </div>
                <div style={{ height: 9, margin: "7px 0 6px", borderRadius: 9, background: "rgba(60,120,90,.16)", overflow: "hidden" }}>
                  <div style={{ width: `${petGrown > 0 ? Math.max(petPercent, 3) : 0}%`, height: "100%", borderRadius: 9, background: "linear-gradient(90deg,#ffc94a,#4fc36d)", transition: "width .6s" }} />
                </div>
                <div style={{ fontSize: 10, color: "#8d98a7" }}>
                  {L(`Из твоих шагов: ${Math.max(0, petSteps - petBoost - petBase.steps).toLocaleString(locale)}`, `From your steps: ${Math.max(0, petSteps - petBoost - petBase.steps).toLocaleString(locale)}`)}
                  {petBoost > 0 && ` · ${L("от колеса", "from wheel")}: +${petBoost.toLocaleString(locale)}`}
                </div>
              </div>
            </div>
            <label style={{ display: "block", margin: "18px 0 0", color: "#8f99a7", fontSize: 10, fontWeight: 800, letterSpacing: ".06em", textTransform: "uppercase" }}>
              {L("Имя питомца", "Pet name")}
              <input
                value={petName}
                onChange={(event) => setPetName(event.target.value.slice(0, 14))}
                onBlur={() => !petName.trim() && setPetName("Вингс")}
                style={{ display: "block", width: "100%", boxSizing: "border-box", marginTop: 7, padding: "12px 13px", border: "1px solid #dfe5ee", borderRadius: 12, outline: "none", background: "#fff", color: "#202a37", fontSize: 14, fontWeight: 700, textTransform: "none", letterSpacing: 0 }}
              />
            </label>
            <div style={{ margin: "18px 0 8px", fontSize: 12, fontWeight: 800, color: "#1d2735" }}>{L("Как растёт питомец", "How your pet grows")}</div>
            {PET_STAGES.map((stage, index) => (
              <div key={stage.name[0]} style={{ display: "flex", alignItems: "center", gap: 12, padding: "9px 12px", marginBottom: 6, borderRadius: 14, background: index <= petStage ? "#fff" : "rgba(255,255,255,.5)", border: index === petStage ? "2px solid #f0b42a" : "2px solid transparent", opacity: index <= petStage ? 1 : 0.7 }}>
                <span style={{ flex: "none", width: 38, height: 38, display: "grid", placeItems: "center", filter: index <= petStage ? "none" : "grayscale(1) opacity(.5)" }}><PetArt stage={index} mood="normal" size={36} alive={false} /></span>
                <span style={{ flex: 1 }}>
                  <b style={{ display: "block", fontSize: 12, color: "#1d2735" }}>{stage.name[lang === "ru" ? 0 : 1]}</b>
                  <small style={{ fontSize: 10, color: "#99a2af" }}>{index === 0 ? L("Старт", "Start") : `${stage.steps.toLocaleString(locale)} ${L("шагов", "steps")} · +${stage.coins} ${L("мон.", "coins")}`}</small>
                </span>
                {index <= petStage && index > 0 && <span style={{ fontSize: 11, fontWeight: 800, color: "#3c9a5a" }}>✓</span>}
              </div>
            ))}
            {!petMaxed && (
              <div style={{ marginTop: 10, fontSize: 10, color: "#6b7a90", textAlign: "center" }}>{L(`До следующей стадии: ${petLeft.toLocaleString(locale)} шагов`, `${petLeft.toLocaleString(locale)} steps to the next stage`)}</div>
            )}
          </div>
        </div>
      )}
      {showUnlock && unlockItem && unlockKind === "chest" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.68)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: unlockKey === "1" ? "linear-gradient(160deg,#fff2c2,#ffd978)" : "linear-gradient(160deg,#f3f6fb,#dde5f1)", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.38)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#2c2a22" }}>{unlockKey === "1" ? L("👑 Золотой сундук!", "👑 Golden chest!") : L("🎁 Серебряный сундук!", "🎁 Silver chest!")}</div>
            <div style={{ margin: "10px 0 4px", fontSize: 74 }}>{unlockKey === "1" ? "👑" : "🎁"}</div>
            <div style={{ display: "grid", gap: 8, margin: "10px 0 0" }}>
              <div style={{ padding: "10px 12px", borderRadius: 14, background: "#fff", fontSize: 15, fontWeight: 800, color: "#3a2705", display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
                +{unlockExtra} {L("монет", "coins")} <CoinWW size={22} />
              </div>
              <div style={{ padding: "9px 12px", borderRadius: 14, background: "#fff", fontSize: 13, fontWeight: 800, color: "#315da8" }}>+{unlockThird} XP</div>
              {unlockFourth === "1" && <div style={{ padding: "9px 12px", borderRadius: 14, background: "#fff", fontSize: 13, fontWeight: 800, color: "#2a6fb8" }}>❄️ {L("Заморозка серии", "Streak freeze")} +1</div>}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Забрать!", "Collect!")}
            </button>
          </div>
        </div>
      )}
      {showUnlock && unlockItem && unlockKind === "levels" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.68)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#fff7de,#ffe9b8)", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.38)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#3a2705" }}>🎉 {L("Новый уровень!", "Level up!")}</div>
            <div style={{ margin: "12px auto 6px", width: 96, height: 96, display: "grid", placeItems: "center", borderRadius: "50%", background: "linear-gradient(145deg,#ffd75e,#e0a21c)", border: "4px solid #fff", color: "#3a2705", fontSize: 44, fontWeight: 900, boxShadow: "0 10px 24px rgba(200,140,20,.4)" }}>{unlockItem.level}</div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#3a2705" }}>
              {L(`Уровень ${unlockItem.level}`, `Level ${unlockItem.level}`)} · {levelNames[Math.min(unlockItem.level - 1, levelNames.length - 1)]}
            </div>
            <div style={{ margin: "12px 0 0", padding: "10px 12px", borderRadius: 14, background: "#fff", fontSize: 13, fontWeight: 800, color: "#3a2705" }}>
              {L(`Награда: +${levelCoins(unlockItem.level)} монет`, `Reward: +${levelCoins(unlockItem.level)} coins`)}
              {LEVEL_ITEMS[unlockItem.level] && (() => {
                const gift = LEVEL_ITEMS[unlockItem.level];
                const data = (gift.kind === "frames" ? FRAMES : SKINS).find((entry) => entry.id === gift.id);
                return (
                  <div style={{ marginTop: 6, color: "#315da8" }}>
                    {gift.kind === "frames" ? "🖼️ " : "👟 "}{L("Новый предмет:", "New item:")} {data ? data.name[lang === "ru" ? 0 : 1] : ""}
                  </div>
                );
              })()}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Отлично!", "Great!")}
            </button>
          </div>
        </div>
      )}
      {showUnlock && unlockItem && unlockKind === "golden" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.68)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(290px, 100%)", textAlign: "center", animation: "wiw-pop .5s ease-out" }}>
            <div style={{ color: "#fff", fontSize: 18, fontWeight: 800 }}>
              {unlockExtra === "2" ? L("💎 Карточка стала алмазной!", "💎 Card turned diamond!") : L("🥇 Карточка стала золотой!", "🥇 Card turned golden!")}
            </div>
            <div style={{ margin: "4px 0 16px", color: "#ffffffb8", fontSize: 12 }}>
              {L(`Получена ${unlockExtra === "2" ? DIAMOND_AT : GOLD_AT} раз`, `Earned ${unlockExtra === "2" ? DIAMOND_AT : GOLD_AT} times`)}
            </div>
            <div style={{ textAlign: "left" }}>{renderGoalCard(unlockItem, unlockExtra === "2" ? Math.max(DIAMOND_AT, goalCounts[unlockItem.steps] || 0) : Math.min(DIAMOND_AT - 1, Math.max(GOLD_AT, goalCounts[unlockItem.steps] || 0)))}</div>
            <div style={{ margin: "14px 0 0", color: "#ffd75e", fontSize: 14, fontWeight: 800 }}>
              {L(`Награда: +${TIER_REWARDS[Number(unlockExtra)] || 0} монет`, `Reward: +${TIER_REWARDS[Number(unlockExtra)] || 0} coins`)}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 14, padding: "13px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>
              {L("Здорово!", "Awesome!")}
            </button>
          </div>
        </div>
      )}
      {showUnlock && unlockItem && unlockKind === "nft" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.7)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(300px, 100%)", padding: "20px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#2a1f6b,#5b3fa8)", color: "#fff", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.4)" }}>
            <div style={{ fontSize: 18, fontWeight: 800 }}>{L("Карта теперь твоя!", "The card is yours!")}</div>
            <div style={{ margin: "12px auto 0", width: 190 }}><NftArt card={unlockItem} owned={NFT_SHARES} size={190} /></div>
            <div style={{ marginTop: 10, fontSize: 12, lineHeight: 1.5, color: "rgba(255,255,255,.8)" }}>
              {L("Она приносит монеты каждый день. Собери весь набор редкости — получишь бонус к доходу.", "It pays coins every day. Collect the whole rarity set for an income bonus.")}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 14, padding: "12px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Отлично", "Great")}
            </button>
          </div>
        </div>
      )}
      {showUnlock && unlockItem && unlockKind === "freeze" && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.66)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(290px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "linear-gradient(160deg,#eaf5ff,#f3f0ff)", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.35)" }}>
            <div style={{ fontSize: 64 }}>❄️</div>
            <div style={{ marginTop: 4, fontSize: 18, fontWeight: 800, color: "#1d2735" }}>{L("Серия сохранена!", "Streak saved!")}</div>
            <div style={{ marginTop: 6, fontSize: 12, lineHeight: 1.5, color: "#6b7a90" }}>
              {L("Вчера ты не дошёл до цели — заморозка спасла твою серию. Осталось заморозок:", "You missed yesterday's goal — a freeze saved your streak. Freezes left:")} {freezes}
            </div>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Понятно", "Got it")}
            </button>
          </div>
        </div>
      )}
      {journeyOpen && (
        <div style={{ position: "fixed", inset: 0, zIndex: 70, display: "flex", flexDirection: "column", background: "#f5f7fb" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "calc(env(safe-area-inset-top, 0px) + 14px) 18px 12px", background: "#fff", borderBottom: "1px solid #e9edf2" }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: "#1d2735" }}>{L("Путешествие по миру", "Around the world")}</div>
              <div style={{ marginTop: 2, fontSize: 10, color: "#8d98a7" }}>
                {lifetimeSteps.toLocaleString(locale)} {L("шагов", "steps")} · {(lifetimeSteps * 0.00072).toFixed(0)} {L("км", "km")} · {reachedIdx}/{JOURNEY.length - 1} {L("городов", "cities")}
              </div>
            </div>
            <button onClick={() => setJourneyOpen(false)} aria-label={L("Закрыть", "Close")} style={{ width: 36, height: 36, border: 0, borderRadius: 12, background: "#eef1f6", color: "#52607a", fontSize: 18, cursor: "pointer" }}>✕</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px calc(env(safe-area-inset-bottom, 0px) + 24px)" }}>
            {(() => {
              const worldPercent = Math.min(100, (lifetimeSteps / JOURNEY[JOURNEY.length - 1].steps) * 100);
              const here = JOURNEY[reachedIdx];
              // чем больше вырос птенец, тем выше полоса земли: он не закрывает собой здания
              const groundUp = [0, 0, 10, 24, 48][Math.max(1, petStage)] || 0;
              const scene = JOURNEY_SCENE[here.id] || ["#6c91da", "#e6efff", "#315da8"];
              const petX = 2 + Math.min(100, Math.max(0, journeyFinished ? 100 : legPercent)) * (here.id === "odesa" || here.id === "paris" ? 0.38 : 0.5);   // там, где справа на земле якорь или круассан, птенец останавливается раньше
              return (
                <div style={{ marginBottom: 16 }}>
                  <CityBanner stop={here} petStage={petStage} petOutfit={petOutfit} petX={petX}>
                    <div style={{ position: "absolute", left: 16, top: 14, right: 16, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,.45)" }}>
                      <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: 1, opacity: 0.9 }}>{L("ТЫ СЕЙЧАС ЗДЕСЬ", "YOU ARE HERE")}</div>
                      <div style={{ marginTop: 4, fontSize: 24, fontWeight: 800, lineHeight: 1.15 }}>{JOURNEY_INFO[here.id].flag} {here.id === "finish" ? L("Одесса, финиш!", "Odesa, finish!") : here.name[lang === "ru" ? 0 : 1]}</div>
                      <div style={{ marginTop: 3, fontSize: 12, opacity: 0.95 }}>
                        {journeyFinished ? L("Кругосветка завершена!", "Journey complete!") : L(`Дальше: ${nextStop.name[0]}`, `Next: ${nextStop.name[1]}`)}
                      </div>
                    </div>
                  </CityBanner>
                  <div style={{ marginTop: 10, padding: "12px 14px", borderRadius: 20, background: "#fff", border: "1px solid #e9edf2" }}>
                    {!journeyFinished && (
                      <>
                        <div style={{ height: 10, borderRadius: 10, background: "#e6e9f0", overflow: "hidden" }}>
                          <div style={{ width: `${legPercent}%`, height: "100%", borderRadius: 10, background: "linear-gradient(90deg,#5b8ee6,#c9f25c)" }} />
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 5, fontSize: 10, color: "#6b7a90" }}>
                          <span>{legPercent}%</span>
                          <span>{L(`ещё ${stepsToNext.toLocaleString(locale)} шагов · ≈ ${(stepsToNext * 0.00072).toFixed(0)} км`, `${stepsToNext.toLocaleString(locale)} steps · ≈ ${(stepsToNext * 0.00072).toFixed(0)} km to go`)}</span>
                        </div>
                      </>
                    )}
                    <div style={{ marginTop: journeyFinished ? 0 : 10, fontSize: 11, color: "#44546b" }}>
                      🌍 {L("Весь маршрут", "Whole route")}: {worldPercent.toFixed(1)}%
                      <div style={{ marginTop: 5, display: "flex", gap: 3 }}>
                        {JOURNEY.map((stop, i) => (
                          <span key={stop.id} style={{ flex: 1, height: 6, borderRadius: 3, background: i <= reachedIdx ? "#4fc36d" : "#e1e6ee" }} />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}
            {JOURNEY.map((stop, index) => {
              const visited = index <= reachedIdx;
              const current = index === reachedIdx + 1;
              const far = !visited && !current;
              const info = JOURNEY_INFO[stop.id];
              const regionIdx = journeyRegionOf(index);
              const region = JOURNEY_REGIONS[regionIdx];
              const startsRegion = index === 0 || journeyRegionOf(index - 1) !== regionIdx;
              const regionCities = JOURNEY.map((item, i) => i).filter((i) => journeyRegionOf(i) === regionIdx);
              const regionDone = regionCities.filter((i) => i <= reachedIdx).length;
              const open = journeyCity === stop.id;
              return (
                <div key={stop.id}>
                  {startsRegion && (
                    <div style={{ display: "flex", alignItems: "center", gap: 8, margin: index === 0 ? "0 2px 8px" : "16px 2px 8px" }}>
                      <span style={{ width: 28, height: 28, display: "grid", placeItems: "center", borderRadius: 10, background: `linear-gradient(135deg,${region.from_c},${region.to_c})`, fontSize: 15 }}>{region.emoji}</span>
                      <b style={{ flex: 1, fontSize: 13, color: "#1d2735" }}>{region.name[lang === "ru" ? 0 : 1]}</b>
                      <span style={{ fontSize: 10, fontWeight: 800, color: regionDone === regionCities.length ? "#3c9a5a" : "#8d98a7" }}>{regionDone}/{regionCities.length}</span>
                    </div>
                  )}
                  <div
                    role="button"
                    onClick={() => visited && setCityView(stop.id)}
                    style={{ display: "flex", gap: 12, alignItems: "center", margin: "0 0 8px", padding: 12, borderRadius: 20, cursor: visited ? "pointer" : "default", boxSizing: "border-box", background: visited ? `linear-gradient(135deg,${region.from_c}22,${region.to_c}33)` : current ? "#fff8e1" : "#fff", border: current ? "2px solid #f0b42a" : visited ? `1px solid ${region.from_c}66` : "1px solid #e9edf2" }}
                  >
                    <span style={{ flex: "none", width: 52, height: 52, display: "grid", placeItems: "center", borderRadius: 17, background: visited ? `linear-gradient(135deg,${region.from_c},${region.to_c})` : current ? "#ffe9a8" : "#eef1f6", fontSize: far ? 22 : 28, boxShadow: visited ? "0 5px 12px rgba(40,60,120,.22)" : "none" }}>
                      {far ? "❓" : stop.emoji}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                        <b style={{ fontSize: 14, color: far ? "#9aa5b5" : "#1d2735" }}>{info.flag} {stop.name[lang === "ru" ? 0 : 1]}</b>
                        {visited && index > 0 && <span style={{ padding: "2px 7px", borderRadius: 8, background: "#e0f6e6", color: "#2f8a4c", fontSize: 9, fontWeight: 800 }}>✓ {L("был", "visited")}</span>}
                        {current && <span style={{ padding: "2px 7px", borderRadius: 8, background: "#ffe9a8", color: "#8a6a10", fontSize: 9, fontWeight: 800 }}>{L("впереди", "next")}</span>}
                      </div>
                      <div style={{ marginTop: 3, fontSize: 10, color: "#8d98a7" }}>
                        {index === 0 ? L("Старт маршрута", "Route start") : `${stop.steps.toLocaleString(locale)} ${L("шагов", "steps")} · ${visited ? L("получено", "got") : L("награда", "reward")} +${stop.coins} ${L("мон.", "coins")}`}
                      </div>
                      {current && (
                        <div style={{ marginTop: 7 }}>
                          <div style={{ height: 6, borderRadius: 6, background: "#ece3c4", overflow: "hidden" }}>
                            <div style={{ width: `${legPercent}%`, height: "100%", background: "linear-gradient(90deg,#f0b42a,#4fc36d)" }} />
                          </div>
                          <div style={{ marginTop: 4, fontSize: 10, color: "#6b7a90" }}>{L(`Осталось ${stepsToNext.toLocaleString(locale)} шагов (≈ ${(stepsToNext * 0.00072).toFixed(0)} км)`, `${stepsToNext.toLocaleString(locale)} steps left (≈ ${(stepsToNext * 0.00072).toFixed(0)} km)`)}</div>
                        </div>
                      )}
                      {visited && <div style={{ marginTop: 4, fontSize: 11, fontWeight: 700, color: "#44546b" }}>{JOURNEY_SOUVENIRS[stop.id][0]} {L(JOURNEY_SOUVENIRS[stop.id][1], JOURNEY_SOUVENIRS[stop.id][2])}</div>}
                      {visited && (
                        <div style={{ marginTop: 6, fontSize: 11, lineHeight: 1.45, color: "#44546b", display: open ? "block" : "-webkit-box", WebkitLineClamp: open ? "unset" : 1, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                          💡 {info.fact[lang === "ru" ? 0 : 1]}
                        </div>
                      )}
                      {far && <div style={{ marginTop: 4, fontSize: 10, color: "#aab3c0" }}>🔒 {L("Что тут интересного — узнаешь, когда дойдёшь", "Walk here to find out what's special")}</div>}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
      {showUnlock && unlockItem && ["titles", "frames", "skins"].includes(unlockKind) && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.66)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(290px, 100%)", padding: "22px 18px 18px", borderRadius: 26, background: "#fff", textAlign: "center", animation: "wiw-pop .5s ease-out", boxShadow: "0 24px 50px rgba(0,0,0,.35)" }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#1d2735" }}>
              🎉 {unlockKind === "titles" ? L("Новый титул!", "New title!") : unlockKind === "frames" ? L("Новая рамка!", "New frame!") : L("Новая обувь!", "New shoes!")}
            </div>
            <div style={{ display: "grid", placeItems: "center", height: 112, margin: "10px 0 4px" }}>
              {unlockKind === "titles" && <TitleBadge id={unlockItem.id} size={96} />}
              {unlockKind === "frames" && (
                <span style={{ position: "relative", display: "block", width: 70, height: 70 }}>
                  <span style={{ width: 70, height: 70, display: "grid", placeItems: "center", borderRadius: 22, background: "#dbe8ff", backgroundImage: avatar ? `url(${avatar})` : "none", backgroundSize: "cover", backgroundPosition: "center", color: "#213c73", fontSize: 28, fontWeight: 800, ...unlockItem.style }}>
                    {!avatar && profileName.trim().slice(0, 1).toUpperCase()}
                  </span>
                  <FrameArt art={unlockItem.art} />
                </span>
              )}
              {unlockKind === "skins" && (
                <span style={{ width: 92, height: 92, display: "grid", placeItems: "center", borderRadius: 26, background: "linear-gradient(145deg,#dff3e8,#b8e7d3)" }}>
                  <img src="/cards/winged-mint.png" alt="" style={{ width: 74, height: 60, objectFit: "contain", filter: unlockItem.filter }} />
                </span>
              )}
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: "#315da8" }}>{unlockItem.name[lang === "ru" ? 0 : 1]}</div>
            <div style={{ marginTop: 4, fontSize: 11, color: "#8d98a7" }}>{L("Награда открыта — её можно надеть в коллекции", "Reward unlocked — you can equip it in the collection")}</div>
            <button onClick={() => { equipItem(unlockKind, unlockItem.id); setNewUnlocks((queue) => queue.slice(1)); }} style={{ width: "100%", marginTop: 16, padding: "12px 10px", border: 0, borderRadius: 14, background: "#315da8", color: "#fff", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("Надеть", "Equip")}
            </button>
            <button onClick={() => setNewUnlocks((queue) => queue.slice(1))} style={{ width: "100%", marginTop: 6, padding: "10px", border: 0, borderRadius: 14, background: "transparent", color: "#8d98a7", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {L("Позже", "Later")}
            </button>
          </div>
        </div>
      )}
      {showCard && (
        <div style={{ position: "fixed", inset: 0, zIndex: 80, display: "grid", placeItems: "center", padding: 24, background: "rgba(12,22,50,.66)", backdropFilter: "blur(3px)" }}>
          <div style={{ width: "min(290px, 100%)", textAlign: "center", animation: "wiw-pop .5s ease-out" }}>
            <div style={{ color: "#fff", fontSize: 18, fontWeight: 800 }}>🎉 {L("Новая карточка!", "New card!")}</div>
            <div style={{ margin: "4px 0 16px", color: "#ffffffb8", fontSize: 12 }}>
              {L(`Ты прошёл ${popupCard.steps.toLocaleString(locale)} шагов`, `You walked ${popupCard.steps.toLocaleString(locale)} steps`)}
            </div>
            {extraCards > 0 && (
              <div style={{ margin: "-8px 0 12px", color: "#ffd75e", fontSize: 12, fontWeight: 800 }}>
                {L(`И ещё карточек: ${extraCards}`, `And ${extraCards} more cards`)}
              </div>
            )}
            <div style={{ textAlign: "left" }}>{renderGoalCard(popupCard, goalCounts[popupCard.steps] || 1)}</div>
            <button onClick={() => dismissCard(true)} style={{ width: "100%", marginTop: 16, padding: "13px 10px", border: 0, borderRadius: 14, background: "#c9f25c", color: "#14214d", fontSize: 13, fontWeight: 800, cursor: "pointer" }}>
              {L("В коллекцию", "To collection")}
            </button>
            <button onClick={() => dismissCard(false)} style={{ width: "100%", marginTop: 8, padding: "11px 10px", border: 0, borderRadius: 14, background: "transparent", color: "#ffffffc7", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
              {L("Закрыть", "Close")}
            </button>
          </div>
        </div>
      )}
      <SeasonParticles season={season} />
      <IntroSplash lang={lang} onChirp={() => playPetSound(3)} />
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark winged-brand" style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 42, height: 42, padding: 4, boxSizing: "border-box", overflow: "hidden" }}>
            <WingedLogo style={{ width: "100%", height: "100%", objectFit: "contain", objectPosition: "center", display: "block" }} />
          </span>
          <span>World in Walk</span>
        </div>
        <div className="online-dot">
          <span /> {L("синхронизировано", "synced")}
        </div>
      </header>

      <main>
        {active === "home" && home}
        {active === "stats" && statsPage}
        {active === "rewards" && rewards}
        {active === "books" && books}
        {active === "top" && topPage}
        {active === "profile" && profile}
      </main>

      {notice && (
        <div className="toast">
          <Icon name="check" size={17} />
          {notice}
        </div>
      )}

      <nav className="bottom-nav" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
        {[
          ["home", L("Сегодня", "Today"), "home"],
          ["stats", L("Статистика", "Stats"), "chart"],
          ["rewards", L("Маркет", "Market"), "market"],
          ["top", L("Топ", "Top"), "trophy"],
          ["books", L("Коллекция", "Collection"), "book"],
          ["profile", L("Профиль", "Profile"), "user"],
        ].map(([id, label, icon]) => (
          <button className={active === id ? "active" : ""} key={id} onClick={() => setActive(id)}>
            <Icon name={icon} size={21} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
    </SkinContext.Provider>
  );
                                                }

