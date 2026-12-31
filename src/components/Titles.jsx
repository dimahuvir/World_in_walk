import { useId } from "react";

// Титулы: список, редкости и значки. Чем реже титул, тем богаче значок.
//  обычный — круг, редкий — шестигранник, эпический — щит с крыльями, легендарный — герб с короной и лучами

export const RARITY = {
  common: { name: ["Обычный", "Common"], color: "#b9794a", rim: ["#f6c79a", "#9a5b30"], text: "#8a5230", soft: "#fbeee4" },
  rare: { name: ["Редкий", "Rare"], color: "#4c86d8", rim: ["#f2f7ff", "#7f97bd"], text: "#2f62a8", soft: "#e8f1fd" },
  epic: { name: ["Эпический", "Epic"], color: "#8a4fd0", rim: ["#fff0b0", "#c58a14"], text: "#6a32ae", soft: "#f2e9fd" },
  legendary: { name: ["Легендарный", "Legendary"], color: "#e0562a", rim: ["#fff7c8", "#e59a00"], text: "#b83c12", soft: "#fff0d8" },
};

export const TITLE_GROUPS = [
  { id: "day", emoji: "👟", name: ["Рекорды дня", "Daily records"] },
  { id: "road", emoji: "🛣️", name: ["Все пройденные шаги", "Lifetime steps"] },
  { id: "fire", emoji: "🔥", name: ["Серия и отметки", "Streaks and check-ins"] },
  { id: "water", emoji: "💧", name: ["Вода", "Water"] },
  { id: "heart", emoji: "❤️", name: ["Активные минуты", "Active minutes"] },
  { id: "world", emoji: "🌍", name: ["Путешествие", "Journey"] },
  { id: "arena", emoji: "⚔️", name: ["Дуэли", "Duels"] },
  { id: "glory", emoji: "👑", name: ["Слава", "Glory"] },
];

const t = (id, group, rarity, ru, en, need, mottoRu, mottoEn, c1, c2, glyph) =>
  ({ id, group, rarity, name: [ru, en], need, motto: [mottoRu, mottoEn], colors: [c1, c2], glyph });

