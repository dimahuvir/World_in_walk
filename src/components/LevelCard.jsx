export default function LevelCard({
  xp,
  level,
  levelProgress
}) {
  const nextLevel = level + 1;

  const needXP =
    500 - (xp % 500);

  return (
    <div className="xp-card">
      <div className="xp-head">
        <div>
          <span>Опыт</span>

          <strong>
            {xp} XP
          </strong>
        </div>

        <div className="xp-level">
          Уровень {level}
        </div>
      </div>

      <div className="xp-track">
        <span
          style={{
            width: `${levelProgress}%`
          }}
        />
      </div>

      <small>
        До уровня {nextLevel}: {needXP} XP
      </small>
    </div>
  );
}
