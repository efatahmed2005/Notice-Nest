import { useState } from "react";
import { BrandMark, Form, PasswordField } from "./ui.jsx";

// Authentication screen: Student sign-in, Teacher/Admin sign-in, Teacher registration, and quick role preview
export default function Auth({
  departments,
  googleOAuth = false,
  message,
  initialPanel = "student",
  resetToken = "",
  onStudentSignIn,
  onStaffSignIn,
  onTeacherRegister,
  onResetRequest,
  onResetComplete,
  onMessage,
}) {
  const [panel, setPanel] = useState(initialPanel);
  const changePanel = (value) => {
    setPanel(value);
    onMessage("");
  };
  const options = (
    <>
      <option value="">Choose your department</option>
      {departments.map((d) => (
        <option key={d.id} value={d.id}>
          {d.name}
        </option>
      ))}
    </>
  );
  return (
    <section id="authScreen" className="auth-page" aria-labelledby="authTitle">
      <div className="auth-intro">
        <BrandMark size={44} />
        <h1 id="authTitle">NoticeNest</h1>
        <p>University notices, in one place.</p>
      </div>
      <div className="auth-card">
        <nav className="auth-tabs" aria-label="Sign-in options">
          {[
            ["student", "Student sign in"],
            ["staff", "Teacher / Admin sign in"],
            ["register", "Teacher registration"],
          ].map(([key, label]) => (
            <button
              key={key}
              type="button"
              data-auth-tab={key}
              className={panel === key ? "active" : ""}
              aria-pressed={panel === key}
              onClick={() => changePanel(key)}
            >
              {label}
            </button>
          ))}
        </nav>
        <p id="authMessage" role="status" className="form-intro">
          {message}
        </p>
        <Form
          id="studentLoginForm"
          data-auth-panel="student"
          hidden={panel !== "student"}
          submitText="Continue"
          onSubmit={(data) =>
            onStudentSignIn({
              identifier: data.get("studentIdentifier").trim(),
              name: data.get("studentName").trim(),
              departmentId: data.get("studentDepartment"),
            })
          }
        >
          <h2>Student sign in</h2>
          <p id="studentLoginHelp" className="form-intro">
            Enter your 11-digit student ID to sign in and view your
            departmental notices.
          </p>
          <label>
            Student ID
            <input
              id="studentIdentifier"
              name="studentIdentifier"
              inputMode="numeric"
              autoComplete="username"
              pattern="\d{11}"
              maxLength={11}
              required
              placeholder="20242024010"
            />
          </label>
          <details id="studentRegistration">
            <summary>First time here? Register with ID, name &amp; department</summary>
            <p>
              Enter your name and department once. For later sign-ins, use only
              your 11-digit student ID.
            </p>
            <label>
              Full name
              <input
                id="studentName"
                name="studentName"
                autoComplete="name"
                maxLength={100}
              />
            </label>
            <label>
              Department
              <select id="studentDepartment" name="studentDepartment">
                {options}
              </select>
            </label>
          </details>
        </Form>
        <Form
          id="staffLoginForm"
          data-auth-panel="staff"
          hidden={panel !== "staff"}
          submitText="Sign in"
          onSubmit={(data) =>
            onStaffSignIn({
              email: data.get("staffEmail"),
              password: data.get("staffPassword"),
            })
          }
        >
          <h2>Teacher / Admin sign in</h2>
          <p className="form-intro">
            For registered teachers and the university administrator.
          </p>
          <label>
            University or Google email
            <input
              id="staffEmail"
              name="staffEmail"
              type="email"
              autoComplete="username"
              placeholder="name@nwu.ac.bd or name@gmail.com"
              required
            />
          </label>
          <PasswordField id="staffPassword" label="Password" resetKey={panel} />
          <button
            type="button"
            className="text-button"
            data-auth-tab="recover"
            onClick={() => changePanel("recover")}
          >
            Forgot password?
          </button>
          <div style={{ marginTop: "12px" }}>
            <a
              href="/api/auth/google/start?mode=login"
              className="button secondary"
              id="googleSignInButton"
              style={{ width: "100%", textAlign: "center", display: "block" }}
              onClick={(e) => {
                if (!googleOAuth) {
                  e.preventDefault();
                  onMessage(
                    "Google Sign-In requires GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env. You can sign in manually with your email and password above.",
                  );
                }
              }}
            >
              Continue with Google (Teacher / Admin)
            </a>
          </div>
        </Form>
        <Form
          id="teacherRegisterForm"
          data-auth-panel="register"
          hidden={panel !== "register"}
          submitText="Submit registration"
          onSubmit={(data) =>
            onTeacherRegister({
              name: data.get("registerName"),
              email: data.get("registerEmail"),
              password: data.get("registerPassword"),
              requestedDepartmentIds: data.get("requestedDepartments")
                ? [data.get("requestedDepartments")]
                : [],
              institutionalInfo: data.get("institutionalInfo"),
            })
          }
        >
          <h2>Teacher registration</h2>
          <p className="form-intro">
            Your university administrator will review your registration and
            department requests.
          </p>
          <label>
            Full name
            <input
              id="registerName"
              name="registerName"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              required
            />
          </label>
          <label>
            University or Google email
            <input
              id="registerEmail"
              name="registerEmail"
              type="email"
              autoComplete="username"
              placeholder="name@nwu.ac.bd or name@gmail.com"
              required
            />
          </label>
          <label>
            Department
            <select
              id="requestedDepartments"
              name="requestedDepartments"
              required
              aria-describedby="departmentHelp"
            >
              {options}
            </select>
          </label>
          <p id="departmentHelp" className="field-help">
            Select your initial department. The administrator can assign
            additional departments upon approval.
          </p>
          <label>
            Institutional information
            <textarea
              id="institutionalInfo"
              name="institutionalInfo"
              rows={3}
              minLength={5}
              maxLength={1000}
              required
              placeholder="Your designation and staff appointment reference"
            />
          </label>
          <PasswordField
            id="registerPassword"
            label="Password"
            minLength={15}
            autoComplete="new-password"
            resetKey={panel}
          />
          <p className="field-help">
            Use an individual password or passphrase of 15 to 128 characters.
          </p>
        </Form>
        <Form
          id="recoveryForm"
          data-auth-panel="recover"
          hidden={panel !== "recover"}
          submitText="Request reset link"
          onSubmit={(data) => onResetRequest(data.get("recoveryEmail"))}
        >
          <h2>Recover your account</h2>
          <label>
            University or Google email
            <input
              id="recoveryEmail"
              name="recoveryEmail"
              type="email"
              autoComplete="email"
              placeholder="name@nwu.ac.bd or name@gmail.com"
              required
            />
          </label>
          <button
            type="button"
            className="text-button"
            data-auth-tab="staff"
            onClick={() => changePanel("staff")}
          >
            Back to sign in
          </button>
        </Form>
        <Form
          id="resetForm"
          data-auth-panel="reset"
          hidden={panel !== "reset"}
          submitText="Update password"
          onSubmit={(data) =>
            onResetComplete({
              token: resetToken,
              password: data.get("resetPassword"),
            })
          }
        >
          <h2>Reset your password</h2>
          <PasswordField
            id="resetPassword"
            label="New password"
            minLength={15}
            autoComplete="new-password"
            resetKey={panel}
          />
          <p className="field-help">
            Use an individual password or passphrase of 15 to 128 characters.
          </p>
          <button
            type="button"
            className="text-button"
            data-auth-tab="staff"
            onClick={() => changePanel("staff")}
          >
            Back to sign in
          </button>
        </Form>
      </div>
    </section>
  );
}

// Shown when a teacher registration is pending approval or suspended
export function AccountState({ user, onAccount, onSignOut, message }) {
  return (
    <section id="accountState" className="auth-page">
      <div className="auth-card">
        <p className="eyebrow">NOTICENEST ACCOUNT</p>
        <h1 id="stateTitle">
          {user.status === "PENDING"
            ? "Registration pending approval"
            : `Account ${user.status.toLowerCase()}`}
        </h1>
        <p id="stateDescription">
          {user.status === "PENDING"
            ? "Your registration has been received. An administrator must verify your appointment and assign your departments before you can publish notices."
            : user.decisionReason ||
              "Contact the university administrator for help with your account."}
        </p>
        <p id="stateTeacherId" className="field-help">
          {user.teacherId && `Teacher ID: ${user.teacherId}`}
        </p>
        <p id="accountMessage" role="status">
          {message}
        </p>
        <div className="action-row">
          <button
            id="stateAccountButton"
            className="button primary"
            onClick={onAccount}
          >
            Account details
          </button>
          <button data-sign-out className="text-button" onClick={onSignOut}>
            Sign out
          </button>
        </div>
      </div>
    </section>
  );
}