export const TITLES = [
  t("walker", "day", "common", "Ходок", "Walker", null, "Дорога начинается с шага", "Every road starts with a step", "#7fb0f5", "#2f5aa8", "feet"),
  t("sprinter", "day", "common", "Разгонщик", "Booster", { type: "record", value: 5000 }, "Уже не остановить", "No stopping now", "#62d3b0", "#1f8a6e", "chevrons"),
  t("marathon", "day", "epic", "Марафонец", "Marathoner", { type: "record", value: 15000 }, "Финиш видят упорные", "The finish is for the stubborn", "#ffd75e", "#c4771a", "flag"),
  t("titan", "day", "legendary", "Титан дороги", "Road Titan", { type: "record", value: 25000 }, "Земля гудит под ногами", "The ground rumbles", "#8a6bd8", "#24155c", "mountain"),

  t("pathfinder", "road", "common", "Первопроходец", "Pathfinder", { type: "total", value: 25000 }, "Своя тропа", "A trail of your own", "#a5d86a", "#4a7f27", "compass"),
  t("nomad", "road", "rare", "Странник", "Wanderer", { type: "total", value: 100000 }, "Дом там, где дорога", "Home is the road", "#f0b56a", "#9a5a22", "staff"),
  t("million", "road", "legendary", "Миллионник", "Millionaire", { type: "total", value: 1000000 }, "Миллион шагов — не шутка", "A million steps", "#ffcf3f", "#b8620a", "million"),

  t("roll", "fire", "common", "На разгоне", "On a roll", { type: "streak", value: 3 }, "Искра есть", "The spark is on", "#ffb45e", "#e06a1c", "spark"),
  t("blazing", "fire", "rare", "Огненный", "Blazing", { type: "streak", value: 7 }, "Неделя в огне", "A week on fire", "#ff9a4a", "#c8321c", "flame"),
  t("keeper", "fire", "rare", "Хранитель звёзд", "Star Keeper", { type: "weeks", value: 1 }, "Полная неделя отметок", "A full week of check-ins", "#ff8a6a", "#8f1f4a", "lantern"),
  t("torch", "fire", "epic", "Звездочёт", "Stargazer", { type: "checkin", value: 30 }, "Тридцать звёзд в копилке", "Thirty stars collected", "#6a4fc0", "#1f1650", "torch"),
  t("phoenix", "fire", "legendary", "Феникс", "Phoenix", { type: "streak", value: 30 }, "Месяц без единого пропуска", "A month without a miss", "#ff5a4a", "#7a0f3c", "phoenix"),

  t("drop", "water", "common", "Капелька", "Droplet", { type: "water", value: 3 }, "Первые полные дни", "First full days", "#8fd3ff", "#2f7fd0", "drop"),
  t("spring", "water", "rare", "Родник", "Spring water", { type: "water", value: 14 }, "Чистая привычка", "A clean habit", "#4fd3d0", "#146f9a", "waves"),
  t("ocean", "water", "epic", "Повелитель океана", "Ocean Lord", { type: "water", value: 40 }, "Волны слушаются тебя", "The waves obey", "#3f8fe0", "#0f2f6a", "trident"),

  t("lively", "heart", "common", "Бодрый", "Lively", { type: "active", value: 3 }, "Сердце проснулось", "The heart woke up", "#8fe27a", "#2f8a4a", "stopwatch"),
  t("tireless", "heart", "rare", "Неутомимый", "Tireless", { type: "active", value: 14 }, "Второе дыхание", "Second wind", "#ffc94a", "#e0562a", "bolt"),
  t("ironheart", "heart", "epic", "Железное сердце", "Iron Heart", { type: "active", value: 40 }, "Бьётся ровно и сильно", "Steady and strong", "#ff6f91", "#8a1640", "heart"),

  t("traveler", "world", "common", "Путешественник", "Traveler", { type: "city", value: 2 }, "Одесса, Киев, Минск", "Odesa, Kyiv, Minsk", "#ffa97a", "#c0485a", "suitcase"),
  t("voyager", "world", "rare", "Морской волк", "Sea Wolf", { type: "city", value: 5 }, "Доплыл до Хельсинки", "Sailed to Helsinki", "#6fb6e8", "#1c3f78", "anchor"),
  t("globe", "world", "legendary", "Вокруг света", "Around the World", { type: "city", value: 25 }, "Кругосветка замкнута", "The circle is complete", "#3fc6a0", "#0f3f6a", "globe"),

  t("duelist", "arena", "rare", "Дуэлянт", "Duelist", { type: "duel", value: 3 }, "Вызов принят", "Challenge accepted", "#b0bccf", "#46566f", "swords"),
  t("champion", "arena", "epic", "Чемпион арены", "Arena Champion", { type: "duel", value: 15 }, "Соперники кончаются", "Rivals are running out", "#e0455a", "#5a0f22", "cup"),

  t("collector", "glory", "rare", "Коллекционер", "Collector", { type: "cards", value: 3 }, "Карта к карте", "Card by card", "#b79cf0", "#5f37b0", "cards"),
  t("legend", "glory", "epic", "Легенда", "Legend", { type: "level", value: 5 }, "О тебе уже говорят", "People talk about you", "#7a4cc7", "#26145f", "star"),
  t("myth", "glory", "legendary", "Миф", "Myth", { type: "level", value: 15 }, "Таких не бывает", "No one like you", "#2fd0d8", "#3a1470", "gem"),
];

const W = "#fff";
const line = { fill: "none", stroke: W, strokeWidth: 3.6, strokeLinecap: "round", strokeLinejoin: "round" };
const flamePath = "M32 14c1 8 11 12 11 23 0 8-5 13-11 13s-11-5-11-13c0-5 3-9 6-12 0 4 2 5 4 5 3-4 2-10 1-16z";

