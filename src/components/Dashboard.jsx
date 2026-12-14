export default function Dashboard({
  steps,
  coins,
  onAddSteps,
}) {
  return (
    <div className="card">
      <h2>Сегодня</h2>

      <p>Шагов: {steps}</p>

      <p>Монет: {coins}</p>

      <button onClick={onAddSteps}>
        +1000 шагов
      </button>
    </div>
  );
}
