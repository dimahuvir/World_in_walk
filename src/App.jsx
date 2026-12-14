import { useState } from "react";
import "./styles.css";
import BottomNav from "./components/BottomNav";

export default function App() {
  const [active, setActive] = useState("home");

  const steps = 10000;
  const goal = 12000;
  const coins = 240;

  const progress = Math.round(
    (steps / goal) * 100
  );

  const renderPage = () => {
    switch (active) {
      case "stats":
        return (
          <div className="card">
            <h2>📊 Статистика</h2>

            <p>Сегодня: 10 000</p>

            <p>Неделя: 58 000</p>

            <p>Месяц: 210 000</p>

            <p>Общий путь: 158 км</p>
          </div>
        );

      case "profile":
        return (
          <div className="card">
            <h2>👤 Профиль</h2>

            <p>Уровень: 2</p>

            <p>Монет: {coins}</p>

            <p>Серия: 7 дней</p>
          </div>
        );

      default:
        return (
          <>
            <div className="card">
              <h2>🚶 Сегодня</h2>

              <h1>{steps.toLocaleString()}</h1>

              <p>шагов</p>

              <div className="progress">
                <div
                  className="progress-fill"
                  style={{
                    width: `${progress}%`
                  }}
                />
              </div>

              <p>
                Цель {goal.toLocaleString()} шагов
              </p>
            </div>

            <div className="card">
              <h2>🔥 Серия</h2>

              <p>7 дней подряд</p>
            </div>

            <div className="card">
              <h2>💰 Монеты</h2>

              <p>{coins}</p>
            </div>
          </>
        );
    }
  };

  return (
    <div className="container">
      <h1 className="logo">
        🚶 World In Walk
      </h1>

      {renderPage()}

      <BottomNav
        active={active}
        setActive={setActive}
      />
    </div>
  );
}