// рисунки внутри значка (поле 64×64, центр 32,32)
const GLYPHS = {
  feet: () => (
    <g fill={W}>
      <ellipse cx="25" cy="29" rx="5.4" ry="8.4" transform="rotate(-12 25 29)" />
      <ellipse cx="24" cy="42.5" rx="3.8" ry="3.4" />
      <ellipse cx="39" cy="23" rx="5.4" ry="8.4" transform="rotate(12 39 23)" />
      <ellipse cx="40" cy="36.5" rx="3.8" ry="3.4" />
    </g>
  ),
  chevrons: () => (
    <g {...line} strokeWidth="5">
      <path d="M23 21l11 11-11 11" />
      <path d="M36 21l11 11-11 11" opacity=".7" />
      <path d="M14 27h5M12 32h6M14 37h5" strokeWidth="2.6" opacity=".7" />
    </g>
  ),
  flag: () => (
    <g>
      <path d="M21 16v34" {...line} />
      <path d="M22 17h24v17H22z" fill={W} />
      {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => ((r + c) % 2 ? <rect key={`${r}${c}`} x={22 + c * 6} y={17 + r * 5.7} width="6" height="5.7" fill="#3a2a0a" /> : null)))}
    </g>
  ),
  mountain: () => (
    <g>
      <path d="M12 47l15-25 8 12 5-7 12 20z" fill={W} />
      <path d="M27 22l-5.500 9 4-2 3 3 3.500-3.500z" fill="#9db4e8" />
      <path d="M27 22v-9l10 3-10 3" fill="#ffd23f" stroke="#ffd23f" strokeWidth="1.5" strokeLinejoin="round" />
    </g>
  ),
  compass: () => (
    <g>
      <circle cx="32" cy="32" r="16" {...line} />
      <path d="M41 23l-6 12-12 6 6-12z" fill={W} />
      <path d="M41 23l-6 12-6-6z" fill="#ff5a4a" />
      <circle cx="32" cy="32" r="2" fill="#2b3347" />
    </g>
  ),
  staff: () => (
    <g>
      <path d="M40 50V20q0-7-6-7t-6 6" {...line} />
      <path d="M16 28q0-6 7-6t7 6v12q0 4-7 4t-7-4z" fill={W} />
      <path d="M16 31h14" stroke="#9a5a22" strokeWidth="2.4" />
      <path d="M30 27l10-4" {...line} strokeWidth="2.4" />
    </g>
  ),
  million: () => (
    <g>
      <text x="32" y="36" textAnchor="middle" fontSize="22" fontWeight="900" fill={W} fontFamily="system-ui,sans-serif">1M</text>
      <path d="M17 43h30" {...line} strokeWidth="3" />
      <circle cx="24" cy="49" r="2" fill={W} />
      <circle cx="32" cy="49" r="2" fill={W} />
      <circle cx="40" cy="49" r="2" fill={W} />
    </g>
  ),
  spark: () => (
    <g>
      <path d="M36 12L20 36h10l-3 16 18-26H34z" fill="#ffe66a" stroke={W} strokeWidth="2" strokeLinejoin="round" />
    </g>
  ),
  flame: () => (
    <g>
      <path d={flamePath} fill="#ffe27a" stroke={W} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 33c1 4 6 6 6 11 0 4-3 6-6 6s-6-2-6-6c0-3 3-5 4-8 1 2 2 2 3 2 0-2 0-3-1-5z" fill="#ff6a2a" />
    </g>
  ),
  lantern: () => (
    <g>
      <path d="M26 18q6-9 12 0" {...line} strokeWidth="2.6" />
      <path d="M21 19h22v5H21zM21 45h22v5H21z" fill={W} />
      <path d="M24 24h16l-1 21H25z" fill="rgba(255,255,255,.28)" stroke={W} strokeWidth="2.4" />
      <path d="M32 28c1 4 5 5 5 10 0 3-2 5-5 5s-5-2-5-5c0-4 4-6 5-10z" fill="#ffe27a" />
    </g>
  ),
  torch: () => (
    <g>
      <path d="M27 33h10l-3 19h-4z" fill={W} />
      <path d="M23 30h18v5H23z" fill="#ffd23f" />
      <path d="M32 9c2 6 9 8 9 14 0 5-4 8-9 8s-9-3-9-8c0-4 2-6 4-8 0 2 2 3 3 3 2-3 2-6 2-9z" fill="#ffb02e" stroke="#fff3c0" strokeWidth="1.5" />
    </g>
  ),
  phoenix: () => (
    <g>
      <path d="M32 24c-6 1-11-2-19-9 0 9 4 14 9 16-4 1-7 0-10-2 2 9 9 13 15 12l-2 5c3 0 5-1 7-3 2 2 4 3 7 3l-2-5c6 1 13-3 15-12-3 2-6 3-10 2 5-2 9-7 9-16-8 7-13 10-19 9z" fill="#ffd23f" stroke={W} strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M32 46q-1 6-6 9M32 46v9M32 46q1 6 6 9" {...line} stroke="#ffb02e" strokeWidth="2.6" />
      <circle cx="32" cy="22" r="6" fill="#ffd23f" stroke={W} strokeWidth="1.6" />
      <path d="M32 16q-1-5 3-7 0 4-1 7" fill="#ff8a2a" />
      <circle cx="30" cy="21" r="1.3" fill="#2b3347" />
    </g>
  ),
  drop: () => (
    <g>
      <path d="M32 13c8 11 13 18 13 25a13 13 0 0 1-26 0c0-7 5-14 13-25z" fill={W} />
      <path d="M25 38a7 7 0 0 0 6 7" fill="none" stroke="#4a9be8" strokeWidth="3" strokeLinecap="round" />
    </g>
  ),
  waves: () => (
    <g>
      <path d="M32 11c6 8 10 13 10 18a10 10 0 0 1-20 0c0-5 4-10 10-18z" fill={W} />
      <path d="M14 45q4.500-4 9 0t9 0t9 0t9 0" {...line} />
      <path d="M20 52q4-3.500 8 0t8 0t8 0" {...line} opacity=".7" />
    </g>
  ),
  trident: () => (
    <g>
      <path d="M32 14v36M20 18v8q0 9 12 9t12-9v-8" {...line} stroke="#ffe27a" />
      <path d="M32 10l-4.500 8h9zM20 13l-4 7h8zM44 13l-4 7h8z" fill="#ffe27a" />
      <path d="M16 49q4-4 8 0t8 0t8 0t8 0" {...line} strokeWidth="2.6" />
    </g>
  ),
  stopwatch: () => (
    <g>
      <circle cx="32" cy="36" r="14" {...line} />
      <path d="M32 27v9l7 4M28 15h8M32 15v7M43 23l3-3" {...line} />
    </g>
  ),
  bolt: () => (
    <g>
      <circle cx="32" cy="32" r="17" {...line} strokeDasharray="22 8" strokeWidth="3" />
      <path d="M35 17L23 35h8l-2 13 13-19h-9z" fill={W} />
    </g>
  ),
  heart: () => (
    <g>
      <path d="M32 50C10 35 14 17 24 17q6 0 8 6 2-6 8-6c10 0 14 18-8 33z" fill={W} />
      <path d="M15 33h10l3-7 5 14 4-9 2 2h10" fill="none" stroke="#e0245e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </g>
  ),
  suitcase: () => (
    <g>
      <path d="M25 22v-5q0-3 3-3h8q3 0 3 3v5" {...line} strokeWidth="3" />
      <rect x="15" y="22" width="34" height="26" rx="5" fill={W} />
      <path d="M23 22v26M41 22v26" stroke="#c0485a" strokeWidth="3" />
      <circle cx="32" cy="34" r="4" fill="#ffd23f" />
    </g>
  ),
  anchor: () => (
    <g {...line}>
      <circle cx="32" cy="17" r="4.500" />
      <path d="M32 22v29M23 28h18M16 38q2 13 16 13t16-13M12 41l4-4 5 3M52 41l-4-4-5 3" />
    </g>
  ),
  globe: () => (
    <g>
      <circle cx="32" cy="32" r="15" {...line} strokeWidth="2.6" />
      <ellipse cx="32" cy="32" rx="7" ry="15" {...line} strokeWidth="2" />
      <path d="M18 27h28M18 38h28" {...line} strokeWidth="2" />
      <ellipse cx="32" cy="32" rx="23" ry="8" transform="rotate(-24 32 32)" fill="none" stroke="#ffd23f" strokeWidth="2.4" />
      <circle cx="51" cy="20" r="3.400" fill="#ffd23f" />
    </g>
  ),
  swords: () => (
    <g>
      <path d="M17 15l26 27M47 15L21 42" {...line} strokeWidth="4.600" />
      <path d="M38 48l11-11M26 48L15 37" {...line} stroke="#ffd23f" />
      <path d="M45 44l5 6M19 44l-5 6" {...line} stroke="#ffd23f" />
    </g>
  ),
  cup: () => (
    <g>
      <path d="M22 15h20v12q0 11-10 11t-10-11z" fill="#ffd23f" stroke={W} strokeWidth="2" />
      <path d="M22 19h-7q0 10 9 11M42 19h7q0 10-9 11" {...line} strokeWidth="2.6" />
      <path d="M32 38v7M23 49h18" {...line} strokeWidth="4" />
      <path d="M32 19l2 4 4.400.6-3.200 3 .8 4.400-4-2.100-4 2.100.8-4.400-3.200-3 4.400-.6z" fill={W} />
    </g>
  ),
  cards: () => (
    <g stroke="#3d2380" strokeWidth="1.2">
      <rect x="19" y="18" width="18" height="26" rx="3" fill="#e0d0ff" transform="rotate(-18 28 31)" />
      <rect x="23" y="16" width="18" height="26" rx="3" fill="#f2ebff" transform="rotate(-3 32 30)" />
      <rect x="27" y="17" width="18" height="26" rx="3" fill={W} transform="rotate(13 36 31)" />
      <path d="M36.500 24l2 4 4.500.7-3.200 3.200.8 4.400-4.100-2.100-4 2.100.8-4.400-3.200-3.200 4.400-.7z" fill="#ffd23f" transform="rotate(13 36 31)" />
    </g>
  ),
  star: () => (
    <g>
      <path d="M32 13l5.500 12 13 1.400-9.700 8.800 2.700 12.800L32 41.500 20.500 48l2.700-12.800-9.700-8.800 13-1.400z" fill="#ffd23f" stroke={W} strokeWidth="2" strokeLinejoin="round" />
      <circle cx="32" cy="32" r="3.500" fill={W} />
    </g>
  ),
  gem: () => (
    <g stroke={W} strokeWidth="2" strokeLinejoin="round">
      <path d="M20 19h24l9 11-21 23-21-23z" fill="#8ff0f5" />
      <path d="M11 30h42M20 19l5 11 7 23 7-23 5-11M25 30l7-11 7 11" fill="none" />
    </g>
  ),
};

