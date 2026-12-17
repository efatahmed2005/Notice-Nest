import { useState } from "react";
import { Modal, CloseButton, Form } from "./ui.jsx";

// Admin management modal: create/edit departments, assign department heads, and approve/manage teachers
export default function Administration({
  departments,
  users,
  onClose,
  onCreateDepartment,
  onUpdateDepartment,
  onAssignHead,
  onUpdateUserStatus,
  onUpdateTeacherDepartments,
}) {
  const [tab, setTab] = useState("teachers"),
    [filter, setFilter] = useState("");

  const options = departments
    .filter((d) => d.active)
    .map((d) => (
      <option key={d.id} value={d.id}>
        {d.name} ({d.code})
      </option>
    ));

  // Sort teachers so PENDING registrations appear first, then APPROVED, then others
  const teachers = users
    .filter((u) => u.role === "TEACHER")
    .sort((a, b) => {
      const rank = (s) => (s === "PENDING" ? 0 : s === "APPROVED" ? 1 : 2);
      return rank(a.status) - rank(b.status) || a.name.localeCompare(b.name);
    });

  return (
    <Modal
      id="manageDialog"
      titleId="manageTitle"
      className="management-dialog"
      onClose={onClose}
    >
      <div className="dialog-heading">
        <h2 id="manageTitle">University administration</h2>
        <CloseButton label="Close administration" onClick={onClose} />
      </div>
      <nav className="auth-tabs" aria-label="Administration sections">
        {["departments", "teachers"].map((t) => (
          <button
            key={t}
            data-manage-tab={t}
            className={t === tab ? "active" : ""}
            aria-pressed={t === tab}
            onClick={() => setTab(t)}
          >
            {t === "departments" ? "Departments" : "Teachers"}
          </button>
        ))}
      </nav>
      <div id="manageContent">
        {tab === "departments" ? (
          <>
            <Form
              data-action="create-department"
              className="management-card"
              submitText="Create department"
              resetOnSuccess
              onSubmit={(data) =>
                onCreateDepartment({
                  code: data.get("code"),
                  name: data.get("name"),
                })
              }
            >
              <h3>Create department</h3>
              <div className="form-row">
                <label>
                  Code
                  <input
                    name="code"
                    required
                    maxLength={12}
                    pattern="[A-Za-z][A-Za-z0-9_-]+"
                    placeholder="e.g. CSE"
                  />
                </label>
                <label>
                  Department name
                  <input
                    name="name"
                    required
                    maxLength={120}
                    placeholder="e.g. Computer Science & Engineering"
                  />
                </label>
              </div>
            </Form>
            <h3>Departments &amp; Assigned Heads</h3>
            {departments.length ? (
              departments.map((d) => (
                <article className="management-card" key={d.id}>
                  <h3>
                    {d.name} <small>{d.code}</small>
                  </h3>
                  <p>
                    <strong>Current head:</strong>{" "}
                    {d.headName || "Not assigned"}
                  </p>
                  <Form
                    key={`${d.id}-${d.name}-${d.active}`}
                    data-action="edit-department"
                    data-id={d.id}
                    submitText="Update department"
                    submitClass="secondary"
                    onSubmit={(data) =>
                      onUpdateDepartment(d.id, {
                        name: data.get("name"),
                        active: data.get("active") === "true",
                      })
                    }
                  >
                    <label>
                      Department name
                      <input
                        name="name"
                        defaultValue={d.name}
                        required
                        maxLength={120}
                      />
                    </label>
                    <label>
                      Availability
                      <select name="active" defaultValue={String(!!d.active)}>
                        <option value="true">Active</option>
                        <option value="false">Inactive</option>
                      </select>
                    </label>
                  </Form>
                  {!!d.active && (
                    <Form
                      key={`${d.id}-${d.headUserId || ""}`}
                      data-action="assign-head"
                      data-id={d.id}
                      className="assignment-form"
                      submitText="Save head assignment"
                      onSubmit={(data) =>
                        onAssignHead(d.id, data.get("teacherUserId") || null)
                      }
                    >
                      <label>
                        Department head
                        <select
                          name="teacherUserId"
                          defaultValue={d.headUserId || ""}
                        >
                          <option value="">No head assigned</option>
                          {users
                            .filter(
                              (u) =>
                                u.role === "TEACHER" &&
                                u.status === "APPROVED" &&
                                u.departments.some((x) => x.id === d.id),
                            )
                            .map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name} ({u.email})
                              </option>
                            ))}
                        </select>
                      </label>
                    </Form>
                  )}
                </article>
              ))
            ) : (
              <p>No departments have been created.</p>
            )}
          </>
        ) : (
          <>
            <div className="management-section-heading">
              <h3>Teacher Registrations &amp; Approvals</h3>
              <label className="management-filter">
                Filter department:
                <select
                  id="manageDepartmentFilter"
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="">All departments</option>
                  {options}
                </select>
              </label>
            </div>
            {teachers.length ? (
              teachers.map((u) => {
                const departmentIds = [
                  ...u.departments.map((d) => d.id),
                  ...(u.requestedDepartmentIds || []),
                ];
                return (
                  <article
                    className="management-card user-record"
                    key={u.id}
                    data-departments={departmentIds.join(" ")}
                    hidden={!!filter && !departmentIds.includes(filter)}
                  >
                    <div className="management-record-heading">
                      <div>
                        <h3>{u.name}</h3>
                        <p>
                          {u.email} · <code>{u.teacherId}</code>
                        </p>
                      </div>
                      <span className={`status-pill ${u.status.toLowerCase()}`}>
                        {u.status}
                      </span>
                    </div>
                    <div className="management-summary">
                      <div>
                        <strong>Requested department:</strong>{" "}
                        {(u.requestedDepartmentIds || [])
                          .map(
                            (id) =>
                              departments.find((d) => d.id === id)?.name || id,
                          )
                          .join(", ") || "None"}
                      </div>
                      {u.departments.length > 0 && (
                        <div>
                          <strong>Assigned department(s):</strong>{" "}
                          {u.departments.map((d) => d.name).join(", ")}
                        </div>
                      )}
                      {departments.some((d) => d.headUserId === u.id) && (
                        <div>
                          <strong>Head of:</strong>{" "}
                          {departments
                            .filter((d) => d.headUserId === u.id)
                            .map((d) => d.name)
                            .join(", ")}
                        </div>
                      )}
                      <div>
                        <strong>Institutional details:</strong>{" "}
                        {u.institutionalInfo || "None provided"}
                      </div>
                    </div>
                    {u.status === "PENDING" ? (
                      <div className="management-actions">
                        <Form
                          data-action="quick-approve"
                          data-id={u.id}
                          submitText="Approve Registration"
                          onSubmit={() =>
                            onUpdateUserStatus(u.id, {
                              status: "APPROVED",
                              reason: "",
                            })
                          }
                        />
                        <Form
                          data-action="quick-reject"
                          data-id={u.id}
                          submitText="Reject"
                          submitClass="destructive"
                          onSubmit={(data) =>
                            onUpdateUserStatus(u.id, {
                              status: "REJECTED",
                              reason: data.get("reason"),
                            })
                          }
                        >
                          <input
                            name="reason"
                            aria-label="Rejection reason"
                            placeholder="Rejection reason"
                            required
                          />
                        </Form>
                      </div>
                    ) : u.status === "APPROVED" ? (
                      <div className="assignment-form">
                        <Form
                          key={`${u.id}-${u.departments.map((d) => d.id).join(",")}`}
                          data-action="assign-departments"
                          data-id={u.id}
                          submitText="Save Department Assignments"
                          onSubmit={(data) =>
                            onUpdateTeacherDepartments(
                              u.id,
                              data.getAll("departmentIds"),
                            )
                          }
                        >
                          <label>
                            Department assignments:
                            <select
                              name="departmentIds"
                              multiple
                              size={3}
                              defaultValue={u.departments.map((d) => d.id)}
                            >
                              {options}
                            </select>
                          </label>
                          <p className="field-help">
                            Hold Ctrl or Cmd to select multiple departments.
                          </p>
                        </Form>
                        <button
                          className="button secondary danger"
                          data-suspend-id={u.id}
                          onClick={() => {
                            if (
                              !window.confirm("Suspend this teacher account?")
                            )
                              return;
                            onUpdateUserStatus(u.id, {
                              status: "SUSPENDED",
                              reason: "Administrative suspension",
                            });
                          }}
                        >
                          Suspend
                        </button>
                      </div>
                    ) : (
                      <Form
                        data-action="quick-approve"
                        data-id={u.id}
                        submitText="Re-activate / Approve"
                        onSubmit={() =>
                          onUpdateUserStatus(u.id, {
                            status: "APPROVED",
                            reason: "",
                          })
                        }
                      />
                    )}
                  </article>
                );
              })
            ) : (
              <p>No teacher registrations yet.</p>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
