import weekData from "../data/weekData";

export default function WeekChart() {
  const max = Math.max(
    ...weekData.map(item => item.steps)
  );

  return (
    <div className="card">
      <h2>📊 Неделя</h2>

      <div className="chart">
        {weekData.map(item => (
          <div
            key={item.day}
            className="bar-wrap"
          >
            <div
              className="bar"
              style={{
                height: `${
                  (item.steps / max) * 180
                }px`
              }}
            />

            <span>{item.day}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