const SHAPES = {
  common: "M32 4a28 28 0 1 1 0 56a28 28 0 1 1 0-56z",
  rare: "M32 3L57 17.500V46.500L32 61L7 46.500V17.500z",
  epic: "M32 3L56 11V33C56 48 45 57 32 62C19 57 8 48 8 33V11z",
  legendary: "M32 5l9 5 11 1 2 11 6 10-6 10-2 11-11 2-9 6-9-6-11-2-2-11-6-10 6-10 2-11 11-1z",
};

export function TitleBadge({ id, size = 56, locked = false }) {
  const item = TITLES.find((entry) => entry.id === id) || TITLES[0];
  const rarity = RARITY[item.rarity];
  const key = `ttl-${useId().replace(/:/g, "")}`;
  const shape = SHAPES[item.rarity];
  const legendary = item.rarity === "legendary";
  const epic = item.rarity === "epic";
  const Glyph = GLYPHS[item.glyph];
  return (
    <svg viewBox="-12 -10 88 84" width={size * 1.3} height={size * 1.24} aria-hidden="true" style={{ display: "inline-block", verticalAlign: "middle", flex: "none", overflow: "visible", filter: locked ? "grayscale(1) opacity(.5)" : `drop-shadow(0 ${size > 40 ? 4 : 1}px ${size > 40 ? 5 : 1}px ${rarity.color}88)` }}>
      <defs>
        <linearGradient id={`${key}-b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={item.colors[0]} />
          <stop offset="1" stopColor={item.colors[1]} />
        </linearGradient>
        <linearGradient id={`${key}-r`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={rarity.rim[0]} />
          <stop offset=".5" stopColor={rarity.rim[1]} />
          <stop offset="1" stopColor={rarity.rim[0]} />
        </linearGradient>
      </defs>
      {legendary && !locked && size > 40 && (
        <g fill="#ffd75e" opacity=".75">
          {Array.from({ length: 12 }, (_, i) => <path key={i} d="M29 -8h6L32 16z" transform={`rotate(${i * 30} 32 32)`} />)}
          <animateTransform attributeName="transform" type="rotate" from="0 32 32" to="360 32 32" dur="18s" repeatCount="indefinite" />
        </g>
      )}
      {(epic || legendary) && (
        <g fill={`url(#${key}-r)`} stroke={rarity.rim[1]} strokeWidth=".8">
          <path d="M12 20C0 18-8 10-11 1c6 4 11 4 15 3-4 5-2 8 4 10-5 1-5 4 4 6z" />
          <path d="M52 20c12-2 20-10 23-19-6 4-11 4-15 3 4 5 2 8-4 10 5 1 5 4-4 6z" />
        </g>
      )}
      <path d={shape} fill={`url(#${key}-r)`} />
      <g transform="translate(32 32) scale(.84) translate(-32 -32)">
        <path d={shape} fill={`url(#${key}-b)`} />
      </g>
      <path d="M13 20q8-13 19-13t19 13q-9-5-19-5t-19 5z" fill="#fff" opacity=".2" />
      <Glyph />
      {legendary && <path d="M20 5L17-8l9 6 6-9 6 9 9-6-3 13z" fill={`url(#${key}-r)`} stroke="#b06a00" strokeWidth="1.2" strokeLinejoin="round" />}
      {item.rarity !== "common" && (
        <g>
          <path d="M9 53h46l-5 6 5 6H9l5-6z" fill={rarity.color} stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" />
          {Array.from({ length: item.rarity === "rare" ? 1 : epic ? 2 : 3 }, (_, i, all = item.rarity === "rare" ? 1 : epic ? 2 : 3) => (
            <path key={i} d="M0-4l1.200 2.600 2.800.3-2.100 1.900.6 2.800L0 2.200l-2.500 1.400.6-2.800L-4-1.100l2.800-.3z" fill="#fff" transform={`translate(${32 + (i - (all - 1) / 2) * 11} 59)`} />
          ))}
        </g>
      )}
      {locked && size > 40 && (
        <g>
          <circle cx="54" cy="46" r="11" fill="#5a6478" stroke="#fff" strokeWidth="2" />
          <rect x="49" y="45" width="10" height="8" rx="2" fill="#fff" />
          <path d="M51 45v-2.500a3 3 0 0 1 6 0V45" fill="none" stroke="#fff" strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
}
