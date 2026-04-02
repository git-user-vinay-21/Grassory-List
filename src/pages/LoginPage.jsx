import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/UserProvider";
import { Link, useLocation, useNavigate } from "react-router-dom";

function LoginPage() {
  const { login, error, setError } = useContext(UserContext);
  const location = useLocation();
  const navigate = useNavigate();

  const [userData, setUserData] = useState({
    email: "",
    password: "",
  });

  const registered = new URLSearchParams(location.search).get("registered");

  useEffect(() => {
    setError("");
  }, [setError]);

  const deriveEmailFromUsername = (username) => {
    const trimmed = String(username || "").trim().toLowerCase();
    if (!trimmed) return "";

    if (trimmed.includes("@")) return trimmed;

    const safe = trimmed.replace(/\s+/g, "");
    return safe ? `${safe}@grossary.local` : "";
  };

  const changeHandler = (e) => {
    setUserData({ ...userData, [e.target.name]: e.target.value });
    if (error) setError("");
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    const identifier = String(userData.email || "").trim();
    const payload = {
      ...userData,
      email: identifier.includes("@")
        ? identifier.toLowerCase()
        : deriveEmailFromUsername(identifier),
    };

    let isLoggedIn = await login(payload);

    if (
      !isLoggedIn &&
      identifier.includes("@") &&
      !identifier.toLowerCase().endsWith("@grossary.local")
    ) {
      const legacyDerived = `${identifier.toLowerCase()}@grossary.local`;
      isLoggedIn = await login({ ...userData, email: legacyDerived });
    }

    if (isLoggedIn) {
      navigate("/"); // home la redirect
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
      <form onSubmit={submitHandler} className="w-50 card p-4 shadow gap-3">

        <h2 className="text-center">Login</h2>

        {registered && (
          <div className="alert alert-success text-center">
            Registration successful. Please login.
          </div>
        )}

        {error && <div className="alert alert-danger">{error}</div>}

        <input
          type="text"
          name="email"
          placeholder="Enter Email / Username"
          value={userData.email}
          onChange={changeHandler}
          className="form-control"
          required
        />

        <input
          type="password"
          name="password"
          placeholder="Enter Password"
          value={userData.password}
          onChange={changeHandler}
          className="form-control"
          required
        />

        <button type="submit" className="btn btn-primary">
          Login
        </button>

        <p className="text-center">
          Don’t have an account? <Link to="/register">Register</Link>
        </p>

      </form>
    </div>
  );
}

export default LoginPage;


