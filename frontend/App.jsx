import { useEffect, useState } from "react";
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

const INITIAL_DEPARTMENTS = [
  {
    id: "dept-cse",
    code: "CSE",
    name: "Computer Science & Engineering",
    active: true,
    headUserId: null,
  },
  {
    id: "dept-eee",
    code: "EEE",
    name: "Electrical & Electronic Engineering",
    active: true,
    headUserId: null,
  },
  {
    id: "dept-bba",
    code: "BBA",
    name: "Business Administration",
    active: true,
    headUserId: null,
  },
];

const INITIAL_USERS = [
  {
    id: "user-admin-1",
    name: "University Administrator",
    email: "admin@nwu.ac.bd",
    role: "ADMIN",
    status: "APPROVED",
    departmentIds: ["dept-cse", "dept-eee", "dept-bba"],
    requestedDepartmentIds: [],
    institutionalInfo: "Office of the Registrar",
  },
  {
    id: "user-teacher-1",
    name: "Dr. Farhana Rahman",
    email: "farhana.rahman@nwu.ac.bd",
    teacherId: "TCH-2021-014",
    role: "TEACHER",
    status: "APPROVED",
    departmentIds: ["dept-cse"],
    requestedDepartmentIds: ["dept-cse"],
    institutionalInfo: "Associate Professor, Dept. of CSE",
  },
  {
    id: "user-student-1",
    name: "Nadia Islam",
    email: "20242024010@nwu.ac.bd",
    studentId: "20242024010",
    role: "STUDENT",
    status: "APPROVED",
    departmentIds: ["dept-cse"],
    requestedDepartmentIds: [],
  },
];

