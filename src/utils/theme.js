const THEME_KEY = "theme";

export const getStoredTheme = () => {
  const value = String(localStorage.getItem(THEME_KEY) || "").toLowerCase();
  return value === "dark" ? "dark" : "light";
};

export const applyTheme = (theme) => {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-bs-theme", next);
};

export const setStoredTheme = (theme) => {
  const next = theme === "dark" ? "dark" : "light";
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
  return next;
};

export const toggleTheme = () => {
  const current = getStoredTheme();
  return setStoredTheme(current === "dark" ? "light" : "dark");
};

