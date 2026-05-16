import { useEffect } from "react";
import { createPortal } from "react-dom";
import { useAchievements } from "../context/useAchievements";
import "./AchievementToast.css";

const AUTO_DISMISS_MS = 4800;

function ToastItem({ data, onDismiss }) {
  const { toastId, title, xpReward, imageUrl } = data;

  useEffect(() => {
    const t = setTimeout(() => onDismiss(toastId), AUTO_DISMISS_MS);
    return () => clearTimeout(t);
  }, [toastId, onDismiss]);

  return (
    <div className="achievement-toast" role="status">
      <div className="achievement-toast__glow" aria-hidden />
      <div className="achievement-toast__thumb">
        <img src={imageUrl} alt="" className="achievement-toast__img" />
      </div>
      <div className="achievement-toast__body">
        <p className="achievement-toast__label">Достижение разблокировано!</p>
        <p className="achievement-toast__title">{title}</p>
        <p className="achievement-toast__xp">+{xpReward} XP</p>
      </div>
    </div>
  );
}

function AchievementToast() {
  const { toasts, dismissToast } = useAchievements();

  return createPortal(
    <div className="achievement-toast-host" aria-live="polite">
      {toasts.map((t) => (
        <ToastItem key={t.toastId} data={t} onDismiss={dismissToast} />
      ))}
    </div>,
    document.body
  );
}

export default AchievementToast;
