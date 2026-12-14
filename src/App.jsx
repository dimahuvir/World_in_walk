import { useState } from "react";
import "./styles.css";

import BottomNav from "./components/BottomNav";
import WeekChart from "./components/WeekChart";

export default function App() {
  const [active, setActive] = useState(
    "home"
  );

  const steps = 10000;
  const goal = 12000;
  const coins = 240;

  const progress = Math.round(
    (steps / goal) * 100
  );

  const renderPage = () => {
    if (active === "stats") {
      return (
        <>
          <WeekChart />

          <div className="card">
            <h2>📈 Общая статистика</h2>

            <p>За неделю: 72 900 шагов</p>

            <p>Среднее: 10 414</p>

            <p>Лучший день: Суббота</p>

            <p>Общий путь: 53 км</p>
          </div>
        </>
      );
    }

    if (active === "profile") {
      return (
        <div className="card">
          <h2>👤 Профиль</h2>

          <p>Монет: {coins}</p>

          <p>Серия: 7 дней</p>

          <p>Уровень: 2</p>
        </div>
      );
    }

    return (
      <>
        <div className="card">
          <h2>🚶 Сегодня</h2>

          <div className="steps-big">
            {steps.toLocaleString()}
          </div>

          <div className="steps-label">
            шагов
          </div>

          <div className="progress">
            <div
              className="progress-fill"
              style={{
                width: `${progress}%`
              }}
            />
          </div>

          <p>
            До цели осталось{" "}
            {goal - steps > 0
              ? goal - steps
              : 0}{" "}
            шагов
          </p>
        </div>

        <div className="card">
          <h2>🔥 Серия</h2>

          <p>7 активных дней подряд</p>
        </div>

        <div className="card">
          <h2>💰 Баланс</h2>

          <p>{coins} монет</p>
        </div>
      </>
    );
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
