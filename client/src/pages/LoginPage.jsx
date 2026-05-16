import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ACCOUNT_PATH, ADMIN_PATH } from "../config/paths";
import { useAuth } from "../context/useAuth";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./LoginPage.css";

function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(email, password);
      navigate(user?.role === "admin" ? ADMIN_PATH : ACCOUNT_PATH);
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || "Не удалось выполнить вход");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-shell">
      <Header />
      <div className="auth-page">
        <div className="auth-page__starfield" aria-hidden="true" />
        <div className="auth-card">
          <h1 className="auth-card__title">Вход</h1>
          <form className="auth-card__form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="login-email">
                Email
              </label>
              <input
                id="login-email"
                className="auth-field__input"
                type="email"
                name="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Введите email..."
              />
            </div>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="login-password">
                Пароль
              </label>
              <input
                id="login-password"
                className="auth-field__input"
                type="password"
                name="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль..."
              />
            </div>
            <p className="auth-card__switch">
              У вас ещё нет аккаунта? <Link to="/register">Регистрация</Link>
            </p>
            {error ? (
              <p className="auth-card__error" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="auth-card__submit" disabled={submitting}>
              {submitting ? "Вход..." : "Войти"}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default LoginPage;