export default function App() {
  const [departments, setDepartments] = useState(INITIAL_DEPARTMENTS);
  const [users, setUsers] = useState(INITIAL_USERS);
  const [notices, setNotices] = useState([]);
  const [currentUserId, setCurrentUserId] = useState("user-admin-1");
  const [view, setView] = useState("home");
  const [authMessage, setAuthMessage] = useState("");
  const [authPanel, setAuthPanel] = useState("student");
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

  const hydrateUser = (raw) => {
    if (!raw) return null;
    const userDepartments =
      raw.role === "ADMIN"
        ? departments
        : departments.filter((d) => raw.departmentIds.includes(d.id));
    const headDepartmentIds = departments
      .filter((d) => d.headUserId === raw.id)
      .map((d) => d.id);
    return {
      ...raw,
      departments: userDepartments,
      headDepartmentIds,
    };
  };

  const hydratedUsers = users.map(hydrateUser);
  const hydratedDepartments = departments.map((d) => ({
    ...d,
    headName: users.find((u) => u.id === d.headUserId)?.name || null,
  }));
  const user = hydrateUser(users.find((u) => u.id === currentUserId));

  const restricted = user && user.status !== "APPROVED";
  const canWrite =
    !!user &&
    !restricted &&
    (user.role === "ADMIN" ||
      (user.role === "TEACHER" && user.departments.length > 0));

  const canManageNotice = (notice) => {
    if (!user) return false;
    if (user.role === "ADMIN") return true;
    if (user.role === "TEACHER") {
      return (
        notice.authorId === user.id ||
        user.headDepartmentIds.includes(notice.department)
      );
    }
    return false;
  };

  const visibleNotices = !user
    ? []
    : notices
        .filter((n) => {
          if (user.role === "ADMIN") return true;
          if (n.status !== "PUBLISHED" && n.authorId !== user.id) return false;
          return (
            n.department === "ALL" ||
            user.departmentIds.includes(n.department)
          );
        })
        .map((n) => ({ ...n, canManage: canManageNotice(n) }));

  const selected = visibleNotices.find((n) => n.id === selectedId) || null;

  const audiences = !user
    ? []
    : user.role === "ADMIN"
      ? [
          {
            id: "ALL",
            departmentId: "ALL",
            label: "Campus-wide (All departments)",
          },
          ...departments
            .filter((d) => d.active)
            .map((d) => ({
              id: d.id,
              departmentId: d.id,
              label: `${d.name} (${d.code})`,
            })),
        ]
      : user.departments
          .filter((d) => d.active)
          .map((d) => ({
            id: d.id,
            departmentId: d.id,
            label: `${d.name} (${d.code})`,
          }));

  const closeDetails = () => {
    setSelectedId(null);
    setDocumentOpen(false);
    setDeleteOpen(false);
  };

  const signOut = () => {
    setCurrentUserId(null);
    setAccountOpen(false);
    setManageOpen(false);
    setComposer(null);
    closeDetails();
    setView("home");
    setAuthPanel("student");
    setAuthMessage("");
  };

  const openNotice = (id) => {
    setSelectedId(id);
    setView("board");
    setNotices((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    );
  };

  const createNotice = () => {
    if (!canWrite) return;
    if (!audiences.length) {
      setToast("No department is assigned to your account.");
      return;
    }
    setComposer({ notice: null });
  };

  const saveNotice = (draft) => {
    if (composer?.notice) {
      const targetId = composer.notice.id;
      setNotices((prev) =>
        prev.map((n) => {
          if (n.id !== targetId) return n;
          const nextFile = draft.removeAttachment
            ? null
            : draft.file
              ? {
                  name: draft.file.name,
                  size: draft.file.size || 102400,
                  pages: [],
                }
              : n.file;
          return {
            ...n,
            title: draft.title,
            content: draft.content,
            category: draft.category,
            status: draft.status,
            publishedAt:
              draft.status === "PUBLISHED"
                ? n.publishedAt || Date.now()
                : n.publishedAt,
            file: nextFile,
          };
        }),
      );
    } else {
      const newNotice = {
        id: `notice-${Date.now()}`,
        title: draft.title,
        content: draft.content,
        category: draft.category,
        department: draft.departmentId,
        audience: draft.departmentId === "ALL" ? "Campus-wide" : "Department",
        author: user.name,
        authorId: user.id,
        status: draft.status,
        created: Date.now(),
        publishedAt: draft.status === "PUBLISHED" ? Date.now() : null,
        isRead: true,
        keywords: [],
        file: draft.file
          ? {
              name: draft.file.name,
              size: draft.file.size || 102400,
              pages: [],
            }
          : null,
      };
      setNotices((prev) => [newNotice, ...prev]);
    }
    setComposer(null);
    setToast("Notice saved.");
  };

  const deleteNotice = () => {
    if (!selected) return;
    setNotices((prev) => prev.filter((n) => n.id !== selected.id));
    closeDetails();
    setToast("Notice deleted.");
  };

  return (
    <>
      <AppStyles />
      <a className="skip-link" href="#main">
        Skip to notices
      </a>
      {!user ? (
        <Auth
          departments={departments.filter((d) => d.active)}
          message={authMessage}
          initialPanel={authPanel}
          onMessage={setAuthMessage}
          onQuickPreview={(role) => {
            const target = users.find((u) => u.role === role);
            if (target) setCurrentUserId(target.id);
          }}
          onStudentSignIn={({ identifier, name, departmentId }) => {
            const existing = users.find(
              (u) =>
                u.role === "STUDENT" &&
                (u.studentId === identifier ||
                  u.email.toLowerCase() === identifier.toLowerCase()),
            );
            if (existing) {
              setCurrentUserId(existing.id);
              return;
            }
            const id = `user-student-${Date.now()}`;
            setUsers((prev) => [
              ...prev,
              {
                id,
                name: name || `Student (${identifier})`,
                email: identifier.includes("@")
                  ? identifier
                  : `${identifier}@nwu.ac.bd`,
                studentId: identifier.includes("@")
                  ? identifier.split("@")[0]
                  : identifier,
                role: "STUDENT",
                status: "APPROVED",
                departmentIds: [departmentId || departments[0]?.id].filter(
                  Boolean,
                ),
                requestedDepartmentIds: [],
              },
            ]);
            setCurrentUserId(id);
          }}
          onStaffSignIn={({ email }) => {
            const lower = email.trim().toLowerCase();
            const match =
              users.find(
                (u) => u.role !== "STUDENT" && u.email.toLowerCase() === lower,
              ) ||
              (lower.includes("admin")
                ? users.find((u) => u.role === "ADMIN")
                : users.find(
                    (u) => u.role === "TEACHER" && u.status === "APPROVED",
                  ));
            setCurrentUserId(match.id);
          }}
          onTeacherRegister={({
            name,
            email,
            departmentId,
            institutionalInfo,
          }) => {
            const id = `user-teacher-${Date.now()}`;
            setUsers((prev) => [
              ...prev,
              {
                id,
                name,
                email,
                teacherId: `TCH-2026-${String(prev.length + 1).padStart(3, "0")}`,
                role: "TEACHER",
                status: "PENDING",
                departmentIds: [],
                requestedDepartmentIds: departmentId ? [departmentId] : [],
                institutionalInfo,
              },
            ]);
            setCurrentUserId(id);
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
          notices={visibleNotices}
          view={view}
          onView={setView}
          onOpen={openNotice}
          onCreate={createNotice}
          onManage={() => setManageOpen(true)}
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
          onClose={() => setAccountOpen(false)}
          onSaveName={(name) => {
            setUsers((prev) =>
              prev.map((u) =>
                u.id === user.id ? { ...u, name: name.trim() } : u,
              ),
            );
            setAccountOpen(false);
            setToast("Profile updated.");
          }}
          onChangePassword={() => {
            signOut();
            setAuthPanel("staff");
            setAuthMessage("Password changed. Sign in with your new password.");
          }}
        />
      )}
      {user && !restricted && manageOpen && user.role === "ADMIN" && (
        <Administration
          departments={hydratedDepartments}
          users={hydratedUsers}
          onClose={() => setManageOpen(false)}
          onCreateDepartment={({ code, name }) => {
            const cleanCode = code.trim().toUpperCase();
            if (
              departments.some((d) => d.code.toUpperCase() === cleanCode)
            ) {
              throw new Error("A department with that code already exists.");
            }
            setDepartments((prev) => [
              ...prev,
              {
                id: `dept-${cleanCode.toLowerCase()}-${Date.now()}`,
                code: cleanCode,
                name: name.trim(),
                active: true,
                headUserId: null,
              },
            ]);
            setToast("Department created.");
          }}
          onUpdateDepartment={(id, { name, active }) => {
            setDepartments((prev) =>
              prev.map((d) =>
                d.id === id ? { ...d, name: name.trim(), active } : d,
              ),
            );
            setToast("Changes saved.");
          }}
          onAssignHead={(id, teacherUserId) => {
            setDepartments((prev) =>
              prev.map((d) =>
                d.id === id ? { ...d, headUserId: teacherUserId || null } : d,
              ),
            );
            setToast("Changes saved.");
          }}
          onUpdateUserStatus={(id, { status, reason }) => {
            setUsers((prev) =>
              prev.map((u) => {
                if (u.id !== id) return u;
                const nextDepts =
                  status === "APPROVED" && u.departmentIds.length === 0
                    ? u.requestedDepartmentIds || []
                    : u.departmentIds;
                return {
                  ...u,
                  status,
                  decisionReason: reason || "",
                  departmentIds: nextDepts,
                };
              }),
            );
            setToast("Changes saved.");
          }}
          onUpdateTeacherDepartments={(id, departmentIds) => {
            setUsers((prev) =>
              prev.map((u) => (u.id === id ? { ...u, departmentIds } : u)),
            );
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
