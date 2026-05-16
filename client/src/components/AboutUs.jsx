import { useEffect, useRef } from "react";
import { HOME_MISSION_SECTION_ID } from "../config/paths";
import "./AboutUs.css";
import bannerImageUrl from "../assets/about-main-banner.png";

const AboutUs = () => {
  const sectionRef = useRef(null);

  useEffect(() => {
    let ticking = false;

    const updateParallax = () => {
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const sectionCenter = rect.top + rect.height / 2;
      const distance = viewportCenter - sectionCenter;
      const shift = Math.max(-16, Math.min(16, distance * 0.05));

      section.style.setProperty("--about-bg-shift", `${shift}px`);
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <section ref={sectionRef} id={HOME_MISSION_SECTION_ID} className="about-us">
      <img src={bannerImageUrl} alt="" className="about-us__background" aria-hidden="true" />

      <div className="about-us__overlay-top" aria-hidden="true" />
      <div className="about-us__overlay-bottom" aria-hidden="true" />

      <div className="about-us__intro-card">
        <h2 className="about-us__intro-title">Звёздное путешествие - в вашем браузере</h2>
        <p className="about-us__intro-text">
          Ваш проводник в мир звёзд и Галактик,
          <br />
          Через тернии к звёздам!
        </p>
      </div>

      <div className="about-us__mission">
        <h3 className="about-us__mission-title">Наша миссия</h3>
        <p className="about-us__mission-text">
          Мы всегда верили, что космос - это не просто набор формул и сухих фактов, а источник бесконечного вдохновения. Lumenia родилась из
          желания поделиться этим искусством. Мы хотим, чтобы каждый мог почувствовать себя первооткрывателем, просто открыв браузер, и
          увидеть, что Вселенная гораздо ближе и дружелюбнее, чем кажется.
        </p>
        <button type="button" className="about-us__button">
          Перейти к модулям
        </button>
      </div>
    </section>
  );
};

export default AboutUs;
