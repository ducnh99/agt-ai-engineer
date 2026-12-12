"use client";

import Link from "next/link";
import {
  LuHouse,
  LuMap,
  LuChartNoAxesCombined,
  LuBookOpen,
  LuLibraryBig,
  LuArrowRight,
  LuArrowLeft,
  LuArrowUpRight,
  LuCheck,
  LuCodeXml,
  LuSparkles,
  LuLockKeyhole,
  LuMenu,
  LuSearch,
  LuClock3,
  LuGlobe,
  LuX,
  LuDownload,
  LuUpload,
  LuRotateCcw,
  LuBot,
  LuDatabase,
  LuUserRound,
  LuBrain,
  LuCloud,
  LuLayers,
} from "react-icons/lu";
import { SiPython } from "react-icons/si";
import { useEffect, useRef, useState } from "react";
import { useProgress, updateProgress, validBackup } from "@/lib/progress-store";
import LanguagePicker from "./language-picker";
import { PracticeSummary } from "./practice-tracker";
import sourceCatalog from "@/data/sources.json";
import { resetCompletion } from "@/lib/backup.mjs";

const words = {
  vi: {
    home: "Tổng quan",
    roadmap: "Lộ trình học",
    progress: "Tiến độ của tôi",
    profile: "Cá nhân",
    resources: "Tài nguyên", projects: "Projects", labs: "Lab tương tác", glossary: "Thuật ngữ", search: "Tìm kiếm", lab: "Lab tương tác",
    phases: "CÁC GIAI ĐOẠN",
    phase: "Giai đoạn",
    lessons: "bài học",
    week: "Tuần",
    done: "Đã hoàn thành",
    start: "Bắt đầu học",
    resume: "Tiếp tục học",
    all: "Xem lộ trình",
    intro: "HỌC & THỰC HÀNH AI ENGINEERING",
    hero: "Xây nền tảng vững.",
    accent: "Tạo sản phẩm AI thật.",
    path: "Hành trình của bạn",
    overview: "TỔNG QUAN",
    local: "Tiến độ được lưu trên trình duyệt này",
    project: "Sản phẩm đầu ra",
    learn: "Bạn sẽ học gì?",
    mark: "Đánh dấu đã đọc",
    unmark: "Đã đọc · Bỏ đánh dấu",
    next: "Bài tiếp theo",
    prev: "Bài trước",
    reference: "Đọc thêm từ nguồn chính thức",
    export: "Xuất bản sao lưu",
    import: "Nhập bản sao lưu",
    reset: "Đặt lại tiến độ",
    resetConfirm:
      "Đặt lại trạng thái đã đọc của tất cả bài học?",
    success: "Đã nhập bản sao lưu.",
    invalid: "File không đúng định dạng hoặc quá lớn (tối đa 1 MB).",
    storageError:
      "Không thể lưu trên trình duyệt. Hãy xuất bản sao lưu để giữ dữ liệu.",
    filter: "Tìm bài học, kỹ năng…",
    noResults: "Không tìm thấy bài học phù hợp.",
    pace: "Tiến độ học của bạn",
    completion: "Hoàn thành lộ trình",
    completeMessage:
      "Bạn đã hoàn thành toàn bộ lộ trình! Hãy ôn lại các bài và tiếp tục cải tiến capstone.",
    backupHint: "Nhập bản sao lưu sẽ thay tiến độ hiện tại.",
    menu: "Mở menu",
    close: "Đóng menu",
    progressLabel: "bài đã hoàn thành",
  },
  en: {
    home: "Overview",
    roadmap: "Learning roadmap",
    progress: "My progress",
    profile: "My profile",
    resources: "Resources", projects: "Projects", labs: "Interactive labs", glossary: "Glossary", search: "Search", lab: "Interactive lab",
    phases: "LEARNING PHASES",
    phase: "Phase",
    lessons: "lessons",
    week: "Weeks",
    done: "Completed",
    start: "Start learning",
    resume: "Continue learning",
    all: "Explore roadmap",
    intro: "LEARN & BUILD WITH AI ENGINEERING",
    hero: "Build strong foundations.",
    accent: "Create real AI products.",
    path: "Your learning journey",
    overview: "OVERVIEW",
    local: "Progress saved in this browser",
    project: "What you will build",
    learn: "What will you learn?",
    mark: "Mark as read",
    unmark: "Read · Undo",
    next: "Next lesson",
    prev: "Previous lesson",
    reference: "Read the official source",
    export: "Export backup",
    import: "Import backup",
    reset: "Reset progress",
    resetConfirm: "Reset read progress for all lessons?",
    success: "Backup imported.",
    invalid: "Invalid backup or file too large (maximum 1 MB).",
    storageError:
      "Browser storage is unavailable. Export a backup to keep your data.",
    filter: "Search lessons or skills…",
    noResults: "No matching lessons.",
    pace: "Your learning progress",
    completion: "Roadmap completion",
    completeMessage:
      "You have completed the roadmap! Review your lessons and keep improving your capstone.",
    backupHint: "Importing a backup replaces your current progress.",
    menu: "Open menu",
    close: "Close menu",
    progressLabel: "lessons completed",
  },
};

