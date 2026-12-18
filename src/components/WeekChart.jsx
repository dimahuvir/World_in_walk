export default function WeekChart({ data = [], today, lang = "ru", goal = "12k" }) {
  const ru = lang === "ru";
  const values = data.map((item) => item.steps);
  const max = Math.max(...values, today || 0, 1);

  return (
    <section className="chart-card">
      <div className="chart-head">
        <div>
          <p className="eyebrow">{ru ? "ПОСЛЕДНИЕ 7 ДНЕЙ" : "LAST 7 DAYS"}</p>
          <h3>{ru ? "Шаги по дням" : "Steps by day"}</h3>
        </div>
        <span>{ru ? `цель ${goal}` : `goal ${goal}`}</span>
      </div>
      <div className="chart">
        {data.map((item, index) => {
          // последний столбец — сегодня
          const isToday = index === data.length - 1;
          const value = isToday && today ? today : item.steps;
          return (
            <div className={`bar-wrap ${isToday ? "active" : ""}`} key={`${item.day}-${index}`}>
              <div
                className={`bar ${isToday ? "today" : ""}`}
                style={{ height: `${Math.max(value > 0 ? 9 : 2, (value / max) * 108)}px` }}
              />
              <span>{item.day}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}
