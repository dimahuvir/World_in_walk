/** @jsxImportSource ../themed */
export default function WeekChart({ data = [], today, lang = "ru", goal = "12k", selectedKey, onSelect }) {
  const ru = lang === "ru";
  const values = data.map((item) => item.steps);
  const max = Math.max(...values, today || 0, 1);

  return (
    <section className="chart-card">
      <div className="chart-head">
        <div>
          <p className="eyebrow">{ru ? "ПОСЛЕДНИЕ 7 ДНЕЙ · нажми на столбец" : "LAST 7 DAYS · tap a bar"}</p>
          <h3>{ru ? "Шаги по дням" : "Steps by day"}</h3>
        </div>
        <span>{ru ? `цель ${goal}` : `goal ${goal}`}</span>
      </div>
      <div className="chart">
        {data.map((item, index) => {
          // последний столбец — сегодня
          const isToday = index === data.length - 1;
          const value = isToday && today ? today : item.steps;
          const selected = selectedKey !== undefined && selectedKey === item.key;
          return (
            <button
              type="button"
              className={`bar-wrap ${isToday ? "active" : ""}`}
              key={`${item.day}-${index}`}
              onClick={() => onSelect && onSelect(item.key)}
              style={{ padding: 0, border: 0, background: "none", font: "inherit", cursor: "pointer" }}
            >
              {selected && value > 0 && (
                <em style={{ fontStyle: "normal", fontSize: 9, fontWeight: 800, color: "#315da8" }}>{value.toLocaleString(ru ? "ru-RU" : "en-US")}</em>
              )}
              <div
                className={`bar ${isToday ? "today" : ""}`}
                style={{
                  height: `${Math.max(value > 0 ? 9 : 2, (value / max) * 108)}px`,
                  background: selected ? "#2f5fb3" : undefined,
                  boxShadow: selected ? "0 0 0 3px rgba(47,95,179,.18)" : "none",
                }}
              />
              <span style={selected ? { color: "#2f5fb3", fontWeight: 800 } : undefined}>{item.day}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
