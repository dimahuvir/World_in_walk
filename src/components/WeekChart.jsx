export default function WeekChart({ data = [], today }) {
  const values = data.map((item) => item.steps);
  const max = Math.max(...values, today || 0, 1);
  return <section className="chart-card"><div className="chart-head"><div><p className="eyebrow">ПОСЛЕДНИЕ 7 ДНЕЙ</p><h3>Шаги по дням</h3></div><span>цель 12к</span></div><div className="chart">{data.map((item, index) => { const isToday = index === data.length - 1; const value = isToday && today ? today : item.steps; return <div className={`bar-wrap ${isToday ? "active" : ""}`} key={item.day}><div className={`bar ${isToday ? "today" : ""}`} style={{ height: `${Math.max(9, value / max * 108)}px` }} /><span>{item.day}</span></div>; })}</div></section>;
}
