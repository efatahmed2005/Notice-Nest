import { Form, Modal, CloseButton, PasswordField } from "./ui.jsx";

export default function Account({
  user,
  onClose,
  onSaveName,
  onChangePassword,
}) {
  return (
    <Modal id="workspaceDialog" titleId="workspaceTitle" onClose={onClose}>
      <div className="dialog-heading">
        <h2 id="workspaceTitle">My account</h2>
        <CloseButton label="Close account" onClick={onClose} />
      </div>
      <p id="accountDetails" className="account-details">
        {`${user.email}\n${user.teacherId || user.studentId || "Administrator"}\nStatus: ${user.status}\nDepartments: ${user.departments.map((d) => d.name).join(", ") || "None assigned"}\nDepartment head: ${
          user.departments
            .filter((d) => user.headDepartmentIds.includes(d.id))
            .map((d) => d.name)
            .join(", ") || "None"
        }`}
      </p>
      <Form
        id="profileForm"
        submitText="Update name"
        submitClass="secondary"
        onSubmit={(data) => onSaveName(data.get("profileName"))}
      >
        <label>
          Full name
          <input
            id="profileName"
            name="profileName"
            defaultValue={user.name}
            maxLength={100}
            minLength={2}
            autoComplete="name"
            required
          />
        </label>
      </Form>
      <Form
        id="passwordForm"
        hidden={user.role === "STUDENT"}
        submitText="Change password"
        onSubmit={() => onChangePassword()}
      >
        <h3>Change password</h3>
        <PasswordField id="currentPassword" label="Current password" />
        <PasswordField
          id="newPassword"
          label="New password"
          autoComplete="new-password"
          minLength={15}
        />
        <p className="field-help">
          Use 15 to 128 characters. Changing your password signs out all
          sessions.
        </p>
      </Form>
    </Modal>
  );
}
