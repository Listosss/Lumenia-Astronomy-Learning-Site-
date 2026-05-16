import { useMemo } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { FaStar } from "react-icons/fa";
import { HiOutlinePencil } from "react-icons/hi";
import { IoSettingsOutline } from "react-icons/io5";
import Header from "../components/Header";
import Footer from "../components/Footer";
import AchievementCard from "../components/AchievementCard";
import { ALL_ACHIEVEMENTS } from "../data/achievements";
import { useAchievements } from "../context/useAchievements";
import { useAuth } from "../context/useAuth";
import { XP_PER_LEVEL } from "../config/progression";
import { ADMIN_PATH, SETTINGS_PATH } from "../config/paths";
import "./ProfilePage.css";

function xpProgressPercent(experience) {
  const e = Number(experience) || 0;
  const inLevel = e % XP_PER_LEVEL;
  return (inLevel / XP_PER_LEVEL) * 100;
}

function xpInCurrentLevel(experience) {
  const e = Number(experience) || 0;
  return e % XP_PER_LEVEL;
}

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user } = useAchievements();
  const { isAuthenticated, logout } = useAuth();

  const unlockedSet = useMemo(() => {
    if (!user?.unlockedAchievements) return new Set();
    return new Set(user.unlockedAchievements);
  }, [user]);

  const progressPct = user ? xpProgressPercent(user.xp) : 0;
  const xpLabel = user ? `${xpInCurrentLevel(user.xp)}/${XP_PER_LEVEL} XP` : "";

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  return (
    <div className="profile-page">
      <div className="profile-page__bg" aria-hidden />
      <div className="profile-page__shell">
        <Header />

        <main className="profile-page__main">
          <div className="profile-page__inner">
            <div className="profile-page__glass">
              <div className="profile-page__titles">
                <div className="profile-page__titles-cell profile-page__titles-cell--profile">
                  <h2 id="profile-heading" className="profile-page__section-title">
                    P R O F I L E
                  </h2>
                  <Link
                    to={SETTINGS_PATH}
                    className="profile-page__settings"
                    aria-label="Настройки"
                    title="Настройки"
                  >
                    <IoSettingsOutline />
                  </Link>
                </div>
                <div className="profile-page__titles-cell">
                  <h2 id="achievements-heading" className="profile-page__section-title">
                    A C H I E V E M E N T S
                  </h2>
                </div>
              </div>

              <div className="profile-page__columns">
                <section className="profile-page__profile" aria-labelledby="profile-heading">
                  <div className="profile-page__avatar-wrap">
                    <div className="profile-page__avatar-ring">
                      <img className="profile-page__avatar" src={user.avatarUrl} alt="" />
                    </div>
                    <Link
                      to={SETTINGS_PATH}
                      className="profile-page__avatar-edit"
                      aria-label="Изменить фото профиля"
                      title="Редактировать профиль"
                    >
                      <HiOutlinePencil />
                    </Link>
                  </div>

                  <div className="profile-page__level-row">
                    <div className="profile-page__star-badge" aria-hidden>
                      <FaStar className="profile-page__star-icon" />
                      <span className="profile-page__star-num">{user.level}</span>
                    </div>
                    <div className="profile-page__bar-wrap">
                      <div
                        className="profile-page__bar-track"
                        role="progressbar"
                        aria-valuenow={Math.round(progressPct)}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label="Прогресс опыта в текущем уровне"
                      >
                        <div
                          className="profile-page__bar-fill"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                      <span className="profile-page__xp-caption">{xpLabel}</span>
                    </div>
                  </div>

                  <p className="profile-page__name">{user.name || user.username || "Пользователь"}</p>
                  <p className="profile-page__email">{(user.email ?? "").toLowerCase()}</p>

                  <div className="profile-page__actions">
                    {user.role === "admin" ? (
                      <Link to={ADMIN_PATH} className="profile-page__admin-btn">
                        Панель управления
                      </Link>
                    ) : null}
                    <button type="button" className="profile-page__logout" onClick={handleLogout}>
                      Выйти
                    </button>
                  </div>
                </section>

                <section className="profile-page__achievements" aria-labelledby="achievements-heading">
                  <div className="profile-page__grid">
                    {ALL_ACHIEVEMENTS.map((ach) => (
                      <AchievementCard
                        key={ach.id}
                        achievement={ach}
                        unlocked={unlockedSet.has(ach.id)}
                      />
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default ProfilePage;
