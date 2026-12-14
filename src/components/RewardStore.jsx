export default function RewardStore({
  coins,
  setCoins,
}) {
  const buyCoffee = () => {
    if (coins < 100) {
      alert("Недостаточно монет");
      return;
    }

    setCoins(coins - 100);

    alert("Купон на кофе получен");
  };

  return (
    <div className="card">
      <h2>Магазин наград</h2>

      <div className="reward">
        <span>☕ Кофе</span>
        <span>100 монет</span>
      </div>

      <button onClick={buyCoffee}>
        Купить
      </button>
    </div>
  );
}
