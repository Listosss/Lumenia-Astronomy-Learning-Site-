import { Link } from "react-router-dom";
import { GLOSSARY_PATH, HOME_MISSION_LINK, MODULES_PATH } from "../config/paths";
import { FaDiscord, FaFacebookF, FaInstagram } from "react-icons/fa";
import "./Footer.css";

const footerLinks = [
  { label: "Главная", to: "/" },
  { label: "Модули", to: MODULES_PATH },
  { label: "Глоссарий", to: GLOSSARY_PATH },
  { label: "О нас", to: HOME_MISSION_LINK },
  { label: "Контакты", href: "#" },
];

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div className="footer__socials" aria-label="Соцсети">
          <a
            href="https://instagram.com"
            className="footer__social"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <FaInstagram />
          </a>
          <a
            href="https://facebook.com"
            className="footer__social"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <FaFacebookF />
          </a>
          <a
            href="https://discord.com"
            className="footer__social"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Discord"
          >
            <FaDiscord />
          </a>
        </div>

        <nav className="footer__pipe-row" aria-label="Нижняя навигация">
          {footerLinks.map((item, index) => (
            <span key={item.label} className="footer__pipe-item">
              {index > 0 ? <span className="footer__pipe" aria-hidden="true" /> : null}
              {item.to ? (
                <Link to={item.to} className="footer__pipe-link">
                  {item.label}
                </Link>
              ) : (
                <a href={item.href} className="footer__pipe-link">
                  {item.label}
                </a>
              )}
            </span>
          ))}
        </nav>

        <p className="footer__copy">© {new Date().getFullYear()} Lumenia. Все права защищены.</p>
      </div>
    </footer>
  );
};

export default Footer;
