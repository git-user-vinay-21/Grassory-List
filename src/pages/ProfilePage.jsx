import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import logo from "../assets/Logo.png";
import TopActionAlert from "../components/common/TopActionAlert";
import { getLastLoginAt, getRecentActivity } from "../utils/activity.js";
import { getStoredTheme, setStoredTheme } from "../utils/theme.js";

const API_BASE = "http://localhost:3000";

function formatINR(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(num) ? num : 0);
}

function readBudgetTransactions() {
  try {
    const raw = localStorage.getItem("budgetTransactions") || "[]";
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function ProfilePage() {
  const navigate = useNavigate();

  const indiaStates = useMemo(
    () => [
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
    ],
    [],
  );

  const [user, setUser] = useState({
    id: "",
    name: "",
    username: "",
    email: "",
    phone: "",
    state: "Maharashtra",
    image: "",
    bio: "",
    active: true,
  });

  const [draft, setDraft] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [alert, setAlert] = useState(null);

  const [showPassword, setShowPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [theme, setTheme] = useState(getStoredTheme());

  const token = localStorage.getItem("token") || "";
  const currentUser =
    JSON.parse(localStorage.getItem("currentUser") || "{}") || {};

  const fallbackLogo = logo;
  const profileImage = user.image?.trim() ? user.image : fallbackLogo;

  const visibleUsername =
    user.username?.trim() ||
    currentUser.username?.trim() ||
    (currentUser.email?.includes("@")
      ? currentUser.email.split("@")[0]
      : "user");

  const visibleEmail = user.email?.trim() || currentUser.email || "";
  const visiblePhone = user.phone?.trim() || currentUser.phone || "";
  const visibleState = indiaStates.includes(user.state?.trim())
    ? user.state.trim()
    : indiaStates.includes(currentUser.state?.trim())
      ? currentUser.state.trim()
      : "Maharashtra";

  const lastLogin = getLastLoginAt();
  const recentActivity = getRecentActivity(6);

  const stats = useMemo(() => {
    const tx = readBudgetTransactions();
    let totalIncome = 0;
    let totalExpense = 0;

    tx.forEach((t) => {
      const amount = Number(t?.amount || 0);
      if (!Number.isFinite(amount)) return;
      if (String(t?.type).toLowerCase() === "income") totalIncome += amount;
      if (String(t?.type).toLowerCase() === "expense") totalExpense += amount;
    });

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
    };
  }, []);

  const getAuthHeader = () => ({
    Authorization: `Bearer ${token}`,
  });

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      if (!token) return;

      const response = await axios.get(`${API_BASE}/api/users/profile`, {
        headers: getAuthHeader(),
      });

      const profileData = response.data?.data || response.data?.user;

      if (profileData) {
        setUser({
          id: profileData._id || profileData.id || "",
          name: profileData.name || "",
          username: profileData.username || "",
          email: profileData.email || "",
          phone: profileData.phone || "",
          state: profileData.state || "Maharashtra",
          image: profileData.image || "",
          bio: profileData.bio || "",
          active:
            typeof profileData.active === "boolean" ? profileData.active : true,
        });
      }
    } catch {
      // Keep localStorage fallback
    } finally {
      setLoading(false);
    }
  };

  const startEdit = () => {
    setDraft({
      username: visibleUsername || "",
      email: visibleEmail || "",
      phone: visiblePhone || "",
      state: visibleState || "Maharashtra",
      bio: user.bio || "",
      image: user.image || "",
    });
  };

  const cancelEdit = () => {
    setDraft(null);
  };

  const saveProfile = async () => {
    if (!draft) return;
    if (!token) {
      setAlert({
        title: "Login required",
        message: "Profile update sathi login pahije.",
      });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        username: String(draft.username || "").trim(),
        email: String(draft.email || "").trim(),
        phone: String(draft.phone || "").trim(),
        state: String(draft.state || "Maharashtra").trim(),
        bio: String(draft.bio || "").trim(),
        image: String(draft.image || "").trim(),
      };

      const res = await axios.put(`${API_BASE}/api/users/profile`, payload, {
        headers: getAuthHeader(),
      });

      const updated = res.data?.data;
      if (updated) {
        setUser((prev) => ({
          ...prev,
          username: updated.username || prev.username,
          email: updated.email || prev.email,
          phone: updated.phone || prev.phone,
          state: updated.state || prev.state,
          bio: updated.bio ?? prev.bio,
          image: updated.image ?? prev.image,
        }));

        const safeUser = {
          ...(JSON.parse(localStorage.getItem("currentUser") || "{}") || {}),
          username: payload.username,
          email: payload.email,
          phone: payload.phone,
          state: payload.state,
        };
        localStorage.setItem("currentUser", JSON.stringify(safeUser));
      }

      setDraft(null);
      setAlert({ title: "Saved", message: "Profile updated successfully." });
    } catch (err) {
      setAlert({
        title: "Save failed",
        message: err?.response?.data?.message || err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  const savePassword = async () => {
    if (!token) {
      setAlert({ title: "Login required", message: "Login pahije." });
      return;
    }

    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      setAlert({
        title: "Missing fields",
        message: "Current password ani new password required.",
      });
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setAlert({ title: "Mismatch", message: "Confirm password mismatch." });
      return;
    }

    setSaving(true);
    try {
      await axios.put(
        `${API_BASE}/api/users/password`,
        {
          currentPassword: passwordForm.currentPassword,
          newPassword: passwordForm.newPassword,
        },
        { headers: getAuthHeader() },
      );

      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowPassword(false);
      setAlert({ title: "Done", message: "Password changed successfully." });
    } catch (err) {
      setAlert({
        title: "Change failed",
        message: err?.response?.data?.message || err.message,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div
        className="container d-flex justify-content-center align-items-center"
        style={{ minHeight: "60vh" }}
      >
        <div className="spinner-border text-warning" role="status" />
      </div>
    );
  }

  return (
    <div className="container py-4" style={{ maxWidth: "980px" }}>
      {alert && (
        <TopActionAlert
          title={alert.title}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="card border-0 shadow-sm rounded-4 overflow-hidden">
        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row gap-4">
            <div className="text-center" style={{ width: "240px" }}>
              <div className="position-relative d-inline-block">
                <img
                  src={profileImage}
                  alt="profile"
                  className="rounded-circle"
                  width="120"
                  height="120"
                  style={{ objectFit: "cover" }}
                  onError={(e) => {
                    e.currentTarget.src = fallbackLogo;
                  }}
                />
                <span
                  className={`position-absolute bottom-0 end-0 badge rounded-pill ${
                    user.active ? "bg-success" : "bg-secondary"
                  }`}
                >
                  {user.active ? "Active" : "Offline"}
                </span>
              </div>

              <h4 className="mt-3 mb-0">{user.name || visibleUsername}</h4>
              <div className="text-muted">@{visibleUsername}</div>

              <div className="mt-3 d-grid gap-2">
                {draft ? (
                  <>
                    <button
                      type="button"
                      className="btn btn-success"
                      onClick={saveProfile}
                      disabled={saving}
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-secondary"
                      onClick={cancelEdit}
                      disabled={saving}
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={startEdit}
                  >
                    ✏️ Edit
                  </button>
                )}

                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => navigate("/product")}
                >
                  Go to Product Page
                </button>
              </div>

              <div className="mt-4 text-start">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="fw-semibold">Dark mode</div>
                  <div className="form-check form-switch m-0">
                    <input
                      className="form-check-input"
                      type="checkbox"
                      role="switch"
                      checked={theme === "dark"}
                      onChange={() => {
                        const next = setStoredTheme(theme === "dark" ? "light" : "dark");
                        setTheme(next);
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-grow-1">
              <div className="row g-3">
                <div className="col-12">
                  <div className="p-3 rounded-4 bg-body-tertiary">
                    <div className="fw-bold mb-1">Bio / About Me</div>
                    {draft ? (
                      <textarea
                        className="form-control"
                        value={draft.bio}
                        onChange={(e) =>
                          setDraft((d) => ({ ...d, bio: e.target.value }))
                        }
                        rows={2}
                        placeholder='Example: "Student | Developer | Budget Tracker User"'
                        maxLength={160}
                        disabled={saving}
                      />
                    ) : (
                      <div className="text-muted">
                        {user.bio?.trim()
                          ? user.bio
                          : "Student | Developer | Budget Tracker User"}
                      </div>
                    )}
                  </div>
                </div>

                <div className="col-12">
                  <div className="p-3 rounded-4 border">
                    <div className="fw-bold mb-3">Edit Profile Section</div>

                    <div className="row g-3">
                      <div className="col-md-4">
                        <label className="form-label">Username</label>
                        <input
                          className="form-control"
                          value={draft ? draft.username : visibleUsername}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, username: e.target.value }))
                          }
                          disabled={!draft || saving}
                        />
                      </div>

                      <div className="col-md-4">
                        <label className="form-label">Email</label>
                        <input
                          className="form-control"
                          value={draft ? draft.email : visibleEmail}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, email: e.target.value }))
                          }
                          disabled={!draft || saving}
                        />
                      </div>

                      <div className="col-md-4">
                        <label className="form-label">Phone</label>
                        <input
                          className="form-control"
                          value={draft ? draft.phone : visiblePhone}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, phone: e.target.value }))
                          }
                          disabled={!draft || saving}
                        />
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">State</label>
                        <select
                          className="form-select"
                          value={draft ? draft.state : visibleState}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, state: e.target.value }))
                          }
                          disabled={!draft || saving}
                        >
                          {indiaStates.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="col-md-6">
                        <label className="form-label">Profile Image URL</label>
                        <input
                          className="form-control"
                          value={draft ? draft.image : user.image}
                          onChange={(e) =>
                            setDraft((d) => ({ ...d, image: e.target.value }))
                          }
                          disabled={!draft || saving}
                          placeholder="https://..."
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-12">
                  <div className="p-3 rounded-4 border">
                    <div className="fw-bold mb-3">Account Stats</div>

                    <div className="row g-3">
                      <div className="col-md-4">
                        <div className="p-3 rounded-4 bg-success-subtle">
                          <div className="text-muted small">💰 Total Income</div>
                          <div className="fs-4 fw-bold">{formatINR(stats.totalIncome)}</div>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 rounded-4 bg-danger-subtle">
                          <div className="text-muted small">💸 Total Expense</div>
                          <div className="fs-4 fw-bold">{formatINR(stats.totalExpense)}</div>
                        </div>
                      </div>
                      <div className="col-md-4">
                        <div className="p-3 rounded-4 bg-info-subtle">
                          <div className="text-muted small">📊 Current Balance</div>
                          <div className="fs-4 fw-bold">{formatINR(stats.balance)}</div>
                        </div>
                      </div>
                    </div>

                    <div className="text-muted small mt-2">
                      (Stats `localStorage.budgetTransactions` मधून येतात)
                    </div>
                  </div>
                </div>

                <div className="col-12">
                  <div className="p-3 rounded-4 border">
                    <div className="fw-bold mb-2">Activity</div>
                    <div className="text-muted small mb-3">
                      Last login: {lastLogin ? new Date(lastLogin).toLocaleString("en-IN") : "-"}
                    </div>

                    {recentActivity.length > 0 ? (
                      <ul className="list-group">
                        {recentActivity.map((a) => (
                          <li
                            key={a.id}
                            className="list-group-item d-flex justify-content-between gap-3"
                          >
                            <div>{a.message}</div>
                            <div className="text-muted small" style={{ whiteSpace: "nowrap" }}>
                              {a.at ? new Date(a.at).toLocaleString("en-IN") : ""}
                            </div>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-muted">No recent activity</div>
                    )}
                  </div>
                </div>

                <div className="col-12">
                  <div className="p-3 rounded-4 border">
                    <div className="d-flex justify-content-between align-items-center">
                      <div className="fw-bold">Settings</div>
                      <button
                        type="button"
                        className="btn btn-outline-secondary btn-sm"
                        onClick={() => setShowPassword((v) => !v)}
                      >
                        ⚙️ Change password
                      </button>
                    </div>

                    {showPassword && (
                      <div className="row g-3 mt-1">
                        <div className="col-md-4">
                          <label className="form-label">Current password</label>
                          <input
                            type="password"
                            className="form-control"
                            value={passwordForm.currentPassword}
                            onChange={(e) =>
                              setPasswordForm((p) => ({
                                ...p,
                                currentPassword: e.target.value,
                              }))
                            }
                            disabled={saving}
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">New password</label>
                          <input
                            type="password"
                            className="form-control"
                            value={passwordForm.newPassword}
                            onChange={(e) =>
                              setPasswordForm((p) => ({
                                ...p,
                                newPassword: e.target.value,
                              }))
                            }
                            disabled={saving}
                          />
                        </div>
                        <div className="col-md-4">
                          <label className="form-label">Confirm password</label>
                          <input
                            type="password"
                            className="form-control"
                            value={passwordForm.confirmPassword}
                            onChange={(e) =>
                              setPasswordForm((p) => ({
                                ...p,
                                confirmPassword: e.target.value,
                              }))
                            }
                            disabled={saving}
                          />
                        </div>

                        <div className="col-12">
                          <button
                            type="button"
                            className="btn btn-primary"
                            onClick={savePassword}
                            disabled={saving}
                          >
                            Update Password
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
