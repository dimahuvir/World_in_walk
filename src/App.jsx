import { useEffect, useMemo, useRef, useState } from "react";
import "./styles.css";
import WeekChart from "./components/WeekChart";
import LevelCard from "./components/LevelCard";

const WEEK_DAYS = {
  ru: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

const paths = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  chart: <><path d="M4 19V5M4 19h17m-14-4 3-4 3 2 5-7"/></>,
  gift: <><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8H8.5a2.5 2.5 0 1 1 2.5-2.5V8Zm0 0h3.5a2.5 2.5 0 1 0-2.5-2.5V8Z"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  flame: <path d="M12 22c4.5 0 7-3.2 7-7.1 0-3.2-2-5.5-4.8-7.9.2 2.2-.5 3.5-1.7 4.4.2-4.2-2.6-7.5-5.2-8.4.4 3.2-2.3 5.3-2.3 9.2C5 18.8 7.8 22 12 22Z"/>,
  shoe: <><path d="M4 17c3.4 0 4.8-1.2 6.7-4.6l1.1-2c.7-1.2 2.4-1.6 3.6-.8l5.5 3.6c1.4.9.7 3.8-1 3.8H4.8A1.8 1.8 0 0 1 4 17Z"/><path d="m11 11.5 3 1.5M8.8 14l2.6 1.5"/></>,
  feet: <><path d="M8.5 4.5c1.2 2.6 1.1 5.5-.2 8.1-.9 1.8-2.7 2.8-4 1.8-1.4-1-.9-3 .1-4.8C5.7 7.3 6 5.4 5.3 3.8c-.4-1.1.3-2.1 1.4-2.1 1 0 1.4 1.3 1.8 2.8Z"/><path d="M16.3 5.8c.8 2.8.2 5.6-1.8 7.7-1.3 1.3-3.3 1.6-4.1.2-.8-1.5.4-3.1 1.6-4.5 1.7-2 2.2-3.8 1.8-5.5-.2-1.2.8-2 1.8-1.6.8.3.6 1.9.7 3.7Z"/></>,
  route: <><circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 17c3-1 2-4 4-5s3 1 4-4"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m15 9-3 3"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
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

function WingedLogo({ walking = false, className = "", style }) {
  return <img className={`winged-logo ${walking ? "walking" : ""} ${className}`} style={style} src="/cards/winged-mint.png" alt="Winged sandals" />;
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

function CoinWW() {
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
    <div className="coin-ww" aria-label="WW coin" style={{ width: 80, height: 80, border: 0, borderRadius: "50%", background: "none", boxShadow: "none", overflow: "visible", filter: "drop-shadow(0 6px 6px rgba(5,14,40,.45))" }}>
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

function localDay() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export default function App() {
  const [active, setActive] = useState("home");
  const [steps, setSteps] = useState(() => {
    if (localStorage.getItem("wiw_progress_version") !== "2") {
      ["wiw_steps", "wiw_coins", "wiw_sensor_ready"].forEach((key) => localStorage.removeItem(key));
      localStorage.setItem("wiw_progress_version", "2");
      return 0;
    }
    return Number(localStorage.getItem("wiw_steps")) || 0;
  });

  const [goal, setGoal] = useState(() => Number(localStorage.getItem("wiw_goal")) || 12000);
  const [coins, setCoins] = useState(() => Number(localStorage.getItem("wiw_coins")) || 0);
  const [notice, setNotice] = useState("");
  const [sensorState, setSensorState] = useState("ready");
  const [lang, setLang] = useState(() => localStorage.getItem("wiw_lang") || "ru");
  const [profileName, setProfileName] = useState(() => localStorage.getItem("wiw_name") || "Куп Гокуп");
  const [avatar, setAvatar] = useState(() => localStorage.getItem("wiw_avatar") || "");
  const [profileMenu, setProfileMenu] = useState(false);
  const [resetArmed, setResetArmed] = useState(false);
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

  const lastSensorSteps = useRef(0);
  const sensorActiveRef = useRef(false);
  const coinRemainder = useRef(Number(localStorage.getItem("wiw_coin_remainder")) || 0);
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
  useEffect(() => localStorage.setItem("wiw_coupons", JSON.stringify(coupons)), [coupons]);
  useEffect(() => localStorage.setItem("wiw_bonus_xp", bonusXp), [bonusXp]);
  useEffect(() => localStorage.setItem("wiw_wheel_date", wheelDate), [wheelDate]);
  useEffect(() => localStorage.setItem("wiw_goal_cards", JSON.stringify(claimedGoals)), [claimedGoals]);

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2600);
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
      delta = savedDay ? live : 0;
      setSteps(live);
      if (!savedDay) coinRemainder.current = live % 100;
    }
    localStorage.setItem("wiw_sensor_day", day);
    localStorage.setItem("wiw_sensor_last", String(live));
    lastSensorSteps.current = live;
    if (delta > 0) {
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
      const currentMeasurement = await WorldStepCounter.getMeasurement();
      applySensorTotal(currentMeasurement.numberOfSteps);
      await WorldStepCounter.removeAllListeners();
      await WorldStepCounter.addListener("measurement", (measurement) => applySensorTotal(measurement.numberOfSteps));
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
    const onVisible = () => {
      if (document.visibilityState === "visible") startSensor(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    // Подстраховка: раз в секунду сверяемся с датчиком, чтобы ни один шаг не потерялся
    const poll = window.setInterval(async () => {
      if (!sensorActiveRef.current || document.visibilityState !== "visible") return;
      try {
        const { WorldStepCounter } = await import("@world-in-walk/step-counter");
        const measurement = await WorldStepCounter.getMeasurement();
        applySensorTotal(measurement.numberOfSteps);
      } catch (error) {
        /* ничего: следующая проверка через секунду */
      }
    }, 1000);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(poll);
    };
  }, []);

  const progress = Math.min(100, (steps / goal) * 100);
  const xp = Math.floor(steps / 10) + bonusXp;
  const level = 1 + Math.floor(xp / 500);
  const levelNames = lang === "ru"
    ? ["Новичок", "Исследователь", "Следопыт", "Покоритель", "Марафонец"]
    : ["Starter", "Explorer", "Trailblazer", "Conqueror", "Marathoner"];
  const levelName = levelNames[Math.min(level - 1, levelNames.length - 1)];
  const levelProgress = Math.min(100, Math.round(((xp % 500) / 500) * 100));
  const goalOptions = [1000, 3000, 5000, 8000, 10000, 12000, 20000];

  const goalCards = [
    { steps: 1000, title: L("Первый шаг", "First Step"), subtitle: L("Карта начала пути", "The beginning of the journey"), tone: "mint", asset: "/cards/winged-mint.png" },
    { steps: 3000, title: L("Городской ходок", "City Walker"), subtitle: L("Карта ритма города", "The city rhythm card"), tone: "blue", asset: "/cards/winged-blue.png" },
    { steps: 5000, title: L("Следопыт", "Trail Seeker"), subtitle: L("Карта уверенного маршрута", "The confident route card"), tone: "orange", asset: "/cards/winged-orange.png" },
    { steps: 8000, title: L("Покоритель дня", "Day Conqueror"), subtitle: L("Карта большой цели", "The big goal card"), tone: "purple", asset: "/cards/winged-purple.png" },
    { steps: 10000, title: L("Марафонец", "Marathoner"), subtitle: L("Карта десяти тысяч шагов", "The ten-thousand-step card"), tone: "gold", asset: "/cards/winged-orange.png", assetClass: "gold-wings" },
    { steps: 12000, title: L("Мастер движения", "Movement Master"), subtitle: L("Карта выносливости", "The endurance card"), tone: "teal", asset: "/cards/winged-blue.png", assetClass: "teal-wings" },
    { steps: 20000, title: "MAX", subtitle: L("Легендарная карта", "The legendary card"), tone: "red", asset: "/cards/winged-orange.png", assetClass: "red-wings" },
  ];

  useEffect(() => {
    const unlocked = goalCards.filter((card) => steps >= card.steps && !claimedGoals.includes(card.steps));
    if (unlocked.length) {
      setClaimedGoals((items) => [...items, ...unlocked.map((card) => card.steps)]);
      showNotice(L(`Новая карточка: ${unlocked[0].title}`, `New card: ${unlocked[0].title}`));
    }
  }, [steps]);

  const goalLabel = goal >= 20000 ? "MAX" : goal.toLocaleString(locale);
  const cycleGoal = () => {
    const index = goalOptions.indexOf(goal);
    setGoal(goalOptions[(index + 1) % goalOptions.length]);
  };

  const distance = (steps * 0.00072).toFixed(1);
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
    { label: L("+1 монета", "+1 coin"), type: "coins", value: 1 },
    { label: "0", type: "nothing", value: 0 },
    { label: L("−10 монет", "−10 coins"), type: "coins", value: -10 },
    { label: L("−100 шагов", "−100 steps"), type: "steps", value: -100 },
    { label: L("+2 XP", "+2 XP"), type: "xp", value: 2 },
    { label: L("−1000 шагов", "−1000 steps"), type: "steps", value: -1000 },
    { label: L("+2 монеты", "+2 coins"), type: "coins", value: 2 },
    { label: L("Купон", "Coupon"), type: "coupon", value: 0 },
    { label: "0", type: "nothing", value: 0 },
    { label: L("−100 шагов", "−100 steps"), type: "steps", value: -100 },
  ];
  const wheelFaces = [
    ["+1", L("мон.", "coin")],
    ["0"],
    ["−10", L("мон.", "coins")],
    ["−100", L("шаг", "steps")],
    ["+2", "XP"],
    ["−1000", L("шаг", "steps")],
    ["+2", L("мон.", "coins")],
    [L("Купон", "Coupon")],
    ["0"],
    ["−100", L("шаг", "steps")],
  ];
  const wheelColors = ["#ef9a72", "#7ca5e5", "#e8b44e", "#e56f6f", "#a98be0", "#6cc3a5", "#a9d95c", "#ef9a72", "#7ca5e5", "#e8b44e"];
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

    setWheelSpinning(true);

    const index = Math.floor(Math.random() * wheelPrizes.length);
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

    window.setTimeout(() => {
      if (prize.type === "coins") {
        setCoins((value) => Math.max(0, value + prize.value));
      }

      if (prize.type === "steps") {
        setSteps((value) => Math.max(0, value + prize.value));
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

      setWheelMessage(prize.label);
      setWheelSpinning(false);
    }, 4500);
  };


  const fortuneCard = (
    <>
      <div className="section-heading compact">
        <h3>{L("Колесо фортуны", "Fortune wheel")}</h3>
      </div>
      <div className="fortune-card" style={{ gap: 12 }}>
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
                        <text x="186" y="100" dominantBaseline="central" fontSize="19">{face[0]}</text>
                      ) : (
                        <>
                          <text x="186" y="90" dominantBaseline="central" fontSize="20">{face[0]}</text>
                          <text x="186" y="110" dominantBaseline="central" fontSize="15">{face[1]}</text>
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
        <div className="fortune-copy" style={{ flex: "1 1 0", minWidth: 0 }}>
          <b>{wheelAvailable ? L("Бесплатный прокрут", "Free spin") : L("Дополнительный прокрут", "Extra spin")}</b>
          <small>
            {wheelAvailable
              ? L("Один прокрут в день. Дополнительные — за 5 монет.", "One spin per day. Extra spins cost 5 coins.")
              : L("Шанс выигрыша — 40%. Каждый дополнительный прокрут стоит 5 монет.", "Win chance is 40%. Each extra spin costs 5 coins.")}
          </small>
          <button onClick={spinWheel} disabled={!canSpinWheel || wheelSpinning} style={{ minWidth: 0, width: "100%", maxWidth: "100%", boxSizing: "border-box", justifyContent: "center", padding: "9px 6px", gap: 4, fontSize: 11, whiteSpace: "nowrap" }}>
            <Icon name="wheel" size={15} />{" "}
            {wheelSpinning
              ? L("Крутится...", "Spinning...")
              : wheelAvailable
                ? L("Крутить бесплатно", "Free spin")
                : <><span>{L("Играть за 5", "Play for 5")}</span><span className="coin-symbol">WW</span></>}
          </button>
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
const home = (
    <>
      <section className="hero-card">
        <div className="hero-top">
          <div>
            <p className="eyebrow">{new Date().toLocaleDateString(lang === "ru" ? "ru-RU" : "en-US", { weekday: "long", day: "numeric", month: "long" }).toUpperCase()}</p>
            <h2>{sloganFor(steps, lang)}</h2>
          </div>
          <button
            className="round-button profile-hero-avatar"
            onClick={() => setActive("profile")}
            aria-label={L("Открыть профиль", "Open profile")}
            style={avatar ? { backgroundImage: `url(${avatar})` } : {}}
          >
            {!avatar && profileName.trim().slice(0, 1).toUpperCase()}
          </button>
          <span className="hero-level-label">{L(`Уровень ${level}`, `Level ${level}`)}</span>
        </div>
        <div className="hero-main">
          <ProgressRing progress={progress} lang={lang} walking={walking} />
          <div className="hero-number">
            <span>{steps.toLocaleString(locale)}</span>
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

      {fortuneCard}

      <LevelCard xp={xp} level={level} levelProgress={levelProgress} lang={lang} />

      <div className={`sensor-banner ${sensorState}`}>
        <span className="sensor-dot" />
        <span>{sensorLabel}</span>
        {sensorState === "denied" && (
          <button className="permission-button" onClick={openPermissionSettings}>
            {L("Открыть настройки", "Open settings")}
          </button>
        )}
      </div>

      <div className="stat-grid">
        {stats.map((item) => (
          <div className={`stat-card ${walking ? "motion" : ""}`} key={item.label}>
            <div className={`stat-icon ${item.tone}`} style={{ width: 40, height: 38, borderRadius: 14, marginBottom: 9, flex: "none" }}>
              {item.icon === "feet" ? <WingedLogo walking={walking} className="stat-winged-logo" /> : <Icon name={item.icon} size={19} />}
            </div>
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <section className="section-heading">
        <div>
          <p className="eyebrow">{L("ПРОГРЕСС", "PROGRESS")}</p>
          <h3>{L("Твоя активность", "Your activity")}</h3>
        </div>
        <button className="link-button" onClick={() => setActive("stats")}>
          {L("Вся статистика", "View all stats")} <span>→</span>
        </button>
      </section>

      <div className="streak-card">
        <div className="streak-icon">
          <Icon name="flame" size={25} />
        </div>
        <div>
          <strong>{steps > 0 ? L("Активность началась", "Activity started") : L("Начни первый день", "Start your first day")}</strong>
          <p>
            {steps > 0
              ? L("Продолжай ходить — прогресс сохраняется", "Keep walking — your progress is saved")
              : L("Каждый шаг будет записан здесь", "Every step will be recorded here")}
          </p>
        </div>
        <span className="streak-badge">+{coins}</span>
      </div>

      <section className="section-heading compact">
        <h3>{L("Напоминание", "Reminder")}</h3>
      </section>
      <div className="reminder-card">
        <Icon name="bell" size={20} />
        <div>
          <b>{L("Время напоминания", "Reminder time")}</b>
          <small>{L("Можно изменить в профиле", "Change it in Profile")}</small>
        </div>
        <strong>{reminderTime}</strong>
      </div>
    </>
  );

  const statsPage = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("АНАЛИТИКА", "ANALYTICS")}</p>
        <h2>{L("Статистика", "Statistics")}</h2>
        <p>{L("Смотри, как меняется твоя активность", "See how your activity changes")}</p>
      </div>
      <WeekChart data={WEEK_DAYS[lang === "ru" ? "ru" : "en"].map((day) => ({ day, steps: 0 }))} today={steps} lang={lang} goal={goalLabel} />
      <div className="insight-card">
        <span className="insight-mark">✦</span>
        <div>
          <strong>{L("Ты на правильном пути", "You are on the right track")}</strong>
          <p>{L("Здесь появится твоя статистика после первых шагов.", "Your weekly statistics will appear after your first steps.")}</p>
        </div>
      </div>
      <div className="detail-list">
        <div>
          <span>{L("Сегодня", "Today")}</span>
          <b>{steps.toLocaleString(locale)} {L("шагов", "steps")}</b>
        </div>
        <div>
          <span>{L("Расстояние", "Distance")}</span>
          <b>{distance} {L("км", "km")}</b>
        </div>
        <div>
          <span>{L("Монеты за сегодня", "Coins today")}</span>
          <b>{coins}</b>
        </div>
      </div>
    </>
  );

  const rewards = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("МОТИВАЦИЯ", "MOTIVATION")}</p>
        <h2>{L("Награды", "Rewards")}</h2>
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
        <h3>{L("Магазин", "Store")}</h3>
      </div>
      <div className="reward-grid">
        <button onClick={() => buyCoupon(L("Кофе", "Coffee"), 100)}>
          <span className="reward-emoji">☕</span>
          <b>{L("Кофе", "Coffee")}</b>
          <small>100 {L("монет", "coins")}</small>
          <em>{L("Получить купон", "Get coupon")}</em>
        </button>
        <button onClick={() => buyCoupon(L("Музыка", "Music"), 300)}>
          <span className="reward-emoji">🎧</span>
          <b>{L("Музыка", "Music")}</b>
          <small>300 {L("монет", "coins")}</small>
          <em>{L("Получить купон", "Get coupon")}</em>
        </button>
        <button onClick={() => buyCoupon(L("Эко-бонус", "Eco bonus"), 500)}>
          <span className="reward-emoji">🌿</span>
          <b>{L("Эко-бонус", "Eco bonus")}</b>
          <small>500 {L("монет", "coins")}</small>
          <em>{L("Получить купон", "Get coupon")}</em>
        </button>
      </div>

      <div className="section-heading compact">
        <h3>{L("Мои купоны", "My coupons")}</h3>
      </div>
      <div className="coupon-tabs">
        <button className={couponFilter === "all" ? "active" : ""} onClick={() => setCouponFilter("all")}>
          {L("Все", "All")} ({coupons.length})
        </button>
        <button className={couponFilter === "unused" ? "active" : ""} onClick={() => setCouponFilter("unused")}>
          {L("Не использованы", "Unused")} ({coupons.filter((coupon) => coupon.status === "unused").length})
        </button>
        <button className={couponFilter === "used" ? "active" : ""} onClick={() => setCouponFilter("used")}>
          {L("Использованы", "Used")} ({coupons.filter((coupon) => coupon.status === "used").length})
        </button>
      </div>
      <div className="coupon-list">
        {filteredCoupons.length === 0 ? (
          <div className="empty-coupon">{L("Купонов пока нет", "No coupons yet")}</div>
        ) : (
          filteredCoupons.map((coupon) => (
            <div className={`coupon-card ${coupon.status}`} key={coupon.id}>
              <span className="coupon-icon">{coupon.status === "used" ? "✓" : "●"}</span>
              <div>
                <b>{coupon.title}</b>
                <small>
                  {coupon.status === "used" ? L("Использован", "Used") : L("Не использован", "Unused")} · {coupon.createdAt}
                </small>
              </div>
              {coupon.status === "unused" && (
                <button onClick={() => useCoupon(coupon.id)}>{L("Использовать", "Use")}</button>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );

  const books = (
    <>
      <div className="page-title">
        <p className="eyebrow">{L("КОЛЛЕКЦИЯ", "COLLECTION")}</p>
        <h2>{L("Карточки", "Cards")}</h2>
        <p>{L("За каждую выполненную цель ты получаешь новую медаль-карту", "Complete goals to collect a new medal card")}</p>
      </div>
      <div className="collection-grid">
        {goalCards
          .filter((card) => claimedGoals.includes(card.steps))
          .map((card) => (
            <article className={`goal-card ${card.tone}`} key={card.steps}>
              <div className="goal-card-top">
                <span className="goal-medal">WW</span>
                <span className="goal-card-steps">
                  {card.steps >= 20000 ? "MAX" : `${card.steps.toLocaleString(locale)} ${L("шагов", "steps")}`}
                </span>
              </div>
              <div className="goal-card-sneakers">
                <img className={`goal-footwear ${card.assetClass || ""}`} src={card.asset} alt={L("Крылатая обувь", "Winged footwear")} />
              </div>
              <h3>{card.title}</h3>
              <p>{card.subtitle}</p>
              <b>{L("Цель выполнена", "Goal completed")}</b>
            </article>
          ))}
        {claimedGoals.length === 0 && (
          <div className="empty-coupon">
            {L("Выполни первую цель — здесь появится твоя карточка", "Complete your first goal and your card will appear here")}
          </div>
        )}
      </div>
    </>
  );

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

  const profile = (
    <>
      <div className="profile-header" style={{ gap: 14 }}>
        <label style={{ position: "relative", flex: "none", cursor: "pointer" }} aria-label={L("Сменить фото", "Change photo")}>
          <div className="avatar" style={{ width: 72, height: 72, borderRadius: 24, fontSize: 28, boxShadow: "0 8px 18px rgba(49,93,168,.18)", ...(avatar ? { backgroundImage: `url(${avatar})` } : {}) }}>
            {!avatar && profileName.trim().slice(0, 1).toUpperCase()}
          </div>
          <span style={{ position: "absolute", right: -5, bottom: -5, width: 26, height: 26, display: "grid", placeItems: "center", borderRadius: "50%", background: "#315da8", color: "#fff", border: "2px solid #f5f7fb" }}>
            <Icon name="camera" size={13} />
          </span>
          <input type="file" accept="image/*" onChange={pickAvatar} style={{ display: "none" }} />
        </label>
        <div style={{ minWidth: 0 }}>
          <p className="eyebrow">{L("ТВОЙ ПРОФИЛЬ", "YOUR PROFILE")}</p>
          <h2 style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{profileName}</h2>
          <p>{L(`Уровень ${level} · ${levelName}`, `Level ${level} · ${levelName}`)}</p>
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
        <p>{L(`Ещё ${100 - levelProgress} XP до следующего уровня`, `${100 - levelProgress} XP to the next level`)}</p>
      </div>

      <p style={sectionTitle}>{L("Цели и напоминания", "Goals & reminders")}</p>
      <div className="settings-list" style={{ marginTop: 0 }}>
        <button onClick={cycleGoal}>
          <span className="settings-icon blue"><Icon name="target" /></span>
          <span>
            <b>{L("Цель шагов", "Daily step goal")}</b>
            <small>{goalLabel} {L("в день", "per day")}</small>
          </span>
          <strong>›</strong>
        </button>
        <label className="reminder-setting" style={{ borderBottom: 0 }}>
          <span className="settings-icon purple"><Icon name="bell" /></span>
          <span>
            <b>{L("Напоминания", "Reminders")}</b>
            <small>{L("Выбери удобное время", "Choose a convenient time")}</small>
          </span>
          <input type="time" value={reminderTime} onChange={(event) => setReminderTime(event.target.value)} />
        </label>
      </div>

      <p style={sectionTitle}>{L("Приложение", "App")}</p>
      <div className="settings-list" style={{ marginTop: 0 }}>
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

      <p style={sectionTitle}>{L("Данные", "Data")}</p>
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
      </div>
    </>
  );

  return (
    <div className="app-shell">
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
        {active === "profile" && profile}
      </main>

      {notice && (
        <div className="toast">
          <Icon name="check" size={17} />
          {notice}
        </div>
      )}

      <nav className="bottom-nav">
        {[
          ["home", L("Сегодня", "Today"), "home"],
          ["stats", L("Статистика", "Stats"), "chart"],
          ["rewards", L("Награды", "Rewards"), "gift"],
          ["books", L("Книги", "Books"), "book"],
          ["profile", L("Профиль", "Profile"), "user"],
        ].map(([id, label, icon]) => (
          <button className={active === id ? "active" : ""} key={id} onClick={() => setActive(id)}>
            <Icon name={icon} size={21} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
                                                }

