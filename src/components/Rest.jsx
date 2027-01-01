// «Привал»: птенец отдыхает, а ходок разгадывает кроссворд по истории или собирает пазл с открыткой города
import { useEffect, useState } from "react";
import { CROSSWORDS } from "./crosswords";

const DAY_LIMIT = 25;
const STEPS_PER_GAME = 2000;
const CROSS_REWARD = 10;
const HINT_PRICE = 2;
const PUZZLE_REWARD = { 3: 5, 4: 8 };
const KEYS = ["ЙЦУКЕНГШЩЗХЪ", "ФЫВАПРОЛДЖЭ", "ЯЧСМИТЬБЮ"];

const cellsOf = ([word, row, col, dir]) => [...word].map((letter, i) => ({ key: dir ? `${row + i}.${col}` : `${row}.${col + i}`, letter }));

const load = () => {
  try {
    return JSON.parse(localStorage.getItem("wiw_rest")) || {};
  } catch {
    return {};
  }
};

const button = (background, color) => ({ border: 0, borderRadius: 14, padding: "12px 10px", background, color, fontSize: 13, fontWeight: 800 });

export default function Rest({ lang, day, steps, coins, onCoins, cities, renderCard, onWin, onTap }) {
  const ru = lang === "ru";
  const L = (a, b) => (ru ? a : b);
  const [saved, setSaved] = useState(load);
  const [screen, setScreen] = useState("");
  const [pick, setPick] = useState({ word: 0, pos: 0 });
  const [chosen, setChosen] = useState(-1);
  const [peek, setPeek] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("wiw_rest", JSON.stringify(saved));
    } catch {
      /* память телефона переполнена — игра продолжится без сохранения */
    }
  }, [saved]);

  const today = saved.day === day ? saved : { ...saved, day, used: 0, earned: 0 };
  const total = 1 + Math.floor(Math.max(0, steps) / STEPS_PER_GAME);
  const left = Math.max(0, total - (today.used || 0));
  const earned = today.earned || 0;
  const toNext = STEPS_PER_GAME - (Math.max(0, steps) % STEPS_PER_GAME);
  const reward = (base) => Math.max(0, Math.min(base, DAY_LIMIT - earned));

  const cross = today.cross || null;
  const puzzle = today.puzzle || null;

  // ---------- кроссворд ----------
  const startCross = () => {
    onTap?.();
    if (!cross) {
      if (!left) return;
      const solved = today.solved || 0;
      setSaved({ ...today, used: (today.used || 0) + 1, cross: { id: solved % CROSSWORDS.length, letters: {} } });
    }
    setPick({ word: 0, pos: 0 });
    setScreen("cross");
  };
  const data = cross ? CROSSWORDS[cross.id] : null;
  const letters = cross?.letters || {};
  const wordDone = (word, map) => cellsOf(word).every((cell) => map[cell.key] === cell.letter);
  const locked = {};
  data?.words.forEach((word) => {
    if (wordDone(word, letters)) cellsOf(word).forEach((cell) => { locked[cell.key] = true; });
  });

  const applyLetters = (map, paid = 0) => {
    const done = data.words.every((word) => wordDone(word, map));
    if (!done) {
      setSaved({ ...today, cross: { ...cross, letters: map } });
      return;
    }
    const gain = reward(CROSS_REWARD);
    setSaved({ ...today, cross: null, earned: earned + gain, solved: (today.solved || 0) + 1 });
    if (gain) onCoins(gain);
    onWin?.(L(`🧩 Кроссворд разгадан! +${gain} монет`, `🧩 Crossword solved! +${gain} coins`));
    setScreen("");
  };

  const active = data ? data.words[Math.min(pick.word, data.words.length - 1)] : null;
  const activeCells = active ? cellsOf(active) : [];
  const cursor = activeCells[Math.min(pick.pos, activeCells.length - 1)]?.key;

  const tapCell = (key) => {
    const found = data.words.map((word, index) => ({ index, pos: cellsOf(word).findIndex((cell) => cell.key === key) })).filter((item) => item.pos >= 0);
    // повторное нажатие на пересечении переключает направление
    const next = key === cursor && found.length > 1 ? found.find((item) => item.index !== pick.word) : found.find((item) => item.index === pick.word) || found[0];
    setPick({ word: next.index, pos: next.pos });
  };
  const type = (letter) => {
    const map = { ...letters };
    if (!locked[cursor]) map[cursor] = letter;
    // зелёные буквы не пропускаем: слово набирают целиком, и буквы не «съезжают»
    const pos = pick.pos + 1;
    setPick({ ...pick, pos: Math.min(pos, activeCells.length - 1) });
    onTap?.();
    applyLetters(map);
  };
  const erase = () => {
    const map = { ...letters };
    let pos = pick.pos;
    if ((!map[cursor] || locked[cursor]) && pos > 0) pos -= 1;
    const key = activeCells[pos].key;
    if (!locked[key]) delete map[key];
    setPick({ ...pick, pos });
    applyLetters(map);
  };
  const hint = () => {
    const target = locked[cursor] || letters[cursor] === activeCells[pick.pos]?.letter
      ? activeCells.find((cell) => letters[cell.key] !== cell.letter)
      : activeCells[pick.pos];
    if (!target || coins < HINT_PRICE) return;
    onCoins(-HINT_PRICE);
    applyLetters({ ...letters, [target.key]: target.letter });
  };

  // ---------- пазл ----------
  const startPuzzle = (city, size) => {
    onTap?.();
    if (!left) return;
    const order = Array.from({ length: size * size }, (_, i) => i);
    do {
      for (let i = order.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
    } while (order.filter((piece, i) => piece === i).length > 1);
    setChosen(-1);
    setSaved({ ...today, used: (today.used || 0) + 1, puzzle: { city, size, order } });
    setScreen("puzzle");
  };
  const tapPiece = (place) => {
    onTap?.();
    if (chosen < 0 || chosen === place) {
      setChosen(chosen === place ? -1 : place);
      return;
    }
    const order = [...puzzle.order];
    [order[chosen], order[place]] = [order[place], order[chosen]];
    setChosen(-1);
    if (order.every((piece, i) => piece === i)) {
      const gain = reward(PUZZLE_REWARD[puzzle.size]);
      setSaved({ ...today, puzzle: null, earned: earned + gain, album: [...new Set([...(today.album || []), puzzle.city])] });
      if (gain) onCoins(gain);
      onWin?.(L(`🖼 Открытка собрана! +${gain} монет`, `🖼 Postcard completed! +${gain} coins`));
      setScreen("done:" + puzzle.city);
      return;
    }
    setSaved({ ...today, puzzle: { ...puzzle, order } });
  };

  const [size, setSize] = useState(3);

  const header = (title) => (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10, marginBottom: 10 }}>
      <b style={{ fontSize: 17, color: "#1d2735" }}>{title}</b>
      <span style={{ marginLeft: "auto", fontSize: 13, fontWeight: 800, color: "#8a6d1c" }}>🪙 {coins}</span>
      <button onClick={() => setScreen(screen === "menu" ? "" : "menu")} style={{ ...button("#eef2f7", "#1d2735"), padding: "7px 12px" }} aria-label={L("Закрыть", "Close")}>✕</button>
    </div>
  );

  const status = (
    <div style={{ fontSize: 11, color: "#6b7a90", lineHeight: 1.5 }}>
      {L(`Игр сегодня: ${left} из ${total} · монеты: ${earned}/${DAY_LIMIT}`, `Games left: ${left} of ${total} · coins: ${earned}/${DAY_LIMIT}`)}
      <br />
      {L(`Ещё ${toNext.toLocaleString("ru-RU")} шагов — и будет новая игра 👟`, `${toNext.toLocaleString("en-US")} more steps unlock a game 👟`)}
    </div>
  );

  let body = null;
  if (screen === "menu") {
    body = (
      <>
        {header(L("⛺ Привал", "⛺ Rest stop"))}
        {status}
        <div style={{ marginTop: 12, padding: 14, borderRadius: 18, background: "#fff", border: "1px solid #e9edf2" }}>
          <b style={{ fontSize: 15, color: "#1d2735" }}>🧩 {L("Кроссворд по истории", "History crossword")}</b>
          <div style={{ margin: "4px 0 10px", fontSize: 12, color: "#6b7a90" }}>{L(`8 слов · награда ${CROSS_REWARD} монет`, `8 words · in Russian · ${CROSS_REWARD} coins`)}</div>
          <button onClick={startCross} disabled={!cross && !left} style={{ ...button(cross || left ? "#c9f25c" : "#eef2f7", cross || left ? "#1d2735" : "#8a96a8"), width: "100%" }}>
            {cross ? L("Продолжить", "Continue") : left ? L("Разгадывать", "Play") : L("Пройдите ещё немного", "Walk a bit more")}
          </button>
        </div>
        <div style={{ marginTop: 10, padding: 14, borderRadius: 18, background: "#fff", border: "1px solid #e9edf2" }}>
          <b style={{ fontSize: 15, color: "#1d2735" }}>🖼 {L("Пазл «Открытка»", "Postcard puzzle")}</b>
          <div style={{ display: "flex", gap: 7, margin: "8px 0" }}>
            {[3, 4].map((n) => (
              <button key={n} onClick={() => setSize(n)} style={{ ...button(size === n ? "#315da8" : "#eef2f7", size === n ? "#fff" : "#1d2735"), flex: 1, padding: "9px 6px" }}>
                {n * n} {L("частей", "pieces")} · {PUZZLE_REWARD[n]} 🪙
              </button>
            ))}
          </div>
          {puzzle && (
            <button onClick={() => { setChosen(-1); setScreen("puzzle"); }} style={{ ...button("#c9f25c", "#1d2735"), width: "100%", marginBottom: 8 }}>{L("Продолжить начатый пазл", "Continue the puzzle")}</button>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 7 }}>
            {cities.map((city) => (
              <button key={city.id} onClick={() => startPuzzle(city.id, size)} disabled={!left} style={{ position: "relative", padding: 0, border: 0, borderRadius: 12, overflow: "hidden", background: "#eef2f7", aspectRatio: "1", opacity: left ? 1 : 0.55 }}>
                {renderCard(city.id)}
                {(today.album || []).includes(city.id) && <span style={{ position: "absolute", right: 4, top: 3, fontSize: 15 }}>✅</span>}
              </button>
            ))}
          </div>
          <div style={{ marginTop: 8, fontSize: 11, color: "#6b7a90" }}>{L("Новые открытки открываются вместе с новыми городами.", "New cities unlock new postcards.")}</div>
        </div>
      </>
    );
  } else if (screen === "cross" && data) {
    const grid = {};
    const numbers = {};
    data.words.forEach((word, index) => {
      cellsOf(word).forEach((cell) => { grid[cell.key] = cell.letter; });
      const start = cellsOf(word)[0].key;
      numbers[start] = numbers[start] ? `${numbers[start]},${index + 1}` : String(index + 1);
    });
    body = (
      <>
        {header(L("Кроссворд", "Crossword"))}
        <div style={{ display: "grid", gridTemplateColumns: `repeat(${data.w}, minmax(0, 1fr))`, gap: 2, maxWidth: data.w * 36, margin: "0 auto" }}>
          {Array.from({ length: data.h * data.w }, (_, i) => {
            const key = `${Math.floor(i / data.w)}.${i % data.w}`;
            if (!grid[key]) return <span key={key} />;
            const inWord = activeCells.some((cell) => cell.key === key);
            return (
              <button key={key} data-cell={key} onClick={() => tapCell(key)} style={{ position: "relative", aspectRatio: "1", padding: 0, minWidth: 0, borderRadius: 6, border: key === cursor ? "2px solid #315da8" : "1px solid #aebbd0", background: locked[key] ? "#c9f25c" : inWord ? "#ffe9a8" : "#fff", color: "#1d2735", fontSize: 16, fontWeight: 800 }}>
                {numbers[key] && <span style={{ position: "absolute", left: 1, top: 0, fontSize: 7, lineHeight: 1.2, color: "#6b7a90" }}>{numbers[key]}</span>}
                {letters[key] || ""}
              </button>
            );
          })}
        </div>
        <div style={{ position: "sticky", bottom: 0, marginTop: 10, paddingBottom: 4, background: "#f6f8fc" }}>
          <div style={{ display: "flex", gap: 6, alignItems: "stretch" }}>
            <button onClick={() => setPick({ word: (pick.word + data.words.length - 1) % data.words.length, pos: 0 })} style={{ ...button("#eef2f7", "#1d2735"), padding: "0 12px" }} aria-label={L("Предыдущий вопрос", "Previous clue")}>‹</button>
            <div style={{ flex: 1, padding: "8px 10px", borderRadius: 14, background: "#fff", border: "1px solid #e9edf2", fontSize: 13, lineHeight: 1.35, color: "#1d2735", minHeight: 38 }}>
              <b>{pick.word + 1}. {active[3] ? "↓" : "→"}</b> {active[4]} <span style={{ color: "#6b7a90" }}>({active[0].length})</span>
            </div>
            <button onClick={() => setPick({ word: (pick.word + 1) % data.words.length, pos: 0 })} style={{ ...button("#eef2f7", "#1d2735"), padding: "0 12px" }} aria-label={L("Следующий вопрос", "Next clue")}>›</button>
          </div>
          {KEYS.map((row, index) => (
            <div key={row} style={{ display: "flex", gap: 3, marginTop: 5, justifyContent: "center" }}>
              {[...row].map((letter) => (
                <button key={letter} onClick={() => type(letter)} style={{ flex: "1 1 0", maxWidth: 34, minWidth: 0, padding: "11px 0", border: 0, borderRadius: 7, background: "#fff", boxShadow: "0 1px 2px rgba(0,0,0,.25)", color: "#1d2735", fontSize: 16, fontWeight: 700 }}>{letter}</button>
              ))}
              {index === 2 && <button onClick={erase} style={{ flex: "1.6 1 0", maxWidth: 52, border: 0, borderRadius: 7, background: "#c9d2e0", color: "#1d2735", fontSize: 16 }} aria-label={L("Стереть", "Erase")}>⌫</button>}
            </div>
          ))}
          <button onClick={hint} disabled={coins < HINT_PRICE} style={{ ...button("#fff3cd", "#6a5210"), width: "100%", marginTop: 7 }}>💡 {L(`Открыть букву · ${HINT_PRICE} монеты`, `Reveal a letter · ${HINT_PRICE} coins`)}</button>
        </div>
      </>
    );
  } else if (screen === "puzzle" && puzzle) {
    const n = puzzle.size;
    body = (
      <>
        {header(L("Соберите открытку", "Build the postcard"))}
        <div style={{ position: "relative" }}>
          <div style={{ display: "grid", gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, gap: 2 }}>
            {puzzle.order.map((piece, place) => (
              <button key={place} data-piece={piece} onClick={() => tapPiece(place)} style={{ position: "relative", aspectRatio: "1", padding: 0, minWidth: 0, overflow: "hidden", borderRadius: 6, border: 0, outline: chosen === place ? "4px solid #c9f25c" : "none", outlineOffset: -4, background: "#1d2735" }}>
                <span style={{ position: "absolute", display: "block", width: `${n * 100}%`, height: `${n * 100}%`, left: `-${(piece % n) * 100}%`, top: `-${Math.floor(piece / n) * 100}%`, pointerEvents: "none" }}>{renderCard(puzzle.city)}</span>
                {chosen === place && <span style={{ position: "absolute", inset: 0, border: "4px solid #c9f25c", borderRadius: 6 }} />}
              </button>
            ))}
          </div>
          {peek && <div style={{ position: "absolute", left: 0, right: 0, top: 0, aspectRatio: "1", borderRadius: 10, overflow: "hidden" }}>{renderCard(puzzle.city)}</div>}
        </div>
        <div style={{ marginTop: 10, fontSize: 12, color: "#6b7a90", textAlign: "center" }}>{L("Нажмите два кусочка, чтобы поменять их местами", "Tap two pieces to swap them")}</div>
        <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
          <button onClick={() => setPeek(!peek)} style={{ ...button("#c9f25c", "#1d2735"), flex: 1 }}>{peek ? L("Вернуться к пазлу", "Back to puzzle") : L("👁 Посмотреть образец", "👁 Show the picture")}</button>
          <button onClick={() => { setSaved({ ...today, puzzle: null }); setScreen("menu"); }} style={{ ...button("#eef2f7", "#1d2735"), flex: 1 }}>{L("Другая открытка", "Another one")}</button>
        </div>
      </>
    );
  } else if (screen.startsWith("done:")) {
    body = (
      <>
        {header(L("Готово! 🎉", "Done! 🎉"))}
        <div style={{ aspectRatio: "1", borderRadius: 16, overflow: "hidden" }}>{renderCard(screen.slice(5))}</div>
        <button onClick={() => setScreen("menu")} style={{ ...button("#315da8", "#fff"), width: "100%", marginTop: 12 }}>{L("Ещё поиграть", "Play again")}</button>
      </>
    );
  }

  return (
    <>
      <button onClick={() => { onTap?.(); setScreen("menu"); }} style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", margin: "0 0 14px", padding: "14px 14px", border: 0, borderRadius: 20, background: "linear-gradient(135deg,#243b7a,#6a3fa0)", color: "#fff", textAlign: "left" }}>
        <span style={{ fontSize: 30 }}>⛺</span>
        <span style={{ flex: 1, minWidth: 0 }}>
          <b style={{ display: "block", fontSize: 14 }}>{L("Привал: кроссворд и пазлы", "Rest stop: crossword and puzzles")}</b>
          <span style={{ display: "block", marginTop: 2, fontSize: 11, opacity: 0.85 }}>{L(`Доступно игр: ${left} · монеты за сегодня: ${earned}/${DAY_LIMIT}`, `Games: ${left} · coins today: ${earned}/${DAY_LIMIT}`)}</span>
        </span>
        <span style={{ fontSize: 22 }}>›</span>
      </button>
      {body && (
        <div role="dialog" aria-modal="true" style={{ position: "fixed", inset: 0, zIndex: 70, overflowY: "auto", padding: "14px 12px 24px", boxSizing: "border-box", background: "#f6f8fc", textAlign: "left" }}>
          <div style={{ maxWidth: 420, margin: "0 auto" }}>{body}</div>
        </div>
      )}
    </>
  );
}
