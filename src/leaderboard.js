// Общий «Топ участников» на Firebase. Работает через обычные веб-запросы, без дополнительных библиотек.
// Эти настройки не являются паролем: доступ ограничивают правила (Rules) в Firestore.
const API_KEY = "AIzaSyBpZJv5NIjFD5H6H1X3QZUToCV9BwhfN_U";
const PROJECT = "world-in-walk";
const DOCS = `projects/${PROJECT}/databases/(default)/documents`;
const BASE = "https://firestore.googleapis.com/v1/";
export const TOP_LIMIT = 50;

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("OFFLINE");
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = Array.isArray(data) ? data[0]?.error : data.error;
    throw new Error(error?.status || error?.message || `HTTP_${response.status}`);
  }
  return data;
}

let cache = { uid: "", token: "", until: 0, refresh: "" };

// Вход без пароля: первый раз создаётся анонимный участник, потом тот же самый по refresh-ключу
export async function signIn(saved) {
  if (saved?.refresh && cache.refresh === saved.refresh && Date.now() < cache.until) return cache;
  if (saved?.refresh) {
    const data = await request(`https://securetoken.googleapis.com/v1/token?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: `grant_type=refresh_token&refresh_token=${encodeURIComponent(saved.refresh)}`,
    });
    cache = { uid: data.user_id, token: data.id_token, refresh: data.refresh_token, until: Date.now() + 50 * 60000 };
  } else {
    const data = await request(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${API_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ returnSecureToken: true }),
    });
    cache = { uid: data.localId, token: data.idToken, refresh: data.refreshToken, until: Date.now() + 50 * 60000 };
  }
  return cache;
}

const headers = (session) => ({ "Content-Type": "application/json", Authorization: `Bearer ${session.token}` });
const collectionOf = (period, week) =>
  period === "week" ? { parent: `${DOCS}/weeks/${week}`, id: "players" } : { parent: DOCS, id: "total" };
const pathOf = (period, week, uid) => {
  const { parent, id } = collectionOf(period, week);
  return `${parent}/${id}/${uid}`;
};

// Маленькая квадратная копия аватарки (96×96), чтобы список грузился быстро
let thumbCache = { source: "", value: "" };
export async function makeThumb(source) {
  if (!source) return "";
  if (thumbCache.source === source) return thumbCache.value;
  const value = await new Promise((resolve) => {
    const image = new Image();
    image.onload = () => {
      const size = 96;
      const side = Math.min(image.width, image.height);
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      context.fillStyle = "#fff";
      context.fillRect(0, 0, size, size);
      context.drawImage(image, (image.width - side) / 2, (image.height - side) / 2, side, side, 0, 0, size, size);
      const result = canvas.toDataURL("image/jpeg", 0.72);
      resolve(result.length <= 20000 ? result : "");
    };
    image.onerror = () => resolve("");
    image.src = source;
  });
  thumbCache = { source, value };
  return value;
}

// Возвращает false, если сервер не принял фото (старые правила), а шаги сохранены без него
export async function saveScore(session, period, week, name, steps, avatar = "") {
  const write = (photo) =>
    request(`${BASE}${pathOf(period, week, session.uid)}`, {
      method: "PATCH",
      headers: headers(session),
      body: JSON.stringify({
        fields: {
          name: { stringValue: name },
          steps: { integerValue: String(Math.max(0, Math.round(steps))) },
          updatedAt: { timestampValue: new Date().toISOString() },
          ...(photo ? { avatar: { stringValue: photo } } : {}),
        },
      }),
    });
  try {
    await write(avatar);
    return true;
  } catch (error) {
    if (!avatar || error.message !== "PERMISSION_DENIED") throw error;
    await write("");
    return false;
  }
}

export async function removeScore(session, period, week) {
  await request(`${BASE}${pathOf(period, week, session.uid)}`, { method: "DELETE", headers: headers(session) });
}

// Первые TOP_LIMIT участников и моё место (сколько людей прошли больше меня + 1)
export async function loadTop(session, period, week, mySteps) {
  const { parent, id } = collectionOf(period, week);
  const from = [{ collectionId: id }];
  const [rows, above] = await Promise.all([
    request(`${BASE}${parent}:runQuery`, {
      method: "POST",
      headers: headers(session),
      body: JSON.stringify({ structuredQuery: { from, orderBy: [{ field: { fieldPath: "steps" }, direction: "DESCENDING" }], limit: TOP_LIMIT } }),
    }),
    request(`${BASE}${parent}:runAggregationQuery`, {
      method: "POST",
      headers: headers(session),
      body: JSON.stringify({
        structuredAggregationQuery: {
          structuredQuery: { from, where: { fieldFilter: { field: { fieldPath: "steps" }, op: "GREATER_THAN", value: { integerValue: String(Math.round(mySteps)) } } } },
          aggregations: [{ alias: "count", count: {} }],
        },
      }),
    }),
  ]);
  const list = rows
    .filter((row) => row.document)
    .map((row) => ({
      uid: row.document.name.split("/").pop(),
      name: row.document.fields?.name?.stringValue || "?",
      steps: Number(row.document.fields?.steps?.integerValue || 0),
      // принимаем только картинки, вставленные прямо в запись, без внешних ссылок
      avatar: /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(row.document.fields?.avatar?.stringValue || "") ? row.document.fields.avatar.stringValue : "",
    }));
  const count = Number(above[0]?.result?.aggregateFields?.count?.integerValue || 0);
  return { list, place: count + 1 };
}
