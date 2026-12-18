import { useEffect, useLayoutEffect, useRef, useState } from "react";

// Shared notice category labels and date formatter
export const categories = {
  ALL: "All notices",
  ANNOUNCEMENT: "Announcements",
  EXAM: "Exam schedules",
  EVENT: "Events",
  URGENT: "Urgent notices",
};
export const dateLabel = (time) =>
  new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(time));

// Inline SVG brand logo for NoticeNest
export function BrandMark({ size = 40 }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="7" fill="#173b45" />
      <path d="M11 29V11h5l8 11V11h5v18h-5l-8-11v11z" fill="#fff" />
      <path d="M29 7h4v4h-4z" fill="#a8c9bf" />
    </svg>
  );
}

export function Icon({ name = "board" }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {name === "menu" ? (
        <path d="M4 6h16M4 12h16M4 18h16" />
      ) : name === "settings" ? (
        <>
          <path d="M4 7h16M4 17h16" />
          <circle cx="9" cy="7" r="3" />
          <circle cx="15" cy="17" r="3" />
        </>
      ) : name === "search" ? (
        <>
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </>
      ) : (
        <>
          <rect x="4" y="3" width="16" height="18" rx="2" />
          <path d="M8 8h8M8 12h8M8 16h5" />
        </>
      )}
    </svg>
  );
}

// Native <dialog> modal wrapper with Escape-to-close support
export function Modal({ id, titleId, children, onClose, className = "" }) {
  const ref = useRef(null);
  const close = useRef(onClose);
  close.current = onClose;
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, []);
  return (
    <dialog
      ref={ref}
      id={id}
      className={className}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        close.current();
      }}
    >
      {children}
    </dialog>
  );
}
export function CloseButton({ label, onClick }) {
  return (
    <button
      type="button"
      className="icon-button close-dialog"
      aria-label={label}
      onClick={onClick}
    >
      ×
    </button>
  );
}

// Password input with Show/Hide visibility toggle
export function PasswordField({
  id,
  label,
  autoComplete = "current-password",
  minLength,
  resetKey,
}) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    setVisible(false);
  }, [resetKey]);
  return (
    <div className="password-control">
      <label htmlFor={id}>{label}</label>
      <div className="password-field">
        <input
          id={id}
          name={id}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          minLength={minLength}
          maxLength={128}
          required
        />
        <button
          type="button"
          className="password-toggle"
          data-password-toggle={id}
          aria-controls={id}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          onClick={() => setVisible(!visible)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

// Reusable form wrapper with submission state and inline error display
export function Form({
  children,
  onSubmit,
  submitText,
  submitClass = "primary",
  errorId,
  resetOnSuccess = false,
  ...props
}) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const active = useRef(true);
  useEffect(
    () => () => {
      active.current = false;
    },
    [],
  );
  return (
    <form
      {...props}
      onSubmit={async (event) => {
        event.preventDefault();
        if (busy) return;
        const form = event.currentTarget;
        setError("");
        setBusy(true);
        try {
          await onSubmit(new FormData(form));
          if (resetOnSuccess) form.reset();
        } catch (e) {
          if (active.current) setError(e.message);
        } finally {
          if (active.current) setBusy(false);
        }
      }}
    >
      {children}
      <p id={errorId} role="alert" className="form-error">
        {error}
      </p>
      {submitText && (
        <button
          type="submit"
          className={`button ${submitClass}`}
          disabled={busy}
        >
          {busy ? "Please wait…" : submitText}
        </button>
      )}
    </form>
  );
}
