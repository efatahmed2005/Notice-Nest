import { useCallback, useEffect, useState } from "react";
import { api, setCsrfToken } from "./api.js";
import { AppStyles } from "./styles.jsx";
import Auth, { AccountState } from "./components/Auth.jsx";
import Workspace from "./components/Workspace.jsx";
import Account from "./components/Account.jsx";
import Administration from "./components/Administration.jsx";
import {
  Composer,
  NoticeDetails,
  DeleteNotice,
  DocumentPreview,
} from "./components/Notices.jsx";

export default function App() {
  const [publicDepartments, setPublicDepartments] = useState([]);
  const [adminDepartments, setAdminDepartments] = useState([]);
  const [adminUsers, setAdminUsers] = useState([]);
  const [audiences, setAudiences] = useState([]);
  const [notices, setNotices] = useState([]);
  const [user, setUser] = useState(null);
  const [googleOAuth, setGoogleOAuth] = useState(false);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState("home");
  const [authMessage, setAuthMessage] = useState("");
  const [authPanel, setAuthPanel] = useState("student");
  const [resetToken, setResetToken] = useState("");
  const [toast, setToast] = useState("");
  const [accountOpen, setAccountOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [composer, setComposer] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [documentOpen, setDocumentOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("noticenest_theme") === "dark"
        ? "dark"
        : "light";
    } catch {
      return "light";
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("noticenest_theme", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(timer);
  }, [toast]);

  const loadWorkspaceData = useCallback(async (activeUser) => {
    if (!activeUser || activeUser.status !== "APPROVED" || activeUser.mustChangePassword) {
      setNotices([]);
      setAudiences([]);
      return;
    }
    const [noticeList, audienceList] = await Promise.all([
      api("/api/notices"),
      api("/api/audiences"),
    ]);
    setNotices(noticeList);
    setAudiences(audienceList);
  }, []);

  const loadAdminData = useCallback(async () => {
    const [depts, users] = await Promise.all([
      api("/api/admin/departments"),
      api("/api/admin/users"),
    ]);
    setAdminDepartments(depts);
    setAdminUsers(users);
  }, []);

  const applySession = useCallback(
    async (sessionData) => {
      setCsrfToken(sessionData?.csrfToken || "");
      setUser(sessionData?.user || null);
      if (sessionData?.user) {
        await loadWorkspaceData(sessionData.user);
      } else {
        setNotices([]);
        setAudiences([]);
        setAdminDepartments([]);
        setAdminUsers([]);
      }
    },
    [loadWorkspaceData],
  );

  useEffect(() => {
    let active = true;
    async function init() {
      try {
        const [cfg, depts] = await Promise.all([
          api("/api/config"),
          api("/api/departments/public"),
        ]);
        if (active) {
          setGoogleOAuth(!!cfg.googleOAuth);
          setPublicDepartments(depts);
        }

        const hash = window.location.hash || "";
        if (hash.startsWith("#auth_error=")) {
          const msg = decodeURIComponent(hash.slice("#auth_error=".length));
          history.replaceState(null, "", window.location.pathname);
          if (active) setAuthMessage(msg);
          return;
        }
        if (hash.startsWith("#linked=")) {
          history.replaceState(null, "", window.location.pathname);
          if (active) setToast("Google account linked and verified.");
        }
        if (hash.startsWith("#verify=")) {
          const token = decodeURIComponent(hash.slice("#verify=".length));
          history.replaceState(null, "", window.location.pathname);
          const sessionData = await api("/api/auth/student/verify", {
            method: "POST",
            body: { token },
          });
          if (active) await applySession(sessionData);
          return;
        }
        if (hash.startsWith("#reset=")) {
          const token = decodeURIComponent(hash.slice("#reset=".length));
          history.replaceState(null, "", window.location.pathname);
          if (active) {
            setResetToken(token);
            setAuthPanel("reset");
          }
          return;
        }
        try {
          const sessionData = await api("/api/session");
          if (active) await applySession(sessionData);
        } catch {
          if (active) setUser(null);
        }
      } catch (err) {
        if (active) setAuthMessage(err.message);
      } finally {
        if (active) setLoading(false);
      }
    }
    init();
    return () => {
      active = false;
    };
  }, [applySession]);

  const restricted =
    user && (user.status !== "APPROVED" || user.mustChangePassword);
  const canWrite =
    !!user &&
    !restricted &&
    (user.role === "ADMIN" ||
      (user.role === "TEACHER" && user.departments.length > 0));

  const selected = notices.find((n) => n.id === selectedId) || null;

  const closeDetails = () => {
    setSelectedId(null);
    setDocumentOpen(false);
    setDeleteOpen(false);
  };

  const signOut = async () => {
    try {
      await api("/api/auth/logout", { method: "POST" });
    } catch {}
    setCsrfToken("");
    setUser(null);
    setNotices([]);
    setAudiences([]);
    setAdminDepartments([]);
    setAdminUsers([]);
    setAccountOpen(false);
    setManageOpen(false);
    setComposer(null);
    closeDetails();
    setView("home");
    setAuthPanel("student");
    setAuthMessage("");
  };

  const openNotice = async (id) => {
    setSelectedId(id);
    setView("board");
    const target = notices.find((n) => n.id === id);
    if (target && target.status === "PUBLISHED" && !target.isRead) {
      setNotices((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
      try {
        await api(`/api/notices/${encodeURIComponent(id)}/read`, {
          method: "POST",
          body: {},
        });
      } catch {}
    }
  };

  const createNotice = () => {
    if (!canWrite) return;
    if (!audiences.length) {
      setToast("No department is assigned to your account.");
      return;
    }
    setComposer({ notice: null });
  };

  const saveNotice = async (draft) => {
    const formData = new FormData();
    formData.set("title", draft.title);
    formData.set("content", draft.content || "");
    formData.set("category", draft.category);
    formData.set(
      "departmentId",
      draft.departmentId === "ALL" ? "" : draft.departmentId,
    );
    formData.set("status", draft.status);
    if (draft.removeAttachment) {
      formData.set("removeAttachment", "true");
    }
    if (draft.file) {
      formData.set("file", draft.file);
    }

    if (composer?.notice) {
      formData.set("version", String(composer.notice.version));
      const updated = await api(
        `/api/notices/${encodeURIComponent(composer.notice.id)}`,
        {
          method: "PUT",
          formData,
        },
      );
      setNotices((prev) =>
        prev.map((n) => (n.id === updated.id ? updated : n)),
      );
    } else {
      const created = await api("/api/notices", {
        method: "POST",
        formData,
      });
      setNotices((prev) => [created, ...prev]);
    }
    setComposer(null);
    setToast("Notice saved.");
  };

  const deleteNotice = async () => {
    if (!selected) return;
    await api(`/api/notices/${encodeURIComponent(selected.id)}`, {
      method: "DELETE",
      body: { version: selected.version },
    });
    setNotices((prev) => prev.filter((n) => n.id !== selected.id));
    closeDetails();
    setToast("Notice deleted.");
  };

  const openManage = async () => {
    await loadAdminData();
    setManageOpen(true);
  };

  if (loading) {
    return (
      <>
        <AppStyles />
        <main className="auth-page">
          <div className="auth-card">
            <p className="eyebrow">NOTICENEST</p>
            <h1>Loading workspace…</h1>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppStyles />
      <a className="skip-link" href="#main">
        Skip to notices
      </a>
      {!user ? (
        <Auth
          key={authPanel}
          departments={publicDepartments}
          googleOAuth={googleOAuth}
          message={authMessage}
          initialPanel={authPanel}
          resetToken={resetToken}
          onMessage={setAuthMessage}
          onStudentSignIn={async ({ identifier, name, departmentId }) => {
            const payload = { identifier };
            if (name) payload.name = name;
            if (departmentId) payload.departmentId = departmentId;
            const res = await api("/api/auth/student", {
              method: "POST",
              body: payload,
            });
            if (res.message && !res.user) {
              setAuthMessage(res.message);
              return;
            }
            await applySession(res);
          }}
          onStaffSignIn={async ({ email, password }) => {
            const res = await api("/api/auth/login", {
              method: "POST",
              body: { email, password },
            });
            await applySession(res);
          }}
          onTeacherRegister={async ({
            name,
            email,
            password,
            requestedDepartmentIds,
            institutionalInfo,
          }) => {
            const res = await api("/api/auth/register", {
              method: "POST",
              body: {
                name,
                email,
                password,
                requestedDepartmentIds,
                institutionalInfo,
              },
            });
            await applySession(res);
          }}
          onResetRequest={async (email) => {
            const res = await api("/api/auth/reset/request", {
              method: "POST",
              body: { email },
            });
            setAuthMessage(res.message);
          }}
          onResetComplete={async ({ token, password }) => {
            const res = await api("/api/auth/reset/complete", {
              method: "POST",
              body: { token, password },
            });
            setResetToken("");
            setAuthPanel("staff");
            setAuthMessage(res.message);
          }}
        />
      ) : restricted ? (
        <AccountState
          user={user}
          onAccount={() => setAccountOpen(true)}
          onSignOut={signOut}
          message={toast}
        />
      ) : (
        <Workspace
          user={user}
          notices={notices}
          view={view}
          onView={setView}
          onOpen={openNotice}
          onCreate={createNotice}
          onManage={openManage}
          onAccount={() => setAccountOpen(true)}
          onSignOut={signOut}
          canWrite={canWrite}
          theme={theme}
          onTheme={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
        />
      )}

      {user && accountOpen && (
        <Account
          user={user}
          googleOAuth={googleOAuth}
          onClose={() => setAccountOpen(false)}
          onSaveName={async (name) => {
            await api("/api/account/profile", {
              method: "PATCH",
              body: { name },
            });
            const sessionData = await api("/api/session");
            await applySession(sessionData);
            setAccountOpen(false);
            setToast("Profile updated.");
          }}
          onChangePassword={async ({ currentPassword, newPassword }) => {
            const res = await api("/api/account/password", {
              method: "POST",
              body: { currentPassword, newPassword },
            });
            setCsrfToken("");
            setUser(null);
            setAccountOpen(false);
            setAuthPanel("staff");
            setAuthMessage(res.message);
          }}
        />
      )}

      {user && !restricted && manageOpen && user.role === "ADMIN" && (
        <Administration
          departments={adminDepartments}
          users={adminUsers}
          onClose={() => setManageOpen(false)}
          onCreateDepartment={async ({ code, name }) => {
            await api("/api/admin/departments", {
              method: "POST",
              body: { code, name },
            });
            await loadAdminData();
            setPublicDepartments(await api("/api/departments/public"));
            setToast("Department created.");
          }}
          onUpdateDepartment={async (id, { name, active }) => {
            await api(`/api/admin/departments/${encodeURIComponent(id)}`, {
              method: "PATCH",
              body: { name, active },
            });
            await loadAdminData();
            setPublicDepartments(await api("/api/departments/public"));
            setToast("Changes saved.");
          }}
          onAssignHead={async (id, teacherUserId) => {
            await api(`/api/admin/departments/${encodeURIComponent(id)}/head`, {
              method: "PUT",
              body: { teacherUserId: teacherUserId || null },
            });
            await loadAdminData();
            setToast("Changes saved.");
          }}
          onUpdateUserStatus={async (id, { status, reason }) => {
            await api(`/api/admin/users/${encodeURIComponent(id)}/status`, {
              method: "PATCH",
              body: { status, reason },
            });
            await loadAdminData();
            setToast("Changes saved.");
          }}
          onUpdateTeacherDepartments={async (id, departmentIds) => {
            await api(
              `/api/admin/teachers/${encodeURIComponent(id)}/departments`,
              {
                method: "PUT",
                body: { departmentIds },
              },
            );
            await loadAdminData();
            setToast("Changes saved.");
          }}
        />
      )}

      {user && canWrite && composer && (
        <Composer
          key={composer.notice?.id || "new"}
          notice={composer.notice}
          audiences={audiences}
          onClose={() => setComposer(null)}
          onSave={saveNotice}
        />
      )}

      {user && !restricted && selected && (
        <NoticeDetails
          key={selected.id}
          notice={selected}
          user={user}
          onClose={closeDetails}
          onEdit={() => {
            setComposer({ notice: selected });
            closeDetails();
          }}
          onDelete={() => setDeleteOpen(true)}
          onDocument={() => setDocumentOpen(true)}
          onMessage={setToast}
        />
      )}

      {user && !restricted && selected && documentOpen && (
        <DocumentPreview
          notice={selected}
          onClose={() => setDocumentOpen(false)}
        />
      )}

      {user && !restricted && selected && deleteOpen && (
        <DeleteNotice
          onClose={() => setDeleteOpen(false)}
          onConfirm={deleteNotice}
        />
      )}

      <div id="toast" role="status" aria-live="polite" hidden={!toast}>
        {toast}
      </div>
    </>
  );
}
