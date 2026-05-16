import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import api from "../api/axios";
import { getAchievementById } from "../data/achievements";
import { ACHIEVEMENT_UNLOCK_EVENT } from "./achievementEvents";
import { useAuth } from "./useAuth";

const AchievementContext = createContext(null);
const FALLBACK_ACHIEVEMENT_IMAGE = "/images/achievements/trophy.png";

function normalizeAchievementCodes(items) {
  if (!Array.isArray(items)) return [];
  return items
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") return item.code ?? item.id ?? item.achievement?.code;
      return null;
    })
    .filter(Boolean);
}

export function AchievementProvider({ children }) {
  const { user, refreshUser, isAuthenticated } = useAuth();
  const [toasts, setToasts] = useState([]);
  const unlockInFlightRef = useRef(new Set());
  const lastToastAtRef = useRef(new Map());
  const unlockedAchievementCodes = useMemo(
    () => normalizeAchievementCodes(user?.unlockedAchievements),
    [user?.unlockedAchievements]
  );

  const pushToast = useCallback((achievement) => {
    const toastId = `${achievement.id}-${Date.now()}`;
    setToasts((prev) => [...prev, { ...achievement, toastId }]);
  }, []);

  const dismissToast = useCallback((toastId) => {
    setToasts((prev) => prev.filter((t) => t.toastId !== toastId));
  }, []);

  const unlockAchievement = useCallback(
    async (id) => {
      console.log("[Achievements] Вызов принят", { id });
      console.log("[Achievements] Проверка авторизации", { isAuthenticated });
      if (!isAuthenticated) {
        console.warn("[Achievements] Unlock остановлен: пользователь не авторизован", { id });
        return false;
      }

      console.log("[Achievements] Поиск локальных данных", { id });
      const localAchievement = getAchievementById(id);
      if (!localAchievement) {
        console.warn("[Achievements] Локальные данные достижения не найдены, запрос все равно будет отправлен", { id });
      }

      if (unlockedAchievementCodes.includes(id)) {
        console.log("[Achievements] Достижение уже разблокировано локально", { id });
        return false;
      }
      if (unlockInFlightRef.current.has(id)) {
        console.log("[Achievements] Запрос уже выполняется", { id });
        return false;
      }

      unlockInFlightRef.current.add(id);
      try {
        console.log("[Achievements] Отправка API-запроса", { endpoint: "/achievements/unlock", id });
        const response = await api.post("/achievements/unlock", { code: id });
        console.log("[Achievements] Результат ответа", response.data);
        if (response.data?.unlocked === false) return false;

        const toastAchievement = localAchievement ?? {
          id,
          title: response.data?.achievement?.title ?? id,
          xpReward: response.data?.achievement?.xpReward ?? 0,
          imageUrl: response.data?.achievement?.icon ?? FALLBACK_ACHIEVEMENT_IMAGE,
        };
        const now = Date.now();
        const lastShown = lastToastAtRef.current.get(id) || 0;
        if (now - lastShown > 1200) {
          pushToast(toastAchievement);
          lastToastAtRef.current.set(id, now);
        }
        refreshUser().catch(() => {});
        return true;
      } catch (error) {
        console.error("[Achievements] Ошибка API-запроса", {
          id,
          message: error?.response?.data?.message || error?.message,
        });
        return false;
      } finally {
        unlockInFlightRef.current.delete(id);
      }
    },
    [isAuthenticated, pushToast, refreshUser, unlockedAchievementCodes]
  );

  useEffect(() => {
    const handler = (e) => {
      const rawId = e.detail?.id;
      if (typeof rawId === "string") {
        unlockAchievement(rawId).catch(() => {});
      }
    };
    window.addEventListener(ACHIEVEMENT_UNLOCK_EVENT, handler);
    return () => window.removeEventListener(ACHIEVEMENT_UNLOCK_EVENT, handler);
  }, [unlockAchievement]);

  useEffect(() => {
    if (!isAuthenticated || !user || user.level < 5) return;
    if (unlockedAchievementCodes.includes("reach_level_5")) return;
    const rafId = requestAnimationFrame(() => {
      unlockAchievement("reach_level_5").catch(() => {});
    });
    return () => cancelAnimationFrame(rafId);
  }, [isAuthenticated, unlockAchievement, unlockedAchievementCodes, user]);

  const value = useMemo(
    () => ({
      user,
      unlockAchievement,
      toasts,
      dismissToast,
    }),
    [user, unlockAchievement, toasts, dismissToast]
  );

  return <AchievementContext.Provider value={value}>{children}</AchievementContext.Provider>;
}

export default AchievementContext;
