import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import "./MainPage.css";
import Header from "../components/Header";
import AboutUs from "../components/AboutUs";
import LumeniaAdvantages from "../components/LumeniaAdvantages";
import SolarSystemPreview from "../components/SolarSystemPreview";
import Footer from "../components/Footer";
import { HOME_MISSION_SECTION_ID } from "../config/paths";

const MainPage = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash !== `#${HOME_MISSION_SECTION_ID}`) return;
    let attempts = 0;
    const maxAttempts = 12;
    let timerId;

    const run = () => {
      const el = document.getElementById(HOME_MISSION_SECTION_ID);
      if (!el) {
        attempts += 1;
        if (attempts < maxAttempts) {
          timerId = window.setTimeout(run, 50);
        }
        return;
      }
      const top = window.scrollY + el.getBoundingClientRect().top;
      window.scrollTo({ top, behavior: "smooth" });
    };

    requestAnimationFrame(run);
    return () => {
      if (timerId) window.clearTimeout(timerId);
    };
  }, [location.pathname, location.hash]);

  return (
    <main className="main-page">
      <Header />
      <AboutUs />
      <LumeniaAdvantages />
      <SolarSystemPreview />
      <Footer />
    </main>
  );
};

export default MainPage;
