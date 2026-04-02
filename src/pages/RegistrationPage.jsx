import React, { useContext, useState, useEffect } from "react";
import { UserContext } from "../context/UserProvider";
import { useNavigate, Link } from "react-router-dom";

function RegisterPage() {
  const { error, register, setError } = useContext(UserContext);
  const navigate = useNavigate();
  const MAX_ATTEMPTS = 3;
  const indiaStates = [
    "Andhra Pradesh",
    "Arunachal Pradesh",
    "Assam",
    "Bihar",
    "Chhattisgarh",
    "Goa",
    "Gujarat",
    "Haryana",
    "Himachal Pradesh",
    "Jharkhand",
    "Karnataka",
    "Kerala",
    "Madhya Pradesh",
    "Maharashtra",
    "Manipur",
    "Meghalaya",
    "Mizoram",
    "Nagaland",
    "Odisha",
    "Punjab",
    "Rajasthan",
    "Sikkim",
    "Tamil Nadu",
    "Telangana",
    "Tripura",
    "Uttar Pradesh",
    "Uttarakhand",
    "West Bengal",
  ];

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [attemptsLeft, setAttemptsLeft] = useState(MAX_ATTEMPTS);

  const [userData, setUserData] = useState({
    name: "",
    username: "",
    phone: "",
    state: "Maharashtra",
    password: "",
    confirmPassword: "",
  });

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
    setMessage({ type: "", text: "" });
    if (error) setError("");
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (attemptsLeft <= 0) {
      setMessage({
        type: "danger",
        text: "Maximum 3 attempts reached. Please refresh and try again.",
      });
      return;
    }

    if (userData.password !== userData.confirmPassword) {
      setAttemptsLeft((prev) => Math.max(prev - 1, 0));
      return setMessage({ type: "danger", text: "Passwords do not match" });
    }

    try {
      setLoading(true);

      const { confirmPassword: _confirmPassword, ...payload } = userData;
      const payloadWithEmail = {
        ...payload,
        email: deriveEmailFromUsername(userData.username),
      };

      const res = await register(payloadWithEmail);

      if (res?.success) {
        setMessage({ type: "success", text: "Successfully registered" });
        setAttemptsLeft(MAX_ATTEMPTS);

        setUserData({
          name: "",
          username: "",
          phone: "",
          state: "Maharashtra",
          password: "",
          confirmPassword: "",
        });

        setTimeout(() => navigate("/login?registered=true"), 1500);
      } else {
        setAttemptsLeft((prev) => Math.max(prev - 1, 0));
        setMessage({
          type: "danger",
          text: "Registration failed. Please correct details and try again.",
        });
      }
    } catch {
      setAttemptsLeft((prev) => Math.max(prev - 1, 0));
      setMessage({ type: "danger", text: "Registration failed" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container d-flex justify-content-center align-items-center" style={{ height: "100vh" }}>
      <form onSubmit={submitHandler} className="w-50 card p-4 shadow gap-3">

        <h2 className="text-center">Register</h2>

        {/* ❌ Global error */}
        {error && <div className="alert alert-danger">{error}</div>}

        {/* ✅ Local message */}
        {message.text && (
          <div className={`alert alert-${message.type} text-center`}>
            {message.text}
          </div>
        )}

        <div className={`small text-${attemptsLeft > 0 ? "secondary" : "danger"} text-center`}>
          Attempts left: {attemptsLeft}/{MAX_ATTEMPTS}
        </div>

        {["name", "username", "phone", "password", "confirmPassword"].map((field) => (
          <input
            key={field}
            type={
              field.includes("password")
                ? "password"
                : field === "phone"
                ? "tel"
                : "text"
            }
            name={field}
            placeholder={`Enter ${field.replace(/([A-Z])/g, " $1")}`}
            value={userData[field]}
            onChange={changeHandler}
            className="form-control"
            required
          />
        ))}

        <select
          name="state"
          value={userData.state}
          onChange={changeHandler}
          className="form-control"
          required
        >
          {indiaStates.map((state) => (
            <option key={state} value={state}>
              {state}
            </option>
          ))}
        </select>

        <div className="small text-muted text-center">
          From: <span className="fw-semibold">{userData.state}</span>, India
        </div>

        <button
          type="submit"
          className="btn btn-primary"
          disabled={loading || attemptsLeft <= 0}
        >
          {loading ? "Registering..." : "Register"}
        </button>

        <p className="text-center">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </div>
  );
}

export default RegisterPage;
