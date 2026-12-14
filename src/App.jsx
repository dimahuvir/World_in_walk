import { useEffect, useMemo, useState } from "react";
import "./styles.css";
import WeekChart from "./components/WeekChart";
import { CapacitorPedometer } from "@capgo/capacitor-pedometer";

const week = [
  { day: "Пн", steps: 8200 }, { day: "Вт", steps: 10400 }, { day: "Ср", steps: 7300 },
  { day: "Чт", steps: 12200 }, { day: "Пт", steps: 9800 }, { day: "Сб", steps: 15000 }, { day: "Вс", steps: 10000 },
];
const paths = {
  home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
  chart: <><path d="M4 19V5M4 19h17m-14-4 3-4 3 2 5-7"/></>,
  gift: <><rect x="3" y="8" width="18" height="13" rx="2"/><path d="M12 8v13M3 12h18M12 8H8.5a2.5 2.5 0 1 1 2.5-2.5V8Zm0 0h3.5a2.5 2.5 0 1 0-2.5-2.5V8Z"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
  flame: <path d="M12 22c4.5 0 7-3.2 7-7.1 0-3.2-2-5.5-4.8-7.9.2 2.2-.5 3.5-1.7 4.4.2-4.2-2.6-7.5-5.2-8.4.4 3.2-2.3 5.3-2.3 9.2C5 18.8 7.8 22 12 22Z"/>,
  shoe: <><path d="M4 17c3.4 0 4.8-1.2 6.7-4.6l1.1-2c.7-1.2 2.4-1.6 3.6-.8l5.5 3.6c1.4.9.7 3.8-1 3.8H4.8A1.8 1.8 0 0 1 4 17Z"/><path d="m11 11.5 3 1.5M8.8 14l2.6 1.5"/></>,
  target: <><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m15 9-3 3"/></>,
  plus: <><path d="M12 5v14M5 12h14"/></>,
  more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
};
function Icon({ name, size = 22 }) { return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>; }
function ProgressRing({ progress }) { const r = 92; const c = 2 * Math.PI * r; return <div className="ring-wrap"><svg className="progress-ring" viewBox="0 0 220 220"><circle className="ring-track" cx="110" cy="110" r={r}/><circle className="ring-value" cx="110" cy="110" r={r} strokeDasharray={c} strokeDashoffset={c - Math.min(progress, 100) / 100 * c}/></svg><div className="ring-content"><span className="ring-number">{Math.round(progress)}%</span><span className="ring-caption">цель дня</span></div></div>; }

