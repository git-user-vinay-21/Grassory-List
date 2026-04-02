import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import logo from "../assets/Logo.png";

function ProfilePage() {
  const navigate = useNavigate();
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

  const [user, setUser] = useState({
    id: "",
    name: "",
    username: "",
    email: "",
    phone: "",
    state: "",
    active: true,
    image: "",
  });
  const [loading, setLoading] = useState(true);

  const now = new Date();
  const currentDateLabel = now.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  const fallbackLogo = logo;
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser") || "{}") || {};

  const loginEmail = currentUser.email || "";
  const loginUsername =
    currentUser.username ||
    (loginEmail.includes("@") ? loginEmail.split("@")[0] : "");
  const loginPhone = currentUser.phone || "";
  const loginState = currentUser.state || "";

  const profileImage = user.image?.trim() ? user.image : fallbackLogo;
  const registeredEmail =
    user.email?.trim() || loginEmail || "Email not registered";
  const visibleUsername = user.username?.trim() || loginUsername || "user";
  const visibleState = indiaStates.includes(user.state?.trim())
    ? user.state.trim()
    : indiaStates.includes(loginState?.trim())
    ? loginState.trim()
    : "Maharashtra";
  const visiblePhone = user.phone?.trim() || loginPhone?.trim() || "";

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/user/profile");
      const profileData =
        response.data?.user || response.data?.data || response.data;

      if (profileData) {
        setUser({
          id: profileData.id || profileData._id || profileData.username || "",
          name: profileData.name || "",
          username: profileData.username || "",
          email: profileData.email || "",
          phone: profileData.phone || "",
          state: profileData.state || "",
          active:
            typeof profileData.active === "boolean" ? profileData.active : true,
          image: profileData.image || "",
        });
      }
    } catch {
      console.log("Backend not connected. Showing demo data.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="container d-flex justify-content-center align-items-center" style={{ minHeight: "60vh" }}>
        <svg width="64" height="64" viewBox="0 0 100 100" role="img" aria-label="Loading">
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="none"
            stroke="rgba(255, 193, 7, 0.25)"
            strokeWidth="10"
          />
          <circle
            cx="50"
            cy="50"
            r="36"
            fill="none"
            stroke="#ffc107"
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray="56 226"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 50 50"
              to="360 50 50"
              dur="0.9s"
              repeatCount="indefinite"
            />
          </circle>
        </svg>
      </div>
    );
  }

  return (
    <div className="container d-flex justify-content-center mt-4">
      <div className="card shadow-sm" style={{ width: "360px" }}>
        <div className="card-body">
          <div className="text-center position-relative">
            <span
              className={`position-absolute top-0 end-0 badge rounded-pill ${
                user.active ? "bg-success" : "bg-secondary"
              }`}
            >
              * {user.active ? "Active User" : "Offline"}
            </span>

            <img
              src={profileImage}
              alt="profile"
              className="rounded-circle mt-3"
              width="110"
              height="110"
              style={{ objectFit: "cover" }}
              onError={(e) => {
                e.currentTarget.src = fallbackLogo;
              }}
            />

            <h5 className="mt-3 mb-0">{user.name || visibleUsername}</h5>
            <p className="text-muted small mb-2">@{visibleUsername}</p>

            <button className="btn btn-outline-secondary w-100 btn-sm">
              Preview Profile
            </button>
          </div>

          <hr />

          <div>
            <div className="d-flex justify-content-between mb-2">
              <span>Username</span>
              <span className="fw-semibold">@{visibleUsername}</span>
            </div>

            <div className="d-flex justify-content-between mb-2">
              <span>Registered Email</span>
              <span className="fw-semibold">{registeredEmail}</span>
            </div>

            <div className="d-flex justify-content-between mb-2">
              <span>Phone</span>
              <span className="fw-semibold">
                {visiblePhone || "Not provided"}
              </span>
            </div>

            <div className="d-flex justify-content-between mb-2">
              <span>From</span>
              <span className="fw-semibold">{visibleState}, India</span>
            </div>

            <div className="d-flex justify-content-between mb-2">
              <span>Today</span>
              <span className="fw-semibold">{currentDateLabel}</span>
            </div>

            <button
              className="btn btn-outline-secondary w-100 btn-sm"
              onClick={() => navigate("/product")}
            >
              Go to Product Page
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
