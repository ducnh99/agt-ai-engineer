"use client";
import { Children, useRef, useState } from "react";
import { LuArrowLeft, LuArrowRight } from "react-icons/lu";

export default function LessonDeck({ children, titles, locale }) {
  const slides = Children.toArray(children);
  const [index, setIndex] = useState(0);
  const [readAll, setReadAll] = useState(false);
  const heading = useRef(null);
  const vi = locale === "vi";
  function navigate(next) {
    setReadAll(false);
    setIndex(next);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }
  return (
    <section className="lesson-deck" aria-label={vi ? "Nội dung bài học" : "Lesson content"}>
      <noscript><style>{'.lesson-deck .deck-panel[hidden]{display:block!important}.lesson-deck .deck-toolbar,.lesson-deck .deck-navigation{display:none}'}</style></noscript>
      <div className="deck-toolbar">
        <span className="deck-counter" aria-live="polite" aria-atomic="true">{vi ? "Mục" : "Section"} {index + 1} / {slides.length}</span>
        <label className="deck-select"><span>{vi ? "Chọn mục học" : "Choose a section"}</span>
          <select value={index} onChange={(event) => navigate(Number(event.target.value))}>
            {titles.map((title, i) => <option key={title} value={i}>{i + 1}. {title}</option>)}
          </select>
        </label>
        <div className="deck-quick-nav">
          <button className="deck-reading-mode" aria-pressed={readAll} onClick={() => { setReadAll(!readAll); setIndex(0); }}>
            {readAll ? (vi ? "Đọc từng mục" : "Read by section") : (vi ? "Đọc toàn bài" : "Read full lesson")}
          </button>
          <button className="icon-button" disabled={index === 0} aria-label={vi ? "Chuyển sang mục trước" : "Go to previous section"} title={vi ? "Mục trước" : "Previous section"} onClick={() => navigate(index - 1)}><LuArrowLeft aria-hidden="true" /></button>
          <button className="icon-button" disabled={index === slides.length - 1} aria-label={vi ? "Chuyển sang mục tiếp theo" : "Go to next section"} title={vi ? "Mục tiếp theo" : "Next section"} onClick={() => navigate(index + 1)}><LuArrowRight aria-hidden="true" /></button>
        </div>
      </div>
      {slides.map((slide, i) => (
        <section className="deck-panel" key={titles[i]} hidden={!readAll && index !== i}>
          <div className="deck-current-title" ref={index === i ? heading : null} tabIndex={-1}><span>{String(i + 1).padStart(2, "0")}</span><h2>{titles[i]}</h2></div>
          <div className="deck-slide">{slide}</div>
        </section>
      ))}
      <nav className="deck-navigation" aria-label={vi ? "Điều hướng mục học" : "Section navigation"}>
        <button className="button secondary" disabled={index === 0} onClick={() => navigate(index - 1)}><LuArrowLeft aria-hidden="true" />{vi ? "Mục trước" : "Previous section"}</button>
        <span>{index + 1} / {slides.length}</span>
        <button className="button primary" disabled={index === slides.length - 1} onClick={() => navigate(index + 1)}>{vi ? "Mục tiếp theo" : "Next section"}<LuArrowRight aria-hidden="true" /></button>
      </nav>
    </section>
  );
}
