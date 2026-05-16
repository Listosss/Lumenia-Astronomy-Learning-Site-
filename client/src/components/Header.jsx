import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/useAuth";
import { ACCOUNT_PATH, GLOSSARY_PATH, HOME_MISSION_LINK, MODULES_PATH } from "../config/paths";
import "./Header.css";
import logoUrl from "../assets/lumenia-logo.png";

const navItems = [
  { label: "Главная", to: "/" },
  { label: "Модули", to: MODULES_PATH },
  { label: "Глоссарий", to: GLOSSARY_PATH },
  { label: "О нас", to: HOME_MISSION_LINK, anchor: true },
];

function HeaderAuth() {
  const { isAuthenticated, user } = useAuth();

  if (isAuthenticated) {
    return (
      <Link
        to={ACCOUNT_PATH}
        className="header__avatar"
        aria-label="Личный кабинет"
        title="Личный кабинет"
      >
        {user?.avatarUrl ? (
          <img className="header__avatar-img" src={user.avatarUrl} alt="" />
        ) : (
          <svg className="header__avatar-icon" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path
              d="M12 11.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M5 20.5v-.5a7 7 0 0 1 14 0v.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        )}
      </Link>
    );
  }

  return (
    <Link to="/login" className="header__button">
      Войти
    </Link>
  );
}

const Header = () => {
  return (
    <header className="header">
      <div className="header__inner">
        <Link to="/" className="header__logo-link" aria-label="Lumenia — на главную">
          <img src={logoUrl} alt="Lumenia" className="header__logo" />
        </Link>

        <div className="header__right">
          <nav aria-label="Основная навигация" className="header__nav">
            {navItems.map((item) =>
              item.anchor ? (
                <Link key={item.label} to={item.to} className="header__link">
                  {item.label}
                </Link>
              ) : item.to ? (
                <NavLink
                  key={item.label}
                  to={item.to}
                  end
                  className={({ isActive }) =>
                    `header__link${isActive ? " header__link--active" : ""}`
                  }
                >
                  {item.label}
                </NavLink>
              ) : (
                <a key={item.label} href={item.href} className="header__link">
                  {item.label}
                </a>
              )
            )}
          </nav>

          <HeaderAuth />
        </div>
      </div>
    </header>
  );
};

export default Header;
