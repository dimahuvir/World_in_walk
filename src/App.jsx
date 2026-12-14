import { useEffect, useState } from "react";

export default function App() {
  const [steps, setSteps] = useState(0);
  const [coins, setCoins] = useState(0);

  useEffect(() => {
    const savedSteps = Number(localStorage.getItem("steps")) || 0;
    const savedCoins = Number(localStorage.getItem("coins")) || 0;

    setSteps(savedSteps);
    setCoins(savedCoins);
  }, []);

  useEffect(() => {
    localStorage.setItem("steps", steps);
    localStorage.setItem("coins", coins);
  }, [steps, coins]);

  const addSteps = () => {
    setSteps((prev) => prev + 1000);
    setCoins((prev) => prev + 10);
  };

  const buyCoffee = () => {
    if (coins < 100) {
      alert("Недостаточно монет");
      return;
    }

    setCoins((prev) => prev - 100);

    alert("Вы получили купон на кофе");
  };

  return (
    <div className="container">
      <h1>🚶 Walk & Earn</h1>

      <div className="card">
        <h2>Статистика</h2>

        <p>Шагов: {steps}</p>

        <p>Монет: {coins}</p>

        <button onClick={addSteps}>
          Добавить 1000 шагов
        </button>
      </div>

      <div className="card">
        <h2>Награды</h2>

        <p>☕ Кофе - 100 монет</p>

        <button onClick={buyCoffee}>
          Купить
        </button>
      </div>
    </div>
  );
}
