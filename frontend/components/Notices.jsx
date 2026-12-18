import { useEffect, useRef, useState } from "react";
import { Modal, CloseButton, categories, dateLabel } from "./ui.jsx";

// Create/Edit notice modal with category, department audience, attachment, and publication status
export function Composer({ notice, audiences, onClose, onSave }) {
  const [title, setTitle] = useState(notice?.title || ""),
    [content, setContent] = useState(notice?.content || ""),
    [category, setCategory] = useState(notice?.category || "ANNOUNCEMENT"),
    [department, setDepartment] = useState(
      notice?.department || audiences[0]?.id || "",
    ),
    [status, setStatus] = useState(notice?.status || "DRAFT"),
    [file, setFile] = useState(null),
    [remove, setRemove] = useState(false),
    [error, setError] = useState(""),
    [saving, setSaving] = useState(false);
  const titleInput = useRef(null);

  useEffect(() => {
    titleInput.current?.focus();
  }, []);

  // Suggest a notice title from the attached filename when the title field is empty
  function handleFileChange(event) {
    const chosen = event.target.files[0] || null;
    setFile(chosen);
    if (chosen && !title.trim()) {
      setTitle(chosen.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    setError("");
    const audience = audiences.find((a) => a.id === department);
    if (!audience) {
      setError("Choose an assigned department.");
      return;
    }
    if (!title.trim()) {
      setError("Enter a notice title.");
      return;
    }
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        content: content.trim(),
        category,
        departmentId: audience.departmentId,
        status,
        removeAttachment: remove,
        file,
      });
    } catch (err) {
      setError(err.message || "Unable to save notice.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal id="composerDialog" titleId="composerTitle" onClose={onClose}>
      <form id="composerForm" onSubmit={submit}>
        <div className="dialog-heading">
          <div>
            <p className="eyebrow">{notice ? "EDIT NOTICE" : "NEW NOTICE"}</p>
            <h2 id="composerTitle">{notice ? "Edit notice" : "New notice"}</h2>
          </div>
          <CloseButton label="Close composer" onClick={onClose} />
        </div>
        <p className="form-intro">
          Choose a department or, if available, a university-wide audience.
        </p>
        <div className="form-row">
          <label>
            Category
            <select
              id="noticeCategory"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {Object.entries(categories)
                .filter(([k]) => k !== "ALL")
                .map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
            </select>
          </label>
          <label>
            Department
            <select
              id="noticeDepartment"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={!!notice}
            >
              {audiences.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Title
          <input
            ref={titleInput}
            id="noticeTitle"
            required
            maxLength={120}
            placeholder="A short, descriptive title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label>
          Notice details <span className="optional">(optional)</span>
          <textarea
            id="noticeContent"
            maxLength={5000}
            rows={6}
            placeholder="Include any additional context or instructions (optional)."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </label>
        <label>
          Attachment <span className="optional">(optional)</span>
          <input
            id="noticeFile"
            type="file"
            accept=".pdf,.doc,.docx,.xls,.xlsx"
            onChange={handleFileChange}
          />
        </label>
        <p className="field-help">
          PDF, Word, or Excel document, up to 25 MB. The original file stays
          available to authorized readers.
        </p>
        <label>
          Publication status
          <select
            id="noticeStatus"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option
              value="DRAFT"
              disabled={!!notice && notice.status !== "DRAFT"}
            >
              Draft - only you and the admin
            </option>
            <option value="PUBLISHED">Published - available to readers</option>
            <option value="ARCHIVED">Archived - hidden from students</option>
          </select>
        </label>
        <label
          className="check-label"
          id="removeFileLabel"
          hidden={!notice?.file}
        >
          <input
            type="checkbox"
            id="removeFile"
            checked={remove}
            onChange={(e) => setRemove(e.target.checked)}
          />
          Remove existing attachment
        </label>
        <p className="form-error" id="composerError" role="alert">
          {error}
        </p>
        <div className="dialog-footer">
          <button
            type="button"
            className="button secondary close-dialog"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="button primary"
            id="saveNotice"
            disabled={saving}
          >
            {saving ? "Saving…" : "Save notice"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// Notice reader modal with text zoom controls, copy-to-clipboard, attachment download, and edit/delete actions
export function NoticeDetails({
  notice,
  user,
  onClose,
  onEdit,
  onDelete,
  onDocument,
  onMessage,
}) {
  const [zoom, setZoom] = useState(100);
  const hasContent =
    notice.content && notice.content.trim() !== notice.title.trim();
  return (
    <Modal id="detailsDialog" titleId="detailsTitle" onClose={onClose}>
      <div className="dialog-heading">
        <span
          id="detailsCategory"
          className={`category${notice.category === "URGENT" ? " urgent" : ""}`}
        >
          {categories[notice.category]}
        </span>
        <CloseButton label="Close notice" onClick={onClose} />
      </div>
      <h2 id="detailsTitle" style={{ fontSize: `${(zoom / 100) * 20}px` }}>
        {notice.title}
      </h2>
      <p id="detailsMeta" className="details-meta">
        {notice.author} ·{" "}
        {notice.department === "ALL"
          ? "Campus-wide"
          : user.departments.find((d) => d.id === notice.department)?.name ||
            "Department"}{" "}
        · {dateLabel(notice.created)}
      </p>
      {/* Text zoom controls (80% to 220%) for comfortable reading */}
      <div className="notice-zoom-bar" id="noticeZoomBar" hidden={!hasContent}>
        <span className="zoom-label">Text Zoom:</span>
        <button
          className="zoom-btn"
          id="noticeZoomOut"
          title="Zoom out"
          onClick={() => setZoom(Math.max(80, zoom - 15))}
        >
          A-
        </button>
        <span id="noticeZoomLevel" className="zoom-level">
          {zoom}%
        </span>
        <button
          className="zoom-btn"
          id="noticeZoomIn"
          title="Zoom in"
          onClick={() => setZoom(Math.min(220, zoom + 15))}
        >
          A+
        </button>
        <button
          className="zoom-btn reset"
          id="noticeZoomReset"
          title="Reset zoom"
          onClick={() => setZoom(100)}
        >
          Reset
        </button>
      </div>
      <div
        id="detailsContent"
        className="details-content"
        hidden={!hasContent}
        style={{ fontSize: `${(zoom / 100) * 15}px` }}
      >
        {notice.content}
      </div>
      {/* Attachment card with in-app preview and client-side download link */}
      <div id="attachmentArea">
        {notice.file && (
          <div className="attachment-card">
            <div className="attachment-meta">
              <span className="attachment-icon" aria-hidden="true">
                ▤
              </span>
              <div>
                <strong className="attachment-name">{notice.file.name}</strong>
                <div className="attachment-size">
                  {(notice.file.size / 1024).toFixed(0)} KB · Attached document
                </div>
              </div>
            </div>
            {notice.file.pages?.length > 0 && (
              <button className="button primary" onClick={onDocument}>
                View Document
              </button>
            )}
            <a
              className="button secondary"
              href={`/api/notices/${encodeURIComponent(notice.id)}/attachment`}
              download={notice.file.name}
            >
              Download original
            </a>
          </div>
        )}
      </div>
      <div className="dialog-footer">
        <button
          className="text-button danger"
          id="deleteNotice"
          hidden={!notice.canManage}
          onClick={onDelete}
        >
          Delete notice
        </button>
        <button
          className="button secondary"
          id="copyNotice"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(
                `${notice.title}\n\n${notice.content}\n\n${notice.author}`,
              );
              onMessage("Notice text copied.");
            } catch {
              onMessage(
                "Clipboard unavailable. Select the notice text to copy it.",
              );
            }
          }}
        >
          Copy text
        </button>
        <button
          className="button primary"
          id="editNotice"
          hidden={!notice.canManage}
          onClick={onEdit}
        >
          Edit notice
        </button>
      </div>
    </Modal>
  );
}

// Confirmation modal before removing a notice from the board
export function DeleteNotice({ onClose, onConfirm }) {
  return (
    <Modal id="deleteDialog" titleId="deleteTitle" onClose={onClose}>
      <h2 id="deleteTitle">Delete this notice?</h2>
      <p>This removes the notice from the board.</p>
      <div className="dialog-footer">
        <button className="button secondary close-dialog" onClick={onClose}>
          Keep notice
        </button>
        <button
          className="button destructive"
          id="confirmDelete"
          onClick={onConfirm}
        >
          Delete notice
        </button>
      </div>
    </Modal>
  );
}

// In-app document page viewer modal for notice attachments
export function DocumentPreview({ notice, onClose }) {
  const pages = notice.file?.pages || [];
  return (
    <Modal
      id="documentDialog"
      className="document-dialog"
      titleId="documentTitle"
      onClose={onClose}
    >
      <div className="dialog-heading">
        <h2 id="documentTitle">{notice.file.name}</h2>
        <CloseButton label="Close document" onClick={onClose} />
      </div>
      <p id="documentStatus" role="status">
        {pages.length} page{pages.length === 1 ? "" : "s"} rendered
      </p>
      <div id="documentPages" className="document-pages">
        {pages.map((src, i) => (
          <img
            key={i}
            alt={`Document page ${i + 1}`}
            loading="lazy"
            src={src}
          />
        ))}
      </div>
    </Modal>
  );
}
