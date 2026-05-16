import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { HiOutlinePencil } from "react-icons/hi";
import { HiArrowUpTray } from "react-icons/hi2";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { DEFAULT_AVATAR_URL } from "../constants/avatar";
import { ACCOUNT_PATH } from "../config/paths";
import { useAuth } from "../context/useAuth";
import "./SettingsPage.css";

const LANGUAGE_OPTIONS = [
  { value: "ru", label: "Русский" },
  { value: "en", label: "English" },
];

const THEME_OPTIONS = [
  { value: "dark", label: "Темная" },
  { value: "light", label: "Светлая" },
];

const emptyForm = {
  name: "",
  email: "",
  oldPassword: "",
  newPassword: "",
  avatar: DEFAULT_AVATAR_URL,
  language: "ru",
  theme: "dark",
};

const MAX_AVATAR_SIDE = 768;
const TARGET_AVATAR_BYTES = 420 * 1024;

function formFromUser(u) {
  return {
    name: u.name ?? u.username ?? "",
    email: u.email ?? "",
    oldPassword: "",
    newPassword: "",
    avatar: u.avatarUrl ?? DEFAULT_AVATAR_URL,
    language: "ru",
    theme: "dark",
  };
}

function dataUrlToApproxBytes(dataUrl) {
  const base64 = dataUrl.split(",")[1] || "";
  return Math.floor((base64.length * 3) / 4);
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Некорректный формат изображения"));
      }
    };
    reader.onerror = () => reject(new Error("Не удалось прочитать изображение"));
    reader.readAsDataURL(file);
  });
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Не удалось обработать изображение"));
    image.src = src;
  });
}

async function compressAvatar(file) {
  const sourceDataUrl = await fileToDataUrl(file);
  const image = await loadImage(sourceDataUrl);
  const scale = Math.min(1, MAX_AVATAR_SIDE / Math.max(image.width, image.height));
  const targetWidth = Math.max(1, Math.round(image.width * scale));
  const targetHeight = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Не удалось подготовить изображение");
  ctx.drawImage(image, 0, 0, targetWidth, targetHeight);

  let quality = 0.9;
  let compressed = canvas.toDataURL("image/jpeg", quality);
  while (dataUrlToApproxBytes(compressed) > TARGET_AVATAR_BYTES && quality > 0.45) {
    quality -= 0.1;
    compressed = canvas.toDataURL("image/jpeg", quality);
  }
  return compressed;
}

function SettingsPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const { user, isAuthenticated, updateProfile, deleteAccount } = useAuth();

  const [form, setForm] = useState(() => (user ? formFromUser(user) : emptyForm));

  const [formError, setFormError] = useState("");
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    let rafId;
    if (user) {
      rafId = requestAnimationFrame(() => setForm(formFromUser(user)));
    }
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [user]);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  function handleCancel() {
    navigate(ACCOUNT_PATH);
  }

  function handleUploadClick() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    setFormError("");
    try {
      const compressed = await compressAvatar(file);
      setForm((prev) => ({ ...prev, avatar: compressed }));
    } catch {
      setFormError("Не удалось загрузить изображение. Попробуйте другой файл.");
    }
    event.target.value = "";
  }

  function handleDeletePhoto() {
    setForm((prev) => ({ ...prev, avatar: DEFAULT_AVATAR_URL }));
  }

  async function handleSave(event) {
    event.preventDefault();
    setFormError("");

    const n = form.name.trim();
    const e = form.email.trim();
    if (!n || !e) {
      setFormError("Заполните имя и email.");
      return;
    }

    const updates = {
      name: n,
      email: e,
      avatarUrl: form.avatar,
    };

    try {
      await updateProfile({
        username: updates.name,
        email: updates.email,
        avatarUrl: updates.avatarUrl,
      });
      setForm((prev) => ({ ...prev, oldPassword: "", newPassword: "" }));
      setToast("Изменения сохранены");
    } catch (e) {
      setFormError(e?.response?.data?.message || "Не удалось сохранить.");
    }
  }

  function handleDeleteAccount() {
    if (!window.confirm("Вы уверены? Аккаунт будет удалён безвозвратно.")) {
      return;
    }
    deleteAccount();
    navigate("/");
  }

  return (
    <div className="settings-page">
      <div className="settings-page__bg" aria-hidden />
      <div className="settings-page__shell">
        <Header />

        <main className="settings-page__main">
          <div className="settings-page__inner">
            <form className="settings-page__glass" onSubmit={handleSave} noValidate>
              <h1 className="settings-page__heading">S E T T I N G S</h1>

              <div className="settings-page__body">
                <div className="settings-page__col settings-page__col--account">
                  <section className="settings-page__section settings-page__section--account" aria-label="Данные аккаунта">
                    <div className="settings-page__section-fields settings-page__section-fields--account">
                      <label className="settings-page__row">
                        <span className="settings-page__label">Имя</span>
                        <span className="settings-page__input-wrap">
                          <input
                            className="settings-page__control settings-page__input"
                            type="text"
                            name="name"
                            value={form.name}
                            onChange={(ev) => setForm((p) => ({ ...p, name: ev.target.value }))}
                            autoComplete="name"
                          />
                          <HiOutlinePencil className="settings-page__input-icon" aria-hidden />
                        </span>
                      </label>

                      <label className="settings-page__row">
                        <span className="settings-page__label">Email</span>
                        <span className="settings-page__input-wrap">
                          <input
                            className="settings-page__control settings-page__input"
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={(ev) => setForm((p) => ({ ...p, email: ev.target.value }))}
                            autoComplete="email"
                          />
                          <HiOutlinePencil className="settings-page__input-icon" aria-hidden />
                        </span>
                      </label>

                      <label className="settings-page__row">
                        <span className="settings-page__label">Старый пароль</span>
                        <input
                          className="settings-page__control settings-page__input"
                          type="password"
                          name="oldPassword"
                          value={form.oldPassword}
                          onChange={(ev) => setForm((p) => ({ ...p, oldPassword: ev.target.value }))}
                          autoComplete="current-password"
                          placeholder="••••••••"
                        />
                      </label>

                      <label className="settings-page__row">
                        <span className="settings-page__label">Новый пароль</span>
                        <input
                          className="settings-page__control settings-page__input"
                          type="password"
                          name="newPassword"
                          value={form.newPassword}
                          onChange={(ev) => setForm((p) => ({ ...p, newPassword: ev.target.value }))}
                          autoComplete="new-password"
                          placeholder="••••••••"
                        />
                      </label>
                    </div>
                  </section>

                  <section className="settings-page__section settings-page__section--interface" aria-labelledby="settings-interface-heading">
                    <h2 id="settings-interface-heading" className="settings-page__interface-heading">
                      I N T E R F A C E
                    </h2>
                    <div className="settings-page__section-fields">
                      <label className="settings-page__row">
                        <span className="settings-page__label">Язык</span>
                        <span className="settings-page__select-wrap">
                          <select
                            className="settings-page__control settings-page__select"
                            value={form.language}
                            onChange={(ev) => setForm((p) => ({ ...p, language: ev.target.value }))}
                          >
                            {LANGUAGE_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </span>
                      </label>

                      <label className="settings-page__row">
                        <span className="settings-page__label">Тема</span>
                        <span className="settings-page__select-wrap">
                          <select
                            className="settings-page__control settings-page__select"
                            value={form.theme}
                            onChange={(ev) => setForm((p) => ({ ...p, theme: ev.target.value }))}
                          >
                            {THEME_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                        </span>
                      </label>
                    </div>
                  </section>
                </div>

                <div className="settings-page__col settings-page__col--profile">
                  <div className="settings-page__avatar-panel">
                    <div className="settings-page__avatar-section">
                      <div className="settings-page__avatar-glow" aria-hidden />
                      <div className="settings-page__avatar-ring">
                        <img className="settings-page__avatar-img" src={form.avatar} alt="" />
                      </div>
                      <div className="settings-page__avatar-actions">
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="settings-page__file-input"
                          onChange={handleFileChange}
                          aria-hidden
                          tabIndex={-1}
                        />
                        <button
                          type="button"
                          className="settings-page__btn settings-page__btn--upload"
                          onClick={handleUploadClick}
                        >
                          <HiArrowUpTray className="settings-page__btn-icon" aria-hidden />
                          Загрузить фото
                        </button>
                        <button
                          type="button"
                          className="settings-page__btn settings-page__btn--muted"
                          onClick={handleDeletePhoto}
                        >
                          Удалить
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {formError ? (
                <p className="settings-page__error" role="alert">
                  {formError}
                </p>
              ) : null}

              <div className="settings-page__footer">
                <div className="settings-page__footer-left">
                  <button type="button" className="settings-page__btn settings-page__btn--muted" onClick={handleCancel}>
                    Отмена
                  </button>
                  <button type="submit" className="settings-page__btn settings-page__btn--primary">
                    Сохранить
                  </button>
                </div>
                <button
                  type="button"
                  className="settings-page__btn settings-page__btn--danger"
                  onClick={handleDeleteAccount}
                >
                  Удалить аккаунт
                </button>
              </div>
            </form>
          </div>
        </main>

        <Footer />
      </div>

      {toast ? (
        <div className="settings-page__toast" role="status">
          {toast}
        </div>
      ) : null}
    </div>
  );
}

export default SettingsPage;