export default function App() {
  const [active, setActive] = useState("home");
  const [steps, setSteps] = useState(() => { if (localStorage.getItem("wiw_sensor_ready") !== "1") { localStorage.setItem("wiw_sensor_ready", "1"); return 0; } return Number(localStorage.getItem("wiw_steps")) || 0; });
  const [goal, setGoal] = useState(() => Number(localStorage.getItem("wiw_goal")) || 12000);
  const [coins, setCoins] = useState(() => Number(localStorage.getItem("wiw_coins")) || 240);
  const [notice, setNotice] = useState("");
  const [sensorState, setSensorState] = useState("starting");
  const [profileName, setProfileName] = useState(() => localStorage.getItem("wiw_name") || "Куп Гокуп");
  const [avatar, setAvatar] = useState(() => localStorage.getItem("wiw_avatar") || "");
  const lastSensorSteps = { current: 0 };
  useEffect(() => localStorage.setItem("wiw_steps", steps), [steps]);
  useEffect(() => localStorage.setItem("wiw_goal", goal), [goal]);
  useEffect(() => localStorage.setItem("wiw_coins", coins), [coins]);
  useEffect(() => localStorage.setItem("wiw_name", profileName), [profileName]);
  useEffect(() => { if (avatar) localStorage.setItem("wiw_avatar", avatar); else localStorage.removeItem("wiw_avatar"); }, [avatar]);
  const startSensor = async () => {
    try {
      const permission = await CapacitorPedometer.checkPermissions();
      if (permission.activityRecognition !== "granted") {
        const requested = await CapacitorPedometer.requestPermissions();
        if (requested.activityRecognition !== "granted") { setSensorState("denied"); showNotice("Разрешите физическую активность в настройках телефона"); return; }
      }
      const available = await CapacitorPedometer.isAvailable();
      if (!available.stepCounting) { setSensorState("unavailable"); return; }
      await CapacitorPedometer.removeAllListeners();
      await CapacitorPedometer.addListener("measurement", (measurement) => {
        const live = Math.max(0, Number(measurement.numberOfSteps || 0));
        const previous = lastSensorSteps.current;
        const delta = live >= previous ? live - previous : live;
        if (delta > 0 && delta < 1000) { setSteps((value) => value + delta); setCoins((value) => value + Math.max(1, Math.floor(delta / 100))); }
        lastSensorSteps.current = live;
      });
      await CapacitorPedometer.startMeasurementUpdates();
      setSensorState("active");
    } catch (error) { console.warn("Pedometer unavailable", error); setSensorState("unavailable"); }
  };
  useEffect(() => { startSensor(); return () => { CapacitorPedometer.stopMeasurementUpdates().catch(() => {}); CapacitorPedometer.removeAllListeners().catch(() => {}); }; }, []);
  const progress = Math.min(100, steps / goal * 100);
  const distance = (steps * .00072).toFixed(1);
  const calories = Math.round(steps * .045);
  const showNotice = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 2600); };
  const addSteps = (amount) => { setSteps((v) => v + amount); setCoins((v) => v + Math.round(amount / 1000)); showNotice(`+${amount.toLocaleString("ru-RU")} шагов добавлено`); };
  const stats = useMemo(() => [{ icon: "shoe", value: steps.toLocaleString("ru-RU"), label: "шагов", tone: "blue" }, { icon: "target", value: `${distance} км`, label: "расстояние", tone: "green" }, { icon: "flame", value: calories, label: "ккал", tone: "orange" }], [steps, distance, calories]);
  const sensorLabel = sensorState === "active" ? "Датчик работает — шаги считаются автоматически" : sensorState === "denied" ? "Нет разрешения на физическую активность" : sensorState === "unavailable" ? "Датчик шагов не найден на телефоне" : "Подключаем датчик шагов…";
  const home = <><section className="hero-card"><div className="hero-top"><div><p className="eyebrow">ПОНЕДЕЛЬНИК, 14 ДЕКАБРЯ</p><h2>Двигайся в своём ритме</h2></div><button className="round-button"><Icon name="bell" size={19}/></button></div><div className="hero-main"><ProgressRing progress={progress}/><div className="hero-number"><span>{steps.toLocaleString("ru-RU")}</span><small>из {goal.toLocaleString("ru-RU")} шагов</small><div className="goal-line"><span style={{width: `${progress}%`}}/></div><p>{goal - steps > 0 ? `Осталось ${(goal - steps).toLocaleString("ru-RU")} шагов` : "Цель выполнена — отлично!"}</p></div></div><div className="hero-actions"><button onClick={() => setGoal(goal === 12000 ? 10000 : 12000)}><Icon name="target" size={17}/> Цель: {goal.toLocaleString("ru-RU")}</button><button onClick={startSensor}><Icon name="shoe" size={17}/> {sensorState === "active" ? "Шагомер включён" : "Включить шагомер"}</button></div></section><div className={`sensor-banner ${sensorState}`}><span className="sensor-dot"/><span>{sensorLabel}</span></div><div className="stat-grid">{stats.map((item) => <div className="stat-card" key={item.label}><div className={`stat-icon ${item.tone}`}><Icon name={item.icon} size={19}/></div><strong>{item.value}</strong><span>{item.label}</span></div>)}</div><section className="section-heading"><div><p className="eyebrow">ПРОГРЕСС</p><h3>Твоя активность</h3></div><button className="link-button" onClick={() => setActive("stats")}>Вся статистика <span>→</span></button></section><div className="streak-card"><div className="streak-icon"><Icon name="flame" size={25}/></div><div><strong>7 дней подряд</strong><p>Продолжай — ещё 3 дня до нового рекорда</p></div><span className="streak-badge">+24</span></div><section className="section-heading compact"><h3>Быстрые действия</h3></section><div className="quick-grid"><button onClick={startSensor}><span className="quick-icon blue"><Icon name="shoe"/></span><b>Шагомер</b><small>{sensorState === "active" ? "Считает шаги" : "Подключить датчик"}</small></button><button onClick={() => showNotice("Напоминание включено на 18:00")}><span className="quick-icon purple"><Icon name="bell"/></span><b>Напомнить</b><small>В 18:00 сегодня</small></button></div></>;
  const statsPage = <><div className="page-title"><p className="eyebrow">АНАЛИТИКА</p><h2>Статистика</h2><p>Смотри, как меняется твоя активность</p></div><WeekChart data={week} today={steps}/><div className="insight-card"><span className="insight-mark">✦</span><div><strong>Ты на правильном пути</strong><p>В среднем за неделю ты проходишь больше 10 000 шагов в день.</p></div></div><div className="detail-list"><div><span>Среднее за день</span><b>10 414 шагов</b></div><div><span>Лучший день</span><b>Суббота · 15 000</b></div><div><span>Всего за неделю</span><b>72 900 шагов</b></div></div></>;
  const rewards = <><div className="page-title"><p className="eyebrow">МОТИВАЦИЯ</p><h2>Награды</h2><p>Обменивай шаги на приятные бонусы</p></div><div className="balance-card"><div><span>Твой баланс</span><strong>{coins} <small>монет</small></strong></div><div className="coin">●</div></div><div className="section-heading compact"><h3>Магазин</h3></div><div className="reward-grid"><button onClick={() => coins >= 100 ? (setCoins(coins - 100), showNotice("Купон на кофе добавлен")) : showNotice(`Нужно ещё ${100 - coins} монет`)}><span className="reward-emoji">☕</span><b>Кофе</b><small>100 монет</small><em>Получить</em></button><button onClick={() => coins >= 300 ? (setCoins(coins - 300), showNotice("Награда получена")) : showNotice(`Нужно ещё ${300 - coins} монет`)}><span className="reward-emoji">🎧</span><b>Музыка</b><small>300 монет</small><em>Получить</em></button><button onClick={() => showNotice("Скоро будет доступно")}><span className="reward-emoji">🌿</span><b>Эко-бонус</b><small>500 монет</small><em>Скоро</em></button></div></>;
  const profile = <><div className="profile-header"><div className="avatar" style={avatar ? {backgroundImage: `url(${avatar})`} : {}}>{!avatar && profileName.trim().slice(0, 1).toUpperCase()}</div><div><p className="eyebrow">ТВОЙ ПРОФИЛЬ</p><h2>{profileName}</h2><p>Уровень 2 · Исследователь</p></div><button className="round-button"><Icon name="more" size={19}/></button></div><div className="profile-edit"><label>Имя<input value={profileName} onChange={(event) => setProfileName(event.target.value)} maxLength={28}/></label><label className="avatar-upload">{avatar ? "Заменить фото" : "Добавить аватар"}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setAvatar(String(reader.result)); reader.readAsDataURL(file); }}/></label></div><div className="level-card"><div className="level-row"><b>Уровень 2</b><span>240 / 500 XP</span></div><div className="level-line"><span style={{width: "48%"}}/></div><p>Ещё 260 XP до следующего уровня</p></div><div className="settings-list"><button onClick={() => setGoal(goal === 12000 ? 10000 : 12000)}><span className="settings-icon blue"><Icon name="target"/></span><span><b>Цель шагов</b><small>{goal.toLocaleString("ru-RU")} в день</small></span><strong>›</strong></button><button onClick={() => showNotice("Уведомления настроены")}><span className="settings-icon purple"><Icon name="bell"/></span><span><b>Напоминания</b><small>Включены</small></span><strong>›</strong></button><button onClick={() => { setSteps(0); showNotice("Данные за сегодня сброшены"); }}><span className="settings-icon orange"><Icon name="more"/></span><span><b>Сбросить сегодня</b><small>Начать день заново</small></span><strong>›</strong></button></div></>;
  return <div className="app-shell"><header className="topbar"><div className="brand"><span className="brand-mark"><Icon name="shoe" size={21}/></span><span>World in Walk</span></div><div className="online-dot"><span/> синхронизировано</div></header><main>{active === "home" && home}{active === "stats" && statsPage}{active === "rewards" && rewards}{active === "profile" && profile}</main>{notice && <div className="toast"><Icon name="check" size={17}/>{notice}</div>}<nav className="bottom-nav">{[["home", "Сегодня", "home"], ["stats", "Статистика", "chart"], ["rewards", "Награды", "gift"], ["profile", "Профиль", "user"]].map(([id, label, icon]) => <button className={active === id ? "active" : ""} key={id} onClick={() => setActive(id)}><Icon name={icon} size={21}/><span>{label}</span></button>)}</nav></div>;
}
