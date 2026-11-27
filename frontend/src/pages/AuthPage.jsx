import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { DEMO_ACCOUNT } from "../config";

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const isLogin = mode === "login";

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const switchMode = () => {
    setMode(isLogin ? "register" : "login");
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      if (isLogin) await login(form.email, form.password);
      else await register(form.name, form.email, form.password);
    } catch (err) {
      setError(err.message === "Failed to fetch" ? "Cannot reach the server" : err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async () => {
    setError("");
    setSubmitting(true);
    try {
      await login(DEMO_ACCOUNT.email, DEMO_ACCOUNT.password);
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the server"
          : "Demo account not found. Run `npm run seed` in the backend folder."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="auth-card">
      <h2>{isLogin ? "Log in" : "Create your account"}</h2>

      {isLogin && (
        <div className="demo-box">
          <p className="demo-title">Try the demo account</p>
          <dl>
            <dt>Email</dt>
            <dd><code>{DEMO_ACCOUNT.email}</code></dd>
            <dt>Password</dt>
            <dd><code>{DEMO_ACCOUNT.password}</code></dd>
          </dl>
          <button type="button" className="secondary" onClick={handleDemoLogin} disabled={submitting}>
            Use demo account
          </button>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        {!isLogin && (
          <label>
            Name
            <input name="name" value={form.name} onChange={handleChange} required maxLength={60} autoComplete="name" />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" value={form.email} onChange={handleChange} required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            required
            minLength={6}
            autoComplete={isLogin ? "current-password" : "new-password"}
          />
        </label>

        {error && <p className="error" role="alert">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? "Please wait…" : isLogin ? "Log in" : "Create account"}
        </button>
      </form>

      <p className="switch">
        {isLogin ? "No account yet?" : "Already have an account?"}{" "}
        <button type="button" className="link" onClick={switchMode}>
          {isLogin ? "Create one" : "Log in"}
        </button>
      </p>
    </section>
  );
}
