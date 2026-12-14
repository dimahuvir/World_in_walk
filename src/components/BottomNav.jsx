export default function BottomNav({ active, setActive }) {
  return (
    <div className="bottom-nav">
      <button
        className={active === "home" ? "active" : ""}
        onClick={() => setActive("home")}
      >
        🚶
        <span>Сегодня</span>
      </button>

      <button
        className={active === "stats" ? "active" : ""}
        onClick={() => setActive("stats")}
      >
        📊
        <span>Статистика</span>
      </button>

      <button
        className={active === "profile" ? "active" : ""}
        onClick={() => setActive("profile")}
      >
        👤
        <span>Профиль</span>
      </button>
    </div>
  );
}
