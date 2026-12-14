export default function WeekChart({ data = [], today, lang = "ru", goal = "12k" }) {
  const values = data.map((item) => item.steps);
  const max = Math.max(...values, today || 0, 1);
  const labels = lang === "ru" ? ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"] : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return <section className="chart-card"><div className="chart-head"><div><p className="eyebrow">{lang === "ru" ? "ПОСЛЕДНИЕ 7 ДНЕЙ" : "LAST 7 DAYS"}</p><h3>{lang === "ru" ? "Шаги по дням" : "Steps by day"}</h3></div><span>{lang === "ru" ? `цель ${goal}` : `goal ${goal}`}</span></div><div className="chart">{data.map((item, index) => { const isToday = index === data.length - 1; const value = isToday && today ? today : item.steps; return <div className={`bar-wrap ${isToday ? "active" : ""}`} key={item.day}><div className={`bar ${isToday ? "today" : ""}`} style={{ height: `${Math.max(value > 0 ? 9 : 2, value / max * 108)}px` }} /><span>{labels[index] || item.day}</span></div>; })}</div></section>;
}
