import levels from "../data/levels";

export default function LevelCard() {
  const currentXP = 0;

  const nextLevel =
    levels.find(item => item.xp > currentXP) ||
    levels[levels.length - 1];

  const currentLevel =
    [...levels]
      .reverse()
      .find(item => item.xp <= currentXP);

  const progress =
    (currentXP / nextLevel.xp) * 100;

  return (
    <div className="xp-card">
      <div className="xp-header">
        <span>Опыт</span>

        <span>
          До уровня {nextLevel.level}:{" "}
          {nextLevel.xp} XP
        </span>
      </div>

      <div className="xp-progress">
        <div
          className="xp-fill"
          style={{
            width: `${progress}%`
          }}
        />
      </div>

      <div className="xp-footer">
        <span>{currentXP} XP</span>

        <span>
          Уровень {currentLevel.level}
        </span>
      </div>
    </div>
  );
}
