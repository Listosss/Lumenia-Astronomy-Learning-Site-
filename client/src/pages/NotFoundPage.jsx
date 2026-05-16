import { useEffect } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import Footer from "../components/Footer";
import Constellation404 from "../components/Constellation404";
import { useAchievements } from "../context/useAchievements";
import "./NotFoundPage.css";

function NotFoundPage() {
  const { unlockAchievement } = useAchievements();

  useEffect(() => {
    unlockAchievement("visit_404");
  }, [unlockAchievement]);

  return (
    <div className="not-found-page">
      <div className="not-found-page__bg" aria-hidden />
      <div className="not-found-page__shell">
        <Header />
        <main className="not-found-page__main">
          <div className="not-found-page__glow-orb" aria-hidden />
          <div className="not-found-page__inner">
            <div className="not-found-page__constellation-wrap">
              <Constellation404 />
            </div>
            <h1 className="not-found-page__title">
              Страница потерялась в межзвездном пространстве
            </h1>
            <p className="not-found-page__text">
              Этой страницы не существует в наших каталогах. Возможно, это новое измерение?
            </p>
            <p className="not-found-page__text not-found-page__text--second">
              Или просто ошибка навигации.
            </p>
            <Link className="not-found-page__link" to="/">
              На главную
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    </div>
  );
}

export default NotFoundPage;
