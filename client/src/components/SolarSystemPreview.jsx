import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import SolarSystemScene from "./SolarSystemScene";
import "./SolarSystemPreview.css";

const previewImageUrl =
  "https://images.unsplash.com/photo-1614730321146-b6fa6a46bcb4?w=960&q=80";

const SolarSystemPreview = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    if (!isModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isModalOpen]);

  const modal =
    isModalOpen &&
    createPortal(
      <div
        className="solar-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-label="Интерактивная модель Солнечной системы"
      >
        <button
          type="button"
          className="solar-preview-modal__close"
          onClick={() => setIsModalOpen(false)}
          aria-label="Закрыть полноэкранный режим"
        >
          <span aria-hidden="true">×</span>
        </button>
        <div className="solar-preview-modal__scene">
          <SolarSystemScene />
        </div>
      </div>,
      document.body
    );

  return (
    <section className="solar-preview" aria-labelledby="solar-preview-heading">
      <div className="solar-preview__inner">
        <div className="solar-preview__media-wrap">
          <div
            className="solar-preview__thumb"
            style={{ backgroundImage: `url(${previewImageUrl})` }}
          >
            <button
              type="button"
              className="solar-preview__cta"
              onClick={() => setIsModalOpen(true)}
            >
              <span className="solar-preview__cta-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path
                    d="M9 3H5a2 2 0 0 0-2 2v4M21 15v4a2 2 0 0 1-2 2h-4M15 3h4a2 2 0 0 1 2 2v4M3 9V5a2 2 0 0 1 2-2h4"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              Рассмотреть
            </button>
          </div>
        </div>

        <div className="solar-preview__text">
          <h2 id="solar-preview-heading" className="solar-preview__title">
            Интерактивная модель Солнечной системы
          </h2>
          <p className="solar-preview__paragraph">
            Вращайте планеты, приближайте орбиты и читайте краткие карточки о каждом небесном теле — от Меркурия до Плутона.
          </p>
          <p className="solar-preview__paragraph">
            Модель помогает быстро сориентироваться в масштабах и расстояниях: это удобная отправная точка перед углублёнными уроками и глоссарием.
          </p>
        </div>
      </div>
      {modal}
    </section>
  );
};

export default SolarSystemPreview;
