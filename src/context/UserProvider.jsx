import React, { useState, createContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { pushActivity, setLastLoginNow } from "../utils/activity.js";

export const UserContext = createContext();

function UserProvider({ children }) {
  const navigator = useNavigate();

  const [auth, setAuth] = useState(
    JSON.parse(localStorage.getItem("auth")) || false
  );
  const [error, setError] = useState("");

  const updateFooterImageIndex = () => {
    const current = Number(localStorage.getItem("footerImageIndex") || "0");
    localStorage.setItem("footerImageIndex", String(current + 1));
  };

  /* ================= LOGIN ================= */
  const login = async (payload) => {
    try {
      const res = await axios.post(
        "http://localhost:3000/api/users/login",
        payload
      );

      if (res.data.success) {
        const existingUser =
          JSON.parse(localStorage.getItem("currentUser") || "{}") || {};
        const existingEmail = (existingUser.email || "").toLowerCase();
        const loginEmail = (payload.email || "").toLowerCase();

        localStorage.setItem("auth", "true");
        localStorage.setItem("token", res.data.token);
        localStorage.setItem(
          "currentUser",
          JSON.stringify(
            existingEmail && loginEmail && existingEmail === loginEmail
              ? { ...existingUser, email: payload.email }
              : { email: payload.email }
          )
        );
        updateFooterImageIndex();
        setLastLoginNow();
        pushActivity("Logged in");
        setAuth(true);
        setError("");
        navigator("/");
        return true;
      }
      return false;
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
      return false;
    }
  };

  /* ================= REGISTER ================= */
  const register = async (payload) => {
    try {
      const res = await axios.post(
        "http://localhost:3000/api/users/register",
        payload
      );

      if (res.data?.success) {
        const safeUser = {
          name: payload.name || "",
          username: payload.username || "",
          email: payload.email || "",
          phone: payload.phone || "",
          state: payload.state || "",
        };
        localStorage.setItem("currentUser", JSON.stringify(safeUser));
      }

      return res.data;
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  /* ================= LOGOUT ================= */
  const logout = () => {
    updateFooterImageIndex();
    pushActivity("Logged out");
    localStorage.removeItem("auth");
    localStorage.removeItem("token");
    localStorage.removeItem("currentUser");
    setAuth(false);
    navigator("/login");
  };

  return (
    <UserContext.Provider
      value={{
        auth,
        login,
        logout,
        register,
        error,
        setError,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export default UserProvider;
