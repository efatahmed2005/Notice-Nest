import { useEffect, useRef, useState } from "react";
import { BrandMark, categories, dateLabel, Icon } from "./ui.jsx";

// Main workspace layout: sidebar navigation, topbar with theme toggle, Home dashboard, and Notice board
export default function Workspace({
  user,
  notices,
  view,
  onView,
  onOpen,
  onCreate,
  onManage,
  onAccount,
  onSignOut,
  canWrite,
  theme,
  onTheme,
}) {
  const [category, setCategory] = useState("ALL"),
    [query, setQuery] = useState(""),
    [department, setDepartment] = useState("ALL"),
    [sort, setSort] = useState("newest"),
    [menu, setMenu] = useState(false);
  const sidebar = useRef(null),
    menuButton = useRef(null);
  const departmentNames = {
    ALL: "Campus-wide",
    ...Object.fromEntries(user.departments.map((d) => [d.id, d.name])),
  };
  // Close mobile sidebar automatically when clicking outside or pressing Escape
  useEffect(() => {
    const click = (e) => {
      if (
        !sidebar.current?.contains(e.target) &&
        !menuButton.current?.contains(e.target)
      )
        setMenu(false);
    };
    const key = (e) => {
      if (e.key === "Escape") setMenu(false);
    };
    document.addEventListener("click", click);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("click", click);
      document.removeEventListener("keydown", key);
    };
  }, []);
  // Close mobile sidebar automatically when clicking outside or pressing Escape
  useEffect(() => {
    if (
      !["ALL", "CAMPUS", ...user.departments.map((d) => d.id)].includes(
        department,
      )
    )
      setDepartment("ALL");
  }, [user, department]);
  const navigate = (v) => {
    onView(v);
    setMenu(false);
  };
  const reset = () => {
    setCategory("ALL");
    setQuery("");
    setDepartment("ALL");
  };
  // Filter notices by category, department, and search query, then sort by date
  const filtered = query.trim() || category !== "ALL" || department !== "ALL";
  const visible = notices
    .filter(
      (n) =>
        (category === "ALL" || n.category === category) &&
        (department === "ALL" ||
          n.department === (department === "CAMPUS" ? "ALL" : department)) &&
        (!query.trim() ||
          [n.title, n.content, n.author, n.department, n.audience]
            .join(" ")
            .toLowerCase()
            .includes(query.trim().toLowerCase())),
    )
    .sort((a, b) =>
      sort === "oldest" ? a.created - b.created : b.created - a.created,
    );
  // Top 3 most recently published notices for the Home dashboard
  const recent = notices
    .filter((n) => n.status === "PUBLISHED")
    .sort((a, b) => (b.publishedAt || b.created) - (a.publishedAt || a.created))
    .slice(0, 3);
  return (
    <div className="app-layout" id="appLayout">
      <aside
        className={`sidebar${menu ? " open" : ""}`}
        id="sidebar"
        ref={sidebar}
        aria-label="Main navigation"
      >
        <a
          className="brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            navigate("home");
          }}
        >
          <BrandMark size={36} />
          <span>
            NoticeNest<small>Institutional notice board</small>
          </span>
        </a>
        <div className="nav-heading">WORKSPACE</div>
        <nav aria-label="Workspace pages and notice categories" id="navigation">
          <button
            className={`nav-item${view === "home" ? " active" : ""}`}
            id="homeNav"
            data-view="home"
            aria-current={view === "home" ? "page" : undefined}
            onClick={() => navigate("home")}
          >
            Home
          </button>
          {Object.entries(categories).map(([key, label]) => (
            <button
              key={key}
              className={`nav-item${view === "board" && category === key ? " active" : ""}`}
              data-category={key}
              aria-current={
                view === "board" && category === key ? "page" : undefined
              }
              onClick={() => {
                setCategory(key);
                navigate("board");
              }}
            >
              <span className="nav-symbol">
                <Icon />
              </span>
              {label}
              {key === "ALL" && (
                <span id="totalCount" className="count">
                  {notices.length}
                </span>
              )}
            </button>
          ))}
          <button
            className="nav-item"
            id="manageButton"
            hidden={user.role !== "ADMIN"}
            onClick={() => {
              setMenu(false);
              onManage();
            }}
          >
            Administration
          </button>
          <button className="nav-item" data-sign-out onClick={onSignOut}>
            Sign out
          </button>
        </nav>
        <div className="sidebar-note">
          <span className="small-label">NOTICE BOARD</span>
          <p>
            Department updates,
            <br />
            in one place.
          </p>
        </div>
        <div className="workspace-profile">
          <div className="profile-mark" aria-hidden="true">
            N
          </div>
          <div>
            <strong id="workspaceRole">{user.name}</strong>
            <small id="workspaceDept">
              {user.role === "ADMIN"
                ? "University administrator"
                : user.departments.map((d) => d.code).join(", ") ||
                  "No departments assigned"}
            </small>
          </div>
          <button
            className="icon-button"
            id="workspaceButton"
            aria-label="Account settings"
            onClick={() => {
              setMenu(false);
              onAccount();
            }}
          >
            <Icon name="settings" />
          </button>
        </div>
      </aside>
      <div className="main-shell">
        <header className="topbar">
          <div className="breadcrumb">
            <button
              ref={menuButton}
              className="icon-button mobile-menu"
              id="menuButton"
              aria-label={menu ? "Close navigation" : "Open navigation"}
              aria-expanded={menu}
              aria-controls="sidebar"
              onClick={() => setMenu(!menu)}
            >
              <Icon name="menu" />
            </button>
            <span>Workspace</span>
            <span aria-hidden="true">/</span>
            <strong id="breadcrumbTitle">
              {view === "home" ? "Home" : "Notice board"}
            </strong>
          </div>
          <button
            className="text-button"
            id="themeButton"
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
            onClick={onTheme}
          >
            {theme === "dark" ? "Light theme" : "Dark theme"}
          </button>
        </header>
        <main id="main" tabIndex={-1}>
          <section
            id="homeView"
            aria-labelledby="homeTitle"
            hidden={view !== "home"}
          >
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1 id="homeTitle">Welcome, {user.name}</h1>
            <p className="lede" id="homeIntro">
              {user.role === "ADMIN"
                ? "Notices from across the university are available to you."
                : user.departments.length
                  ? `Notices for ${user.departments.map((d) => d.name).join(", ")} are available to you.`
                  : "Your account has no department assigned yet."}
            </p>
            <div className="home-actions">
              <button
                className="button primary"
                id="homeOpenBoard"
                onClick={() => navigate("board")}
              >
                Open notice board
              </button>
              <button
                className="button secondary"
                id="homeNewNotice"
                hidden={!canWrite}
                onClick={onCreate}
              >
                New notice
              </button>
              <button
                className="button secondary"
                id="homeManage"
                hidden={user.role !== "ADMIN"}
                onClick={onManage}
              >
                Administration
              </button>
            </div>
            <section className="home-recent" aria-labelledby="homeRecentTitle">
              <div className="home-recent-heading">
                <h2 id="homeRecentTitle">Recent notices</h2>
                <button
                  className="text-button"
                  id="homeSeeAll"
                  onClick={() => navigate("board")}
                >
                  See all
                </button>
              </div>
              <div id="homeRecentList">
                {recent.length ? (
                  recent.map((n) => (
                    <button
                      key={n.id}
                      className={`home-recent-item${n.isRead ? "" : " unread"}`}
                      data-home-notice={n.id}
                      onClick={() => onOpen(n.id)}
                    >
                      {!n.isRead && (
                        <span className="unread-dot" aria-hidden="true" />
                      )}
                      <span>{n.title}</span>
                      <span>{dateLabel(n.publishedAt || n.created)}</span>
                    </button>
                  ))
                ) : (
                  <p className="home-empty">
                    No published notices are available yet.
                  </p>
                )}
              </div>
            </section>
          </section>
          <div id="boardView" hidden={view !== "board"}>
            <div className="page-heading">
              <div>
                <p className="eyebrow">CAMPUS COMMUNICATIONS</p>
                <h1>Notice board</h1>
                <p className="lede">
                  Announcements, schedules, and updates for your department.
                </p>
              </div>
              <button
                className="button primary"
                id="newNotice"
                hidden={!canWrite}
                onClick={onCreate}
              >
                <span aria-hidden="true">+</span> New notice
              </button>
            </div>
            <div className="storage-note">
              <span className="status-marker" aria-hidden="true" />
              <div>
                <strong id="connectionTitle">University notice board</strong>
                <span>
                  Notices are filtered using your current university
                  assignments.
                </span>
              </div>
              <button
                className="text-button"
                id="changeView"
                onClick={onAccount}
              >
                My account
              </button>
            </div>
            <section className="board" aria-label="Notice board">
              <div className="board-heading">
                <div>
                  <h2 id="sectionTitle">{categories[category]}</h2>
                  <span id="resultCount" aria-live="polite">
                    {visible.length}{" "}
                    {visible.length === 1 ? "notice" : "notices"}
                  </span>
                </div>
                <label className="sort-control">
                  Sort by
                  <select
                    id="sort"
                    value={sort}
                    onChange={(e) => setSort(e.target.value)}
                  >
                    <option value="newest">Newest first</option>
                    <option value="oldest">Oldest first</option>
                  </select>
                </label>
              </div>
              <div className="filters">
                <label className="search">
                  <Icon name="search" />
                  <input
                    type="search"
                    id="search"
                    aria-label="Search notices"
                    placeholder="Search notices, keywords, authors…"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </label>
                <label className="department-filter">
                  <span className="sr-only">Department</span>
                  <select
                    id="department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                  >
                    <option value="ALL">All available notices</option>
                    <option value="CAMPUS">Campus-wide</option>
                    {user.departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <div id="noticeList">
                {visible.map((n) => (
                  <article
                    key={n.id}
                    className={`notice-row${n.isRead ? "" : " unread"}`}
                  >
                    <div className="notice-main">
                      <span
                        className={`category${n.category === "URGENT" ? " urgent" : ""}`}
                      >
                        {categories[n.category]}
                      </span>
                      <h3>
                        <button
                          className="notice-link"
                          data-id={n.id}
                          onClick={() => onOpen(n.id)}
                        >
                          {!n.isRead && (
                            <span className="unread-dot" aria-hidden="true" />
                          )}
                          {n.title}
                        </button>
                      </h3>
                      {n.content && n.content !== n.title && <p>{n.content}</p>}
                      {(n.keywords || [])
                        .filter(
                          (k) =>
                            k !== n.title && !(n.content || "").includes(k),
                        )
                        .slice(0, 2)
                        .map((k) => (
                          <p key={k} className="notice-key-phrase">
                            {k}
                          </p>
                        ))}
                      <div className="notice-meta">
                        <span>{n.author}</span>
                        <span>
                          {departmentNames[n.department] || "Department"}
                        </span>
                        <span>{n.audience}</span>
                        <span>{n.status}</span>
                        {n.file && <span>Read attached document</span>}
                      </div>
                    </div>
                    <time
                      className="notice-date"
                      dateTime={new Date(n.created).toISOString()}
                    >
                      {dateLabel(n.created)}
                    </time>
                  </article>
                ))}
              </div>
              <div
                className="empty-state"
                id="emptyState"
                hidden={visible.length > 0}
              >
                <h3 id="emptyTitle">
                  {filtered ? "No matching notices" : "No notices yet"}
                </h3>
                <p id="emptyDescription">
                  {filtered
                    ? "Try another search or clear your filters to see more notices."
                    : "There are no notices available to your account yet."}
                </p>
                <button
                  className="button secondary"
                  id="emptyAction"
                  onClick={filtered ? reset : canWrite ? onCreate : onAccount}
                >
                  {filtered
                    ? "Clear filters"
                    : canWrite
                      ? "Create your first notice"
                      : "My account"}
                </button>
              </div>
              <div className="board-footer">
                <span>Only notices available to your account are shown.</span>
                <span id="footerCount">
                  {visible.length} {visible.length === 1 ? "notice" : "notices"}
                </span>
              </div>
            </section>
          </div>
          <footer className="page-footer">
            <span>NoticeNest</span>
            <span>Built for everyday campus communication.</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