const icons = {
  home: LuHouse,
  map: LuMap,
  chart: LuChartNoAxesCombined,
  book: LuBookOpen,
  library: LuLibraryBig,
  arrow: LuArrowRight,
  back: LuArrowLeft,
  external: LuArrowUpRight,
  check: LuCheck,
  code: LuCodeXml,
  spark: LuSparkles,
  lock: LuLockKeyhole,
  menu: LuMenu,
  search: LuSearch,
  clock: LuClock3,
  globe: LuGlobe,
  close: LuX,
  download: LuDownload,
  upload: LuUpload,
  reset: LuRotateCcw,
  user: LuUserRound,
  agent: LuBot,
  database: LuDatabase,
  python: SiPython,
  brain: LuBrain,
  cloud: LuCloud,
  layers: LuLayers,
};
function Icon({ name, size = 20 }) {
  const Component = icons[name] || LuSparkles;
  return <Component size={size} aria-hidden="true" focusable="false" />;
}

export default function Workspace({
  locale,
  view,
  data,
  phaseSlug,
  lessonSlug,
  children,
  routePath,
}) {
  const t = words[locale],
    { phases, lessons } = data;
  const { data: state, ready, error: storageError } = useProgress();
  const setState = updateProgress;
  const [message, setMessage] = useState(""),
    [query, setQuery] = useState(""),
    [menu, setMenu] = useState(false);
  const input = useRef(null);
  const menuButton = useRef(null);
  const navigation = useRef(null);
  useEffect(() => {
    if (!menu) return;
    const panel = navigation.current;
    const controls = [...panel.querySelectorAll('a, button')];
    controls[0]?.focus();
    function handleKey(event) {
      if (event.key === "Escape") {
        setMenu(false);
        menuButton.current?.focus();
      }
      if (event.key === "Tab") {
        const first = controls[0], last = controls.at(-1);
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    }
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
    };
  }, [menu]);
  const [resourceKind, setResourceKind] = useState("all");
  const lesson = lessons.find((l) => l.slug === lessonSlug),
    phase = phases.find((p) => p.slug === phaseSlug);
  const url = (l) => `/${locale}/phases/${l.phase}/lessons/${l.slug}`;
  const done = lessons.filter((l) => state.completed[l.id]).length,
    percent = Math.round((done / lessons.length) * 100);
  const resume =
    lessons.find((l) => l.id === state.lastLesson && !state.completed[l.id]) ||
    lessons.find((l) => !state.completed[l.id]) ||
    lessons[0];
  const currentPath = routePath ?? (
    view === "home"
      ? ""
      : view === "lesson"
        ? `/phases/${phaseSlug}/lessons/${lessonSlug}`
        : view === "phase"
          ? `/phases/${phaseSlug}`
          : `/${view}`);
  useEffect(() => {
    if (ready && lesson && state.lastLesson !== lesson.id)
      updateProgress((s) => ({ ...s, lastLesson: lesson.id }));
  }, [lesson, ready, state.lastLesson]);
  const nav = [
    ["home", "home", t.home],
    ["projects", "code", t.projects],
    ["labs", "spark", t.labs],
    ["glossary", "book", t.glossary],
    ["resources", "library", t.resources],
  ];
  function exportBackup() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `ai-engineer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(href), 1000);
  }
  async function importBackup(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      if (file.size > 1048576) throw Error();
      const parsed = validBackup(JSON.parse(await file.text()));
      if (!parsed) throw Error();
      setState(parsed);
      setMessage(t.success);
    } catch {
      setMessage(t.invalid);
    }
    e.target.value = "";
  }
  const progressBar = (value, label) => (
    <div
      className="progress-track"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <span style={{ width: `${value}%` }} />
    </div>
  );
  const phaseCards = phases.filter(
    (p) =>
      !query ||
      `${p.title[locale]} ${p.tags.join(" ")} ${lessons
        .filter((l) => l.phase === p.slug)
        .map((l) => l.title[locale])
        .join(" ")}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  function card(p) {
    const items = lessons.filter((l) => l.phase === p.slug),
      count = items.filter((l) => state.completed[l.id]).length;
    return (
      <Link
        className={`phase-card color-${p.number}`}
        href={`/${locale}/phases/${p.slug}`}
        key={p.slug}
      >
        <div className="card-top">
          <span className="phase-icon">
            <Icon
              name={
                p.icon || "book"
              }
              size={25}
            />
          </span>
          <span className="phase-number">
            {t.phase} {String(p.number).padStart(2, "0")}
          </span>
          <span className="card-arrow">
            <Icon name="external" size={18} />
          </span>
        </div>
        <h3>{p.title[locale]}</h3>
        <div className="tags">
          {p.tags.map((x) => (
            <span key={x}>{x}</span>
          ))}
        </div>
        <div className="card-bottom">
          <span>
            {items.length} {t.lessons}
          </span>
          <span>
            {count}/{items.length}
          </span>
        </div>
        {progressBar((count / items.length) * 100, p.title[locale])}
      </Link>
    );
  }
  function lessonList(items) {
    return (
      <div className="lesson-list">
        {items.map((l, i) => (
          <Link href={url(l)} key={l.id} className="lesson-row">
            <span
              className={`lesson-index ${state.completed[l.id] ? "checked" : ""}`}
            >
              {state.completed[l.id] ? (
                <Icon name="check" />
              ) : (
                String(i + 1).padStart(2, "0")
              )}
            </span>
            <div>
              <h3>{l.title[locale]}</h3>
              <span>
                {phases.find((p) => p.slug === l.phase).title[locale]}
              </span>
            </div>
            <span className="row-arrow">
              <Icon name="arrow" size={18} />
            </span>
          </Link>
        ))}
      </div>
    );
  }
  return (
    <div className={`app-shell min-h-screen view-${view}`}>
      <a href="#main-content" className="skip-link">
        {locale === "vi" ? "Đến nội dung chính" : "Skip to main content"}
      </a>
      {menu && (
        <button
          className="menu-backdrop"
          aria-label={t.close}
          onClick={() => setMenu(false)}
        />
      )}
      <aside
        ref={navigation}
        onClick={(e) => {
          if (e.target.closest("a")) setMenu(false);
        }}
        id="workspace-navigation"
        className={`sidebar ${menu ? "is-open" : ""}`}
      >
        <button className="drawer-close icon-button" aria-label={t.close} onClick={() => {
          setMenu(false);
          menuButton.current?.focus();
        }}><Icon name="close" /></button>
        <Link className="brand" href={`/${locale}`}>
          <span className="brand-mark">
            ai
            <span>
              <Icon name="spark" size={16} />
            </span>
          </span>
          <span>AI Engineer</span>
        </Link>
        <nav>
          {nav.map(([id, icon, label]) => (
            <Link
              key={id}
              aria-current={(view === id || (view === "project" && id === "projects") || (view === "lab" && id === "labs")) ? "page" : undefined}
              className={`nav-item ${(view === id || (view === "project" && id === "projects") || (view === "lab" && id === "labs")) ? "active" : ""}`}
              href={`/${locale}${id === "home" ? "" : `/${id}`}`}
            >
              <Icon name={icon} />
              {label}
            </Link>
          ))}
        </nav>
        <div className="sidebar-label phase-label">{t.phases}</div>
        <nav className="phase-nav">
          {phases.map((p) => (
            <Link
              className={phaseSlug === p.slug ? "selected" : ""}
              aria-current={view === "phase" && phaseSlug === p.slug ? "page" : undefined}
              href={`/${locale}/phases/${p.slug}`}
              key={p.slug}
            >
              <span className={`phase-dot dot-${p.number}`} />
              <span>{p.title[locale]}</span>
              <small>{String(p.number).padStart(2, "0")}</small>
            </Link>
          ))}
        </nav>
      </aside>
      <div className="main-shell" inert={menu ? true : undefined}>
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-toggle"
              ref={menuButton}
              aria-label={menu ? t.close : t.menu}
              aria-expanded={menu}
              aria-controls="workspace-navigation"
              onClick={() => setMenu(!menu)}
            >
              <Icon name="menu" />
            </button>
            <span className="breadcrumb">
              {view === "project" ? t.projects : t[view] || phase?.title[locale]}
              {view === "home" && (
                <span className="header-spark">
                  <Icon name="spark" size={18} />
                </span>
              )}
            </span>
          </div>
          <div className="topbar-right">
            <Link href={`/${locale}/search`} className="icon-button" aria-label={t.search} title={t.search}><Icon name="search" /></Link>
            <LanguagePicker locale={locale} path={currentPath} />
            <Link
              href={`/${locale}/profile`}
              className="avatar profile-button"
              aria-label={t.profile}
              title={t.profile}
            >
              <Icon name="user" size={22} />
            </Link>
          </div>
        </header>
        <main className="main-content" id="main-content">
          {(message || storageError) && (
            <div className="notice" role="status">
              {message || t.storageError}
              <button aria-label={t.close} onClick={() => setMessage("")}>
                <Icon name="close" size={18} />
              </button>
            </div>
          )}
          {["projects", "project", "labs", "lab", "glossary", "search"].includes(view) && children}
          {view === "home" && (
            <>
              <section className="hero">
                <div className="hero-content">
                  <span className="eyebrow">
                    <span /> {t.intro}
                  </span>
                  <h1>
                    {t.hero}
                    <br />
                    <span>{t.accent}</span>
                  </h1>
                  <div className="hero-actions">
                    <Link href={url(resume)} className="button primary">
                      {done ? t.resume : t.start}
                      <Icon name="arrow" size={18} />
                    </Link>
                    <Link
                      href={`/${locale}#learning-path`}
                      className="button secondary"
                    >
                      {t.all}
                      <Icon name="external" size={17} />
                    </Link>
                  </div>
                </div>
                <div className="hero-art" aria-hidden="true">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <span className="float-chip chip-python">
                    <Icon name="python" size={22} /> <b>Python</b>
                  </span>
                  <span className="float-chip chip-rag">
                    <Icon name="database" size={22} /> <b>RAG</b>
                  </span>
                  <span className="float-chip chip-agent">
                    <Icon name="agent" size={22} /> <b>Agents</b>
                  </span>
                  <div className="ai-cube">
                    <span>
                      ai
                      <span>
                        <Icon name="spark" size={16} />
                      </span>
                    </span>
                    <small>ENGINEER</small>
                  </div>
                  <span className="art-star star-one">
                    <Icon name="spark" size={28} />
                  </span>
                  <span className="art-star star-two">
                    <Icon name="spark" size={20} />
                  </span>
                </div>
              </section>
              <section className="stats-grid">
                <div className="stat">
                  <span className="stat-icon violet">
                    <Icon name="map" />
                  </span>
                  <div>
                    <strong>
                      {String(phases.length).padStart(2, "0")} <small>{t.phase.toLowerCase()}</small>
                    </strong>
                  </div>
                </div>
                <div className="stat">
                  <span className="stat-icon mint">
                    <Icon name="book" />
                  </span>
                  <div>
                    <strong>
                      {lessons.length} <small>{t.lessons}</small>
                    </strong>
                  </div>
                </div>
                <div className="stat">
                  <span className="stat-icon peach">
                    <Icon name="chart" />
                  </span>
                  <div>
                    <strong>
                      {percent}% <small>{t.done.toLowerCase()}</small>
                    </strong>
                    <p>
                      {done}/{lessons.length} {t.progressLabel}
                    </p>
                  </div>
                </div>
              </section>
            </>
          )}
          {view === "home" && (
            <section id="learning-path" className="learning-path">
              <div className="section-heading">
                <h2>{t.path}</h2>
                <label className="search">
                  <Icon name="search" />
                  <input aria-label={t.filter} placeholder={t.filter} value={query} onChange={(e) => setQuery(e.target.value)} />
                </label>
              </div>
              <div className="phase-grid">{phaseCards.map(card)}</div>
              {!phaseCards.length && <p>{t.noResults}</p>}
            </section>
          )}
          {view === "phase" && phase && (
            <>
              <Link className="text-link" href={`/${locale}#learning-path`}>
                <Icon name="back" size={17} /> {t.roadmap}
              </Link>
              <section
                className={`page-heading phase-heading color-${phase.number}`}
              >
                <span className="section-kicker">
                  {t.phase} {phase.number} / {phases.length}
                </span>
                <h1>{phase.title[locale]}</h1>
                <div className="tags">
                  {phase.tags.map((tag) => (
                    <span key={tag}>{tag}</span>
                  ))}
                </div>
                <div className="project-callout">
                  <Icon name="spark" />
                  <div>
                    <small>{t.project}</small>
                    <strong>{phase.project[locale]}</strong>
                  </div>
                </div>
              </section>
              <h2 className="list-heading">{t.learn}</h2>
              {lessonList(lessons.filter((l) => l.phase === phase.slug))}
            </>
          )}
          {view === "lesson" && lesson && (
            <div className="lesson-layout">
              <article className="lesson-content">
                <Link
                  className="text-link"
                  href={`/${locale}/phases/${phase.slug}`}
                >
                  <Icon name="back" size={17} /> {phase.title[locale]}
                </Link>
                <div className="page-heading">
                  <h1>{lesson.title[locale]}</h1>
                </div>
                {children}
                <button
                  className={`button ${state.completed[lesson.id] ? "completed-button" : "primary"}`}
                  disabled={!ready}
                  onClick={() =>
                    setState((s) => ({
                      ...s,
                      completed: {
                        ...s.completed,
                        [lesson.id]: !s.completed[lesson.id],
                      },
                    }))
                  }
                >
                  <Icon name="check" />
                  {state.completed[lesson.id] ? t.unmark : t.mark}
                </button>
                <div className="lesson-pagination">
                  {lessons.indexOf(lesson) > 0 ? (
                    <Link href={url(lessons[lessons.indexOf(lesson) - 1])}>
                      <Icon name="back" size={17} /> {t.prev}
                    </Link>
                  ) : (
                    <span />
                  )}
                  {lessons.indexOf(lesson) < lessons.length - 1 ? (
                    <Link href={url(lessons[lessons.indexOf(lesson) + 1])}>
                      {t.next} <Icon name="arrow" size={17} />
                    </Link>
                  ) : (
                    <Link href={`/${locale}/profile`}>
                      {t.progress} <Icon name="arrow" size={17} />
                    </Link>
                  )}
                </div>
              </article>

            </div>
          )}
          {view === "profile" && (
            <>
              <div className="page-heading">
                <h1>{t.profile}</h1>
                <p>{t.backupHint}</p>
              </div>
              <div className="progress-summary">
                <div
                  className="progress-ring"
                  style={{ "--progress": `${percent * 3.6}deg` }}
                >
                  <span>{percent}%</span>
                </div>
                <div>
                  <h2>
                    {done}/{lessons.length} {t.progressLabel}
                  </h2>
                  <p>{done === lessons.length ? t.completeMessage : t.pace}</p>
                  <Link className="button primary" href={url(resume)}>
                    {t.resume} <Icon name="arrow" size={17} />
                  </Link>
                </div>
              </div>
              <div className="backup-actions">
                <button
                  className="button secondary"
                  disabled={!ready}
                  onClick={exportBackup}
                >
                  <Icon name="download" size={17} /> {t.export}
                </button>
                <button
                  className="button secondary"
                  disabled={!ready}
                  onClick={() => input.current.click()}
                >
                  <Icon name="upload" size={17} /> {t.import}
                </button>
                <input
                  ref={input}
                  hidden
                  type="file"
                  accept="application/json,.json"
                  onChange={importBackup}
                />
                <button
                  className="button danger"
                  disabled={!ready}
                  onClick={() => {
                    if (window.confirm(t.resetConfirm))
                      setState(resetCompletion);
                  }}
                >
                  <Icon name="reset" size={17} /> {t.reset}
                </button>
              </div>
              <PracticeSummary locale={locale} />
              <div className="phase-grid">{phases.map(card)}</div>
            </>
          )}
          {view === "resources" && (
            <>
              <div className="page-heading">
                <h1>{t.resources}</h1>
              </div>
              <div
                className="resource-filters"
                aria-label={
                  locale === "vi" ? "Loại tài nguyên" : "Resource type"
                }
              >
                {["all", "docs", "course", "engineering"].map((kind) => (
                  <button
                    key={kind}
                    className={resourceKind === kind ? "active" : ""}
                    aria-pressed={resourceKind === kind}
                    onClick={() => setResourceKind(kind)}
                  >
                    {
                      {
                        vi: {
                          all: "Tất cả",
                          docs: "Tài liệu",
                          course: "Khóa học",
                          engineering: "Bài kỹ thuật",
                        },
                        en: {
                          all: "All sources",
                          docs: "Documentation",
                          course: "Courses",
                          engineering: "Engineering",
                        },
                      }[locale][kind]
                    }
                  </button>
                ))}
              </div>
              <div className="resources-grid">
                {Object.values(sourceCatalog)
                  .filter(
                    (source) =>
                      resourceKind === "all" || source.kind === resourceKind,
                  )
                  .map((source, index) => (
                    <a
                      className={`resource-card color-${(index % 6) + 1}`}
                      key={source.id}
                      href={source.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <span className="phase-icon">
                        <Icon name="book" />
                      </span>
                      <span className="resource-type">
                        {
                          {
                            vi: {
                              docs: "Tài liệu",
                              course: "Khóa học",
                              engineering: "Bài kỹ thuật",
                            },
                            en: {
                              docs: "Documentation",
                              course: "Course",
                              engineering: "Engineering article",
                            },
                          }[locale][source.kind]
                        }
                      </span>
                      <h2>{source.title}</h2>
                      <span className="text-link">
                        {t.reference}
                        <Icon name="external" size={17} />
                      </span>
                    </a>
                  ))}
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
