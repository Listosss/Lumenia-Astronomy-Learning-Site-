import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import Header from "../components/Header";
import Footer from "../components/Footer";
import "./RegisterPage.css";

function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { register } = useAuth();

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (password !== passwordRepeat) {
      setError("Пароли не совпадают.");
      return;
    }
    setSubmitting(true);
    try {
      await register({ name, email, password });
      navigate("/modules");
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || "Не удалось зарегистрироваться");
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
          <h1 className="auth-card__title">Регистрация</h1>
          <form className="auth-card__form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="register-name">
                Имя
              </label>
              <input
                id="register-name"
                className="auth-field__input"
                type="text"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Как вас называть?"
              />
            </div>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="register-email">
                Email
              </label>
              <input
                id="register-email"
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
              <label className="auth-field__label" htmlFor="register-password">
                Пароль
              </label>
              <input
                id="register-password"
                className="auth-field__input"
                type="password"
                name="password"
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль..."
              />
            </div>
            <div className="auth-field">
              <label className="auth-field__label" htmlFor="register-password-repeat">
                Повторите пароль
              </label>
              <input
                id="register-password-repeat"
                className="auth-field__input"
                type="password"
                name="passwordRepeat"
                autoComplete="new-password"
                value={passwordRepeat}
                onChange={(e) => setPasswordRepeat(e.target.value)}
                placeholder="Повторите пароль..."
              />
            </div>
            <p className="auth-card__switch">
              У вас уже есть аккаунт? <Link to="/login">Войти</Link>
            </p>
            {error ? (
              <p className="auth-card__error" role="alert">
                {error}
              </p>
            ) : null}
            <button type="submit" className="auth-card__submit" disabled={submitting}>
              {submitting ? "Регистрация..." : "Зарегистрироваться"}
            </button>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default RegisterPage;
