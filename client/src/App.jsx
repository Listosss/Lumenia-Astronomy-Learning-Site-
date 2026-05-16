import { BrowserRouter, Route, Routes } from "react-router-dom";
import AchievementToast from "./components/AchievementToast";
import MainPage from "./pages/MainPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import SettingsPage from "./pages/SettingsPage";
import ModulesPage from "./pages/ModulesPage";
import GlossaryPage from "./pages/GlossaryPage";
import NotFoundPage from "./pages/NotFoundPage";
import LessonPage from "./pages/LessonPage";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/useAuth";
import {
  ACCOUNT_PATH,
  ADMIN_PATH,
  GLOSSARY_PATH,
  LESSON_PATH_PATTERN,
  MODULES_PATH,
  SETTINGS_PATH,
} from "./config/paths";

function App() {
  const { loading } = useAuth();

  if (loading) {
    return <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>Проверка сессии...</div>;
  }

  return (
    <BrowserRouter>
      <AchievementToast />
      <Routes>
        <Route path="/" element={<MainPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path={ACCOUNT_PATH} element={<ProfilePage />} />
        <Route path={SETTINGS_PATH} element={<SettingsPage />} />
        <Route path={MODULES_PATH} element={<ModulesPage />} />
        <Route path={LESSON_PATH_PATTERN} element={<LessonPage />} />
        <Route
          path={ADMIN_PATH}
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route path={GLOSSARY_PATH} element={<GlossaryPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
