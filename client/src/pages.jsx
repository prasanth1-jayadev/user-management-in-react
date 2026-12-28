import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api from "./api";
import { useAuth } from "./AuthContext";
import "./AuthPage.css";
import "./WelcomePage.css";
import "./AdminPage.css";

const errorText = (err) => err.response?.data?.message || "Something went wrong";

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function EyeIcon({ open }) {
  return open ? (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-6.5 0-10-8-10-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 8 10 8a18.5 18.5 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <line x1="2" y1="2" x2="22" y2="22" />
    </svg>
  );
}

export function AuthForm({ mode }) {
  const { authenticate } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [parallax, setParallax] = useState({ x: 0, y: 0, rx: 0, ry: 0 });
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [formFocus, setFormFocus] = useState("idle");
  const stageRef = useRef(null);

  useEffect(() => {
    const handleWindowMove = (e) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      // Eye midpoint in the 1:1 Yeti stage (~50.5% X, ~29.2% Y)
      const eyeCenterX = rect.left + rect.width * 0.505;
      const eyeCenterY = rect.top + rect.height * 0.292;
      const dx = e.clientX - eyeCenterX;
      const dy = e.clientY - eyeCenterY;
      const angle = Math.atan2(dy, dx);
      const distance = Math.min(1, Math.hypot(dx, dy) / 220);
      const maxTravel = Math.max(3.2, rect.width * 0.0095);
      setEyeOffset({
        x: Math.cos(angle) * distance * maxTravel,
        y: Math.sin(angle) * distance * maxTravel,
      });
    };

    const handleWindowLeave = () => setEyeOffset({ x: 0, y: 0 });

    window.addEventListener("mousemove", handleWindowMove, { passive: true });
    document.addEventListener("mouseleave", handleWindowLeave);
    return () => {
      window.removeEventListener("mousemove", handleWindowMove);
      document.removeEventListener("mouseleave", handleWindowLeave);
    };
  }, []);

  const isRegister = mode === "register";
  const isAdminLogin = mode === "admin";
  const change = (e) => {
    setError("");
    setInfo("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleCardMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: nx * -16,
      y: ny * -14,
      rx: ny * -5,
      ry: nx * 6,
    });
  };

  const resetCardMove = () => setParallax({ x: 0, y: 0, rx: 0, ry: 0 });

  async function submit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    setSubmitting(true);
    try {
      const endpoint = isRegister ? "/auth/register" : "/auth/login";
      await authenticate(endpoint, form);
    } catch (err) {
      setError(errorText(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="yeti-auth-page">
      <div className="yeti-sky-backdrop" aria-hidden="true" />
      <div className="yeti-cloud-glow yeti-cloud-glow--one" aria-hidden="true" />
      <div className="yeti-cloud-glow yeti-cloud-glow--two" aria-hidden="true" />

      <section
        className="yeti-auth-card"
        aria-label={isRegister ? "Sign up" : "Sign in"}
        onMouseMove={handleCardMove}
        onMouseLeave={resetCardMove}
      >
        {/* Left Yeti Illustration Card */}
        <div
          className={`yeti-hero-panel ${formFocus !== "idle" ? `yeti-hero-panel--${formFocus}` : ""}`}
        >
          <div
            className="yeti-hero-image-wrap"
            style={{
              transform: `perspective(900px) translate3d(${parallax.x}px, ${parallax.y}px, 0) rotateX(${parallax.rx}deg) rotateY(${parallax.ry}deg)`,
            }}
          >
            <div className="yeti-hero-stage" ref={stageRef}>
              <img
                className="yeti-hero-image"
                src="/yeti-hero.jpg"
                alt="Friendly fluffy Yeti standing on a grassy hill under a cloudy blue sky"
              />
              {/* Cursor-tracking eyes locked to Yeti face coordinates */}
              <div className="yeti-eye-socket yeti-eye-socket--left" aria-hidden="true">
                <div
                  className="yeti-eye-iris"
                  style={{ transform: `translate3d(${eyeOffset.x}px, ${eyeOffset.y}px, 0)` }}
                />
              </div>
              <div className="yeti-eye-socket yeti-eye-socket--right" aria-hidden="true">
                <div
                  className="yeti-eye-iris"
                  style={{ transform: `translate3d(${eyeOffset.x}px, ${eyeOffset.y}px, 0)` }}
                />
              </div>
            </div>
          </div>
          <div className="yeti-hero-scrim" aria-hidden="true" />
          <div
            className="yeti-hero-copy"
            style={{
              transform: `translate3d(${parallax.x * -0.25}px, ${parallax.y * -0.25}px, 0)`,
            }}
          >
            <span className="yeti-hero-line yeti-hero-line--1">EXPLORE.</span>
            <span className="yeti-hero-line yeti-hero-line--2">LEARN. GROW.</span>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="yeti-form-panel">
          <div className="yeti-form-inner">
            <div className="yeti-heading-group">
              <h1 className="yeti-title">
                {isRegister ? "CREATE ACCOUNT" : isAdminLogin ? "ADMIN PORTAL" : "WELCOME BACK"}
              </h1>
              <p className="yeti-subtitle">
                {isRegister
                  ? "Enter your details to create your account"
                  : isAdminLogin
                    ? "Sign in with an admin account to manage users"
                    : "Enter your email and password to access your account"}
              </p>
            </div>

            <form className="yeti-form" onSubmit={submit}>
              {isRegister && (
                <div className="yeti-field yeti-field--1">
                  <label className="yeti-label" htmlFor="yeti-name">
                    Full Name
                  </label>
                  <div className="yeti-input-wrap">
                    <input
                      id="yeti-name"
                      className="yeti-input"
                      name="name"
                      type="text"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={change}
                      required
                    />
                  </div>
                </div>
              )}

              <div className={`yeti-field ${isRegister ? "yeti-field--2" : "yeti-field--1"}`}>
                <label className="yeti-label" htmlFor="yeti-email">
                  Email
                </label>
                <div className="yeti-input-wrap">
                  <input
                    id="yeti-email"
                    className="yeti-input"
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={change}
                    onFocus={() => setFormFocus("email")}
                    onBlur={() => setFormFocus("idle")}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className={`yeti-field ${isRegister ? "yeti-field--3" : "yeti-field--2"}`}>
                <label className="yeti-label" htmlFor="yeti-password">
                  Password
                </label>
                <div className="yeti-input-wrap">
                  <input
                    id="yeti-password"
                    className="yeti-input yeti-input--password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={change}
                    onFocus={() => setFormFocus("password")}
                    onBlur={() => setFormFocus("idle")}
                    autoComplete={isRegister ? "new-password" : "current-password"}
                    required
                  />
                  <button
                    type="button"
                    className="yeti-eye-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>

              {!isRegister && (
                <div className="yeti-meta-row">
                  <label className="yeti-checkbox-label">
                    <input
                      type="checkbox"
                      className="yeti-checkbox"
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                    />
                    <span>Remember me</span>
                  </label>

                  <button
                    type="button"
                    className="yeti-forgot-btn"
                    onClick={() => {
                      setError("");
                      setInfo("Password reset is not configured on this server yet.");
                    }}
                  >
                    Forgot Password
                  </button>
                </div>
              )}

              {error && (
                <div className="yeti-status yeti-status--error" role="alert">
                  {error}
                </div>
              )}
              {info && (
                <div className="yeti-status yeti-status--info" role="status">
                  {info}
                </div>
              )}

              <div className="yeti-actions">
                <button className="yeti-btn-primary" type="submit" disabled={submitting}>
                  {submitting && <span className="yeti-spinner" aria-hidden="true" />}
                  <span>{isRegister ? "Sign up" : "Sign in"}</span>
                </button>

                <button
                  type="button"
                  className="yeti-btn-google"
                  onClick={() => {
                    setError("");
                    setInfo("Google OAuth is not connected yet.");
                  }}
                >
                  <GoogleIcon />
                  <span>{isRegister ? "Sign up with Google" : "Sign in with Google"}</span>
                </button>
              </div>
            </form>

            <p className="yeti-footer">
              {isAdminLogin ? (
                <>
                  Not an admin?
                  <Link className="yeti-footer-link" to="/login">
                    User sign in
                  </Link>
                </>
              ) : (
                <>
                  {isRegister ? "Already have an account?" : "Don't have an account?"}
                  <Link className="yeti-footer-link" to={isRegister ? "/login" : "/register"}>
                    {isRegister ? "Sign in" : "Sign up"}
                  </Link>
                </>
              )}
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}

export function Profile() {
  const { user, setUser, logout } = useAuth();
  const [name, setName] = useState(user.name);
  const [message, setMessage] = useState("");

  async function save(e) {
    e.preventDefault();
    try {
      const { data } = await api.put("/users/me", { name });
      setUser({ ...user, name: data.name });
      setMessage("Profile name updated.");
    } catch (err) {
      setMessage(errorText(err));
    }
  }

  return (
    <main className="welcome-page">
      <div className="welcome-bg-wrap" aria-hidden="true">
        <img
          className="welcome-bg-img"
          src="/welcome-hero.jpg"
          alt="Chill cat sipping coffee in a chair while meteors fall in the background"
        />
      </div>
      <div className="welcome-scrim" aria-hidden="true" />
      <div className="welcome-ember-glow" aria-hidden="true" />
      <div className="welcome-meteor welcome-meteor--1" aria-hidden="true" />
      <div className="welcome-meteor welcome-meteor--2" aria-hidden="true" />
      <div className="welcome-meteor welcome-meteor--3" aria-hidden="true" />

      <div className="welcome-corner-actions">
        <button className="app-logout-btn" type="button" onClick={logout}>
          Logout
        </button>
      </div>

      <section className="welcome-card" aria-label="Welcome">
        <h1 className="welcome-title">
          Welcome, <span className="welcome-title-accent">{user.name}</span>
        </h1>
        <p className="welcome-subtitle">
          Everything is totally fine. Grab a coffee and take your time.
        </p>

        <form className="welcome-profile-form" onSubmit={save}>
          <input
            className="welcome-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your display name"
            aria-label="Display name"
          />
          <button className="welcome-save-btn" type="submit">
            Update Name
          </button>
        </form>
        {message && <p className="welcome-message">{message}</p>}
      </section>
    </main>
  );
}

export function Admin() {
  const { user, logout } = useAuth();
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loadingList, setLoadingList] = useState(true);
  const [error, setError] = useState("");

  const load = () => {
    api
      .get("/users")
      .then((res) => {
        setError("");
        setUsers(res.data);
      })
      .catch((err) => setError(errorText(err)))
      .finally(() => setLoadingList(false));
  };

  const refresh = () => {
    setLoadingList(true);
    load();
  };

  useEffect(() => {
    load();
  }, []);

  async function toggleRole(u) {
    try {
      await api.patch(`/users/${u._id}/role`, { role: u.role === "admin" ? "user" : "admin" });
      load();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function toggleBlock(u) {
    try {
      await api.patch(`/users/${u._id}/block`, { isBlocked: !u.isBlocked });
      load();
    } catch (err) {
      setError(errorText(err));
    }
  }

  async function remove(u) {
    if (!window.confirm(`Delete ${u.name}?`)) return;
    try {
      await api.delete(`/users/${u._id}`);
      load();
    } catch (err) {
      setError(errorText(err));
    }
  }

  const adminCount = users.filter((u) => u.role === "admin").length;
  const blockedCount = users.filter((u) => u.isBlocked).length;
  const activeCount = users.length - blockedCount;

  const filtered = users.filter((u) => {
    if (filter === "admins" && u.role !== "admin") return false;
    if (filter === "users" && u.role !== "user") return false;
    if (filter === "blocked" && !u.isBlocked) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  const formatDate = (iso) =>
    iso ? new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "—";

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <header className="admin-topbar">
          <div className="admin-brand-group">
            <div className="admin-brand-mark" aria-hidden="true">A</div>
            <div>
              <h1 className="admin-title">Admin Console</h1>
              <p className="admin-subtitle">User directory, role permissions, and access control.</p>
            </div>
          </div>

          <div className="admin-topbar-actions">
            <div className="admin-identity">
              <span className="admin-identity-dot" aria-hidden="true" />
              <span>{user.name}</span>
            </div>
            <button className="admin-refresh-btn" type="button" onClick={refresh}>
              Refresh
            </button>
            <button className="app-logout-btn" type="button" onClick={logout}>
              Logout
            </button>
          </div>
        </header>

        <section className="admin-kpi-grid" aria-label="Account summary">
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Total Accounts</span>
            <span className="admin-kpi-value">{users.length}</span>
            <span className="admin-kpi-foot">{activeCount} active accounts</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Administrators</span>
            <span className="admin-kpi-value">{adminCount}</span>
            <span className="admin-kpi-foot admin-kpi-foot--accent">Full console access</span>
          </div>
          <div className="admin-kpi-card">
            <span className="admin-kpi-label">Blocked Users</span>
            <span className="admin-kpi-value">{blockedCount}</span>
            <span className="admin-kpi-foot admin-kpi-foot--danger">
              {blockedCount === 0 ? "All accounts clear" : "Sign-in restricted"}
            </span>
          </div>
        </section>

        <div className="admin-toolbar">
          <div className="admin-tabs" role="tablist" aria-label="Filter users">
            {[
              { id: "all", label: "All" },
              { id: "admins", label: "Admins" },
              { id: "users", label: "Users" },
              { id: "blocked", label: "Blocked" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filter === tab.id}
                className={`admin-tab ${filter === tab.id ? "admin-tab--active" : ""}`}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <input
            className="admin-search"
            type="search"
            placeholder="Search by name or email..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search users"
          />
        </div>

        {error && <div className="admin-error" role="alert">{error}</div>}

        <section className="admin-panel" aria-label="All users">
          {loadingList ? (
            <div className="admin-empty">Loading users...</div>
          ) : filtered.length === 0 ? (
            <div className="admin-empty">No matching users found.</div>
          ) : (
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u._id}>
                    <td>
                      <div className="admin-user-info">
                        <div
                          className={`admin-avatar ${u.role === "admin" ? "admin-avatar--admin" : ""}`}
                          aria-hidden="true"
                        >
                          {(u.name?.[0] || u.email?.[0] || "?").toUpperCase()}
                        </div>
                        <div>
                          <div className="admin-user-name">
                            <span>{u.name}</span>
                            {u._id === user.id && <span className="admin-you-tag">You</span>}
                          </div>
                          <div className="admin-user-email">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`admin-role-badge admin-role-badge--${u.role}`}>
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`admin-status-badge ${
                          u.isBlocked ? "admin-status-badge--blocked" : "admin-status-badge--active"
                        }`}
                      >
                        <span className="admin-status-dot" aria-hidden="true" />
                        <span>{u.isBlocked ? "Blocked" : "Active"}</span>
                      </span>
                    </td>
                    <td className="admin-date">{formatDate(u.createdAt)}</td>
                    <td>
                      {u._id !== user.id && (
                        <div className="admin-row-actions">
                          <button className="admin-btn" type="button" onClick={() => toggleRole(u)}>
                            {u.role === "admin" ? "Demote" : "Make Admin"}
                          </button>
                          <button
                            className="admin-btn admin-btn--warn"
                            type="button"
                            onClick={() => toggleBlock(u)}
                          >
                            {u.isBlocked ? "Unblock" : "Block"}
                          </button>
                          <button
                            className="admin-btn admin-btn--danger"
                            type="button"
                            onClick={() => remove(u)}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </main>
  );
}