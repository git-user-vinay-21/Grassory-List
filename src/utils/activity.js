const ACTIVITY_KEY = "recentActivity";
const LAST_LOGIN_KEY = "lastLoginAt";

const safeParse = (value, fallback) => {
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
};

export const getLastLoginAt = () => localStorage.getItem(LAST_LOGIN_KEY) || "";

export const setLastLoginNow = () => {
  const iso = new Date().toISOString();
  localStorage.setItem(LAST_LOGIN_KEY, iso);
  return iso;
};

export const getRecentActivity = (limit = 8) => {
  const list = safeParse(localStorage.getItem(ACTIVITY_KEY) || "[]", []);
  return Array.isArray(list) ? list.slice(0, limit) : [];
};

export const pushActivity = (message) => {
  const item = {
    id: `${Date.now()}_${Math.random().toString(16).slice(2)}`,
    message: String(message || "").trim(),
    at: new Date().toISOString(),
  };

  const existing = safeParse(localStorage.getItem(ACTIVITY_KEY) || "[]", []);
  const next = [item, ...(Array.isArray(existing) ? existing : [])].slice(0, 20);
  localStorage.setItem(ACTIVITY_KEY, JSON.stringify(next));
  return item;
};

