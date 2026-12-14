import { useEffect, useMemo, useState } from "react";
import "./styles.css";
import WeekChart from "./components/WeekChart";

const week = [
  { day: "Пн", steps: 0 }, { day: "Вт", steps: 0 }, { day: "Ср", steps: 0 },
  { day: "Чт", steps: 0 }, { day: "Пт", steps: 0 }, { day: "Сб", steps: 0 }, { day: "Вс", steps: 0 },
];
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
  check: <path d="m5 12 4 4L19 6"/>,
  bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></>,
};
function Icon({ name, size = 22 }) { return <svg className="icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>; }
function ProgressRing({ progress, lang = "ru" }) { const r = 92; const c = 2 * Math.PI * r; return <div className="ring-wrap"><svg className="progress-ring" viewBox="0 0 220 220"><circle className="ring-track" cx="110" cy="110" r={r}/><circle className="ring-value" cx="110" cy="110" r={r} strokeDasharray={c} strokeDashoffset={c - Math.min(progress, 100) / 100 * c}/></svg><div className="ring-content"><span className="ring-number">{Math.round(progress)}%</span><span className="ring-caption">{lang === "ru" ? "цель дня" : "daily goal"}</span></div></div>; }

export default function App() {
  const [active, setActive] = useState("home");
  const [steps, setSteps] = useState(() => { if (localStorage.getItem("wiw_progress_version") !== "2") { ["wiw_steps", "wiw_coins", "wiw_sensor_ready"].forEach((key) => localStorage.removeItem(key)); localStorage.setItem("wiw_progress_version", "2"); return 0; } return Number(localStorage.getItem("wiw_steps")) || 0; });
  const [goal, setGoal] = useState(() => Number(localStorage.getItem("wiw_goal")) || 12000);
  const [coins, setCoins] = useState(() => Number(localStorage.getItem("wiw_coins")) || 0);
  const [notice, setNotice] = useState("");
  const [sensorState, setSensorState] = useState("ready");
  const [lang, setLang] = useState(() => localStorage.getItem("wiw_lang") || "ru");
  const [profileName, setProfileName] = useState(() => localStorage.getItem("wiw_name") || "Куп Гокуп");
  const [avatar, setAvatar] = useState(() => localStorage.getItem("wiw_avatar") || "");
  const [profileMenu, setProfileMenu] = useState(false);
  const [reminderTime, setReminderTime] = useState(() => localStorage.getItem("wiw_reminder") || "18:00");
  const lastSensorSteps = { current: 0 };
  const L = (ru, en) => lang === "ru" ? ru : en;
  useEffect(() => localStorage.setItem("wiw_steps", steps), [steps]);
  useEffect(() => localStorage.setItem("wiw_goal", goal), [goal]);
  useEffect(() => localStorage.setItem("wiw_coins", coins), [coins]);
  useEffect(() => localStorage.setItem("wiw_name", profileName), [profileName]);
  useEffect(() => localStorage.setItem("wiw_lang", lang), [lang]);
  useEffect(() => { if (avatar) localStorage.setItem("wiw_avatar", avatar); else localStorage.removeItem("wiw_avatar"); }, [avatar]);
  useEffect(() => localStorage.setItem("wiw_reminder", reminderTime), [reminderTime]);
  const startSensor = async () => {
    try {
      const { WorldStepCounter } = await import("@world-in-walk/step-counter");
      let permission = await WorldStepCounter.checkPermissions();
      if (permission.activityRecognition !== "granted") permission = await WorldStepCounter.requestPermissions();
      if (permission.activityRecognition !== "granted") { permission = await WorldStepCounter.checkPermissions(); }
      if (permission.activityRecognition !== "granted") { setSensorState("denied"); showNotice(L("Разрешите физическую активность в настройках телефона", "Allow physical activity in phone settings")); return; }
      const available = await WorldStepCounter.isAvailable();
      if (!available.stepCounting) { setSensorState("unavailable"); return; }
      await WorldStepCounter.removeAllListeners();
      await WorldStepCounter.addListener("measurement", (measurement) => {
        const live = Math.max(0, Number(measurement.numberOfSteps || 0));
        const previous = lastSensorSteps.current;
        const delta = live >= previous ? live - previous : live;
        if (delta > 0 && delta < 1000) { setSteps((value) => value + delta); setCoins((value) => value + Math.max(1, Math.floor(delta / 100))); }
        lastSensorSteps.current = live;
      });
      await WorldStepCounter.startMeasurementUpdates();
      setSensorState("active");
    } catch (error) { console.warn("Pedometer unavailable", error); setSensorState("unavailable"); }
  };
  const progress = Math.min(100, steps / goal * 100);
  const level = 1 + Math.floor(steps / 5000);
  const levelNames = lang === "ru" ? ["Новичок", "Исследователь", "Следопыт", "Покоритель", "Марафонец"] : ["Starter", "Explorer", "Trailblazer", "Conqueror", "Marathoner"];
  const levelName = levelNames[Math.min(level - 1, levelNames.length - 1)];
  const levelProgress = Math.min(100, Math.round(((steps % 5000) / 5000) * 100));
  const goalOptions = [1000, 3000, 5000, 8000, 10000, 12000, 20000];
  const goalLabel = goal >= 20000 ? "MAX" : goal.toLocaleString("ru-RU");
  const cycleGoal = () => { const index = goalOptions.indexOf(goal); setGoal(goalOptions[(index + 1) % goalOptions.length]); };
  const distance = (steps * .00072).toFixed(1);
  const calories = Math.round(steps * .045);
  const showNotice = (message) => { setNotice(message); window.setTimeout(() => setNotice(""), 2600); };
  const addSteps = (amount) => { setSteps((v) => v + amount); setCoins((v) => v + Math.round(amount / 1000)); showNotice(`+${amount.toLocaleString("ru-RU")} шагов добавлено`); };
  const stats = useMemo(() => [{ icon: "feet", value: steps.toLocaleString("ru-RU"), label: L("шагов", "steps"), tone: "blue" }, { icon: "route", value: `${distance} км`, label: L("расстояние", "distance"), tone: "green" }, { icon: "flame", value: calories, label: "ккал", tone: "orange" }], [steps, distance, calories, lang]);
  const sensorLabel = sensorState === "active" ? L("Датчик работает — шаги считаются автоматически", "Sensor is active — steps are counted automatically") : sensorState === "denied" ? L("Нет разрешения на физическую активность", "Physical activity permission is missing") : sensorState === "unavailable" ? L("Датчик шагов не найден на телефоне", "Step sensor is not available") : L("Нажмите «Включить шагомер», чтобы начать подсчёт", "Tap Enable step counter to start");
  const openPermissionSettings = async () => { try { const { WorldStepCounter } = await import("@world-in-walk/step-counter"); await WorldStepCounter.openSettings(); } catch (error) { console.warn("Cannot open app settings", error); } };
  const home = <><section className="hero-card"><div className="hero-top"><div><p className="eyebrow">{L("ПОНЕДЕЛЬНИК, 14 ДЕКАБРЯ", "MONDAY, DECEMBER 14")}</p><h2>{L("Двигайся в своём ритме", "Move at your own pace")}</h2></div><button className="round-button"><Icon name="bell" size={19}/></button></div><div className="hero-main"><ProgressRing progress={progress} lang={lang}/><div className="hero-number"><span>{steps.toLocaleString("ru-RU")}</span><small>{L("из", "of")} {goal.toLocaleString("ru-RU")} {L("шагов", "steps")}</small><div className="goal-line"><span style={{width: `${progress}%`}}/></div><p>{goal - steps > 0 ? `Осталось ${(goal - steps).toLocaleString("ru-RU")} шагов` : L("Цель выполнена — отлично!", "Goal complete — great job!")}</p></div></div><div className="hero-actions"><button onClick={cycleGoal}><Icon name="target" size={17}/> {L("Цель:", "Goal:")} {goalLabel}</button><button onClick={startSensor}><Icon name="shoe" size={17}/> {sensorState === "active" ? L("Шагомер включён", "Step counter on") : L("Включить шагомер", "Enable step counter")}</button></div></section><div className={`sensor-banner ${sensorState}`}><span className="sensor-dot"/><span>{sensorLabel}</span>{sensorState === "denied" && <button className="permission-button" onClick={openPermissionSettings}>{L("Открыть настройки", "Open settings")}</button>}</div><div className="stat-grid">{stats.map((item) => <div className="stat-card" key={item.label}><div className={`stat-icon ${item.tone}`}><Icon name={item.icon} size={19}/></div><strong>{item.value}</strong><span>{item.label}</span></div>)}</div><section className="section-heading"><div><p className="eyebrow">ПРОГРЕСС</p><h3>{L("Твоя активность", "Your activity")}</h3></div><button className="link-button" onClick={() => setActive("stats")}>{L("Вся статистика", "View all stats")} <span>→</span></button></section><div className="streak-card"><div className="streak-icon"><Icon name="flame" size={25}/></div><div><strong>{steps > 0 ? L("Активность началась", "Activity started") : L("Начни первый день", "Start your first day")}</strong><p>{steps > 0 ? L("Продолжай ходить — прогресс сохраняется", "Keep walking — your progress is saved") : L("Каждый шаг будет записан здесь", "Every step will be recorded here")}</p></div><span className="streak-badge">+{coins}</span></div><section className="section-heading compact"><h3>{L("Напоминание", "Reminder")}</h3></section><div className="reminder-card"><Icon name="bell" size={20}/><div><b>{L("Время напоминания", "Reminder time")}</b><small>{L("Можно изменить в профиле", "Change it in Profile")}</small></div><strong>{reminderTime}</strong></div></>;
  const statsPage = <><div className="page-title"><p className="eyebrow">{L("АНАЛИТИКА", "ANALYTICS")}</p><h2>{L("Статистика", "Statistics")}</h2><p>{L("Смотри, как меняется твоя активность", "See how your activity changes")}</p></div><WeekChart data={week} today={steps} lang={lang} goal={goalLabel}/><div className="insight-card"><span className="insight-mark">✦</span><div><strong>{L("Ты на правильном пути", "You are on the right track")}</strong><p>{L("В среднем за неделю ты проходишь больше 10 000 шагов в день.", "You average more than 10,000 steps a day this week.")}</p></div></div><div className="detail-list"><div><span>{L("Сегодня", "Today")}</span><b>{steps.toLocaleString("ru-RU")} {L("шагов", "steps")}</b></div><div><span>{L("Расстояние", "Distance")}</span><b>{distance} км</b></div><div><span>{L("Монеты за сегодня", "Coins today")}</span><b>{coins}</b></div></div></>;
  const rewards = <><div className="page-title"><p className="eyebrow">{L("МОТИВАЦИЯ", "MOTIVATION")}</p><h2>{L("Награды", "Rewards")}</h2><p>{L("Обменивай шаги на приятные бонусы", "Exchange steps for nice rewards")}</p></div><div className="balance-card"><div><span>{L("Твой баланс", "Your balance")}</span><strong>{coins} <small>монет</small></strong></div><div className="coin">●</div></div><div className="section-heading compact"><h3>{L("Магазин", "Store")}</h3></div><div className="reward-grid"><button onClick={() => coins >= 100 ? (setCoins(coins - 100), showNotice("Купон на кофе добавлен")) : showNotice(`Нужно ещё ${100 - coins} монет`)}><span className="reward-emoji">☕</span><b>{L("Кофе", "Coffee")}</b><small>100 монет</small><em>{L("Получить", "Claim")}</em></button><button onClick={() => coins >= 300 ? (setCoins(coins - 300), showNotice("Награда получена")) : showNotice(`Нужно ещё ${300 - coins} монет`)}><span className="reward-emoji">🎧</span><b>{L("Музыка", "Music")}</b><small>300 монет</small><em>{L("Получить", "Claim")}</em></button><button onClick={() => showNotice("Скоро будет доступно")}><span className="reward-emoji">🌿</span><b>Эко-бонус</b><small>500 монет</small><em>{L("Скоро", "Soon")}</em></button></div></>;
  const profile = <><div className="profile-header"><div className="avatar" style={avatar ? {backgroundImage: `url(${avatar})`} : {}}>{!avatar && profileName.trim().slice(0, 1).toUpperCase()}</div><div><p className="eyebrow">{L("ТВОЙ ПРОФИЛЬ", "YOUR PROFILE")}</p><h2>{profileName}</h2><p>{L(`Уровень ${level} · ${levelName}`, `Level ${level} · ${levelName}`)}</p></div><button className="round-button" onClick={() => setProfileMenu(true)} aria-label={L("Открыть меню профиля", "Open profile menu")}><Icon name="more" size={19}/></button></div>{profileMenu && <div className="profile-menu"><div className="profile-menu-head"><b>{L("Настройки профиля", "Profile settings")}</b><button onClick={() => setProfileMenu(false)}>×</button></div><label>{L("Имя", "Name")}<input value={profileName} onChange={(event) => setProfileName(event.target.value)} maxLength={28}/></label><label className="avatar-upload">{avatar ? L("Заменить фото", "Change photo") : L("Добавить аватар", "Add avatar")}<input type="file" accept="image/*" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setAvatar(String(reader.result)); reader.readAsDataURL(file); }}/></label><button className="language-button" onClick={() => setLang(lang === "ru" ? "en" : "ru")}>{lang === "ru" ? "ENG" : "РУС"}</button></div>}<div className="level-card"><div className="level-row"><b>{L(`Уровень ${level} · ${levelName}`, `Level ${level} · ${levelName}`)}</b><span>{levelProgress} / 100 XP</span></div><div className="level-line"><span style={{width: `${levelProgress}%`}}/></div><p>{L(`Ещё ${100 - levelProgress} XP до следующего уровня`, `${100 - levelProgress} XP to the next level`)}</p></div><div className="settings-list"><button onClick={cycleGoal}><span className="settings-icon blue"><Icon name="target"/></span><span><b>{L("Цель шагов", "Daily step goal")}</b><small>{goalLabel} {L("в день", "per day")}</small></span><strong>›</strong></button><label className="reminder-setting"><span className="settings-icon purple"><Icon name="bell"/></span><span><b>{L("Напоминания", "Reminders")}</b><small>{L("Выбери удобное время", "Choose a convenient time")}</small></span><input type="time" value={reminderTime} onChange={(event) => setReminderTime(event.target.value)}/></label><button onClick={() => { setSteps(0); showNotice("Данные за сегодня сброшены"); }}><span className="settings-icon orange"><Icon name="more"/></span><span><b>{L("Сбросить сегодня", "Reset today")}</b><small>{L("Начать день заново", "Start the day over")}</small></span><strong>›</strong></button></div></>;
  return <div className="app-shell"><header className="topbar"><div className="brand"><span className="brand-mark"><Icon name="shoe" size={21}/></span><span>World in Walk</span></div><div className="online-dot"><span/> синхронизировано</div></header><main>{active === "home" && home}{active === "stats" && statsPage}{active === "rewards" && rewards}{active === "profile" && profile}</main>{notice && <div className="toast"><Icon name="check" size={17}/>{notice}</div>}<nav className="bottom-nav">{[["home", L("Сегодня", "Today"), "home"], ["stats", L("Статистика", "Stats"), "chart"], ["rewards", L("Награды", "Rewards"), "gift"], ["profile", L("Профиль", "Profile"), "user"]].map(([id, label, icon]) => <button className={active === id ? "active" : ""} key={id} onClick={() => setActive(id)}><Icon name={icon} size={21}/><span>{label}</span></button>)}</nav></div>;
}
