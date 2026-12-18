// Injects all NoticeNest light/dark theme variables, layout, and modal styles inside React
export function AppStyles() {
  return <style>{APP_CSS}</style>;
}

const APP_CSS = `
* {
  box-sizing: border-box;
}
:root {
  color-scheme: light;
  --bg: #f5f6f4;
  --surface: #fff;
  --soft: #f1f4f2;
  --ink: #202e33;
  --muted: #617074;
  --line: #dce2de;
  --brand: #245b52;
  --brand-hover: #19473f;
  --accent: #eaf1ee;
  --danger: #a33030;
  --sidebar: #152f38;
  --radius: 6px;
}
[data-theme="dark"] {
  color-scheme: dark;
  --bg: #142025;
  --surface: #1c2b30;
  --soft: #23353b;
  --ink: #edf1ee;
  --muted: #b1c0c2;
  --line: #3a4c50;
  --brand: #a6d1c2;
  --brand-hover: #c2e0d6;
  --accent: #29433d;
  --danger: #f4a4a4;
  --sidebar: #10252c;
}
body {
  margin: 0;
  background: var(--bg);
  color: var(--ink);
  font:
    14px/1.55 -apple-system,
    BlinkMacSystemFont,
    "Segoe UI",
    sans-serif;
}
button,
input,
select,
textarea {
  font: inherit;
}
button,
a,
input,
select,
textarea {
  -webkit-tap-highlight-color: transparent;
}
button {
  cursor: pointer;
}
button:disabled {
  opacity: 0.55;
  cursor: wait;
}
button {
  transition:
    background 0.15s,
    color 0.15s;
}
button:focus-visible,
a:focus-visible,
input:focus-visible,
select:focus-visible,
textarea:focus-visible {
  outline: 3px solid #41958a;
  outline-offset: 3px;
}
button {
  color: inherit;
}
a {
  color: inherit;
}
h1,
h2,
h3,
p {
  margin-top: 0;
}
h1 {
  font-size: 36px;
  line-height: 1.2;
  font-weight: 650;
  letter-spacing: -1.2px;
  margin-bottom: 12px;
}
h2 {
  font-size: 19px;
  letter-spacing: -0.3px;
  margin-bottom: 0;
}
h3 {
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.3px;
}
.app-layout {
  display: flex;
  min-height: 100vh;
}
.sidebar {
  position: fixed;
  inset: 0 auto 0 0;
  width: 254px;
  background: var(--sidebar);
  color: #f2f5f3;
  padding: 34px 18px 0;
  display: flex;
  flex-direction: column;
  z-index: 20;
}
.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  padding: 0 12px 43px;
  font-size: 25px;
  font-weight: 650;
  letter-spacing: -0.7px;
}
.brand img,
.brand svg {
  outline: 1px solid #49616a;
  border-radius: 7px;
  flex-shrink: 0;
}
.brand small {
  display: block;
  color: #b0c2c6;
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.1px;
  margin-top: 1px;
}
.nav-heading,
.small-label {
  font-size: 10px;
  letter-spacing: 1.6px;
  font-weight: 650;
  color: #9eb4bb;
}
.nav-heading {
  padding: 0 16px 13px;
}
.nav-item {
  background: none;
  border: 0;
  border-radius: 4px;
  width: 100%;
  min-height: 47px;
  display: flex;
  align-items: center;
  gap: 13px;
  text-align: left;
  padding: 11px 14px;
  margin: 3px 0;
  color: #c7d5d8;
  font-weight: 500;
}
.nav-item:hover {
  background: #213f48;
}
.nav-item.active {
  background: #2c4a52;
  color: white;
  box-shadow: inset 3px 0 #a7cec0;
}
.nav-symbol {
  width: 19px;
  font-size: 21px;
  text-align: center;
  font-weight: 400;
  line-height: 1;
}
.count {
  margin-left: auto;
  font-size: 11px;
  background: #405d65;
  padding: 1px 7px;
  border-radius: 3px;
}
.sidebar-note {
  margin-top: auto;
  padding: 60px 15px 28px;
}
.sidebar-note p {
  color: #b8c9cd;
  font-size: 13px;
  line-height: 1.8;
  margin: 10px 0 0;
}
.workspace-profile {
  margin: 0 -18px;
  border-top: 1px solid #34505a;
  padding: 22px 18px;
  display: flex;
  align-items: center;
  gap: 10px;
}
.profile-mark {
  width: 32px;
  height: 34px;
  border: 1px solid #526970;
  display: grid;
  place-items: center;
  border-radius: 4px;
  color: #c7d5d8;
}
.workspace-profile strong {
  font-size: 12px;
  font-weight: 500;
}
.workspace-profile small {
  display: block;
  color: #a6bac1;
  font-size: 11px;
}
.workspace-profile .icon-button {
  margin-left: auto;
  color: #c7d5d8;
}
.main-shell {
  margin-left: 254px;
  flex: 1;
  min-width: 0;
}
.topbar {
  min-height: 76px;
  padding: 16px 42px;
  border-bottom: 1px solid var(--line);
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
}
.breadcrumb {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: var(--muted);
}
.breadcrumb strong {
  color: var(--ink);
  font-weight: 500;
}
main {
  max-width: 1280px;
  margin: auto;
  padding: 46px 42px 24px;
}
.page-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  margin-bottom: 30px;
}
.eyebrow {
  font-size: 10px;
  font-weight: 650;
  letter-spacing: 1.7px;
  color: var(--brand);
  margin-bottom: 12px;
}
.lede {
  color: var(--muted);
  margin: 0;
  font-size: 14px;
}
.home-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 28px 0 40px;
}
.home-recent {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  overflow: hidden;
}
.home-recent-heading {
  padding: 20px 24px;
  border-bottom: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.home-recent-item {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--line);
  background: transparent;
  color: var(--ink);
  padding: 17px 24px;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 10px;
}
.home-recent-item:last-child { border-bottom: 0; }
.home-recent-item:hover { background: var(--soft); }
.home-recent-item.unread { color: var(--brand); font-weight: 600; }
.home-recent-item span:last-child { margin-left: auto; color: var(--muted); font-size: 11px; }
.home-empty { color: var(--muted); padding: 24px; margin: 0; }
.button {
  border: 1px solid transparent;
  border-radius: var(--radius);
  min-height: 42px;
  padding: 9px 17px;
  font-weight: 600;
  font-size: 13px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 9px;
  text-decoration: none;
  white-space: nowrap;
}
.primary {
  background: var(--brand);
  color: var(--surface);
}
.primary:hover {
  background: var(--brand-hover);
}
.secondary {
  border-color: var(--line);
  background: var(--surface);
}
.secondary:hover {
  background: var(--soft);
}
.text-button {
  border: 0;
  background: none;
  padding: 7px 2px;
  color: var(--brand);
  font-size: 12px;
  font-weight: 600;
}
.text-button:hover {
  text-decoration: underline;
}
.icon-button {
  border: 0;
  background: transparent;
  width: 36px;
  height: 36px;
  border-radius: 4px;
  font-size: 23px;
  display: grid;
  place-items: center;
}
.icon-button:hover {
  background: var(--soft);
  color: var(--ink);
}
.storage-note {
  border: 1px solid var(--line);
  border-left: 3px solid #6e9488;
  background: var(--soft);
  border-radius: 4px;
  padding: 14px 18px;
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 28px;
  font-size: 12px;
}
.status-marker {
  width: 6px;
  height: 6px;
  background: #6e9488;
  border-radius: 1px;
  flex-shrink: 0;
}
.storage-note strong {
  font-weight: 600;
  margin-right: 12px;
}
.storage-note span {
  color: var(--muted);
}
.storage-note .text-button {
  margin-left: auto;
  white-space: nowrap;
}
.board {
  border: 1px solid var(--line);
  border-radius: 8px;
  background: var(--surface);
  overflow: hidden;
}
.board-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 24px 26px 20px;
}
.board-heading > div {
  display: flex;
  gap: 12px;
  align-items: center;
}
.board-heading h2 {
  font-size: 17px;
}
.board-heading span {
  font-size: 12px;
  color: var(--muted);
}
.sort-control {
  display: flex;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 11px;
}
.sort-control select {
  border: 0;
  padding: 5px 3px;
  background: var(--surface);
  font-size: 12px;
  color: var(--ink);
}
.filters {
  display: flex;
  gap: 12px;
  padding: 0 26px 22px;
  border-bottom: 1px solid var(--line);
}
input,
select,
textarea {
  border: 1px solid var(--line);
  border-radius: 5px;
  background: var(--surface);
  color: var(--ink);
  padding: 10px 12px;
  min-height: 42px;
  max-width: 100%;
}
input::placeholder,
textarea::placeholder {
  color: var(--muted);
}
.search {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--line);
  border-radius: 5px;
  padding-left: 12px;
  flex: 1;
  color: var(--muted);
}
.search input {
  width: 100%;
  border: 0;
  background: transparent;
  min-width: 0;
}
.department-label {
  width: 205px;
}
.department-label select {
  width: 100%;
  font-size: 12px;
}
.empty-state {
  text-align: center;
  padding: 66px 24px 74px;
}
.empty-illustration {
  width: 90px;
  height: 90px;
  margin: 0 auto 23px;
  background: var(--soft);
  border-radius: 8px;
  display: grid;
  place-items: center;
}
.empty-illustration svg {
  width: 66px;
  height: 72px;
  stroke: #8a9d95;
  stroke-width: 1.6;
}
.empty-illustration .accent-line {
  stroke: var(--brand);
  stroke-width: 2;
}
.empty-state h3 {
  margin-bottom: 9px;
}
.empty-state p {
  font-size: 13px;
  color: var(--muted);
  line-height: 1.8;
  margin-bottom: 22px;
}
.board-footer {
  display: flex;
  justify-content: space-between;
  padding: 16px 22px;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-size: 12px;
  gap: 16px;
}
.page-footer {
  display: flex;
  justify-content: space-between;
  gap: 16px;
  color: var(--muted);
  font-size: 12px;
  margin-top: 28px;
}
.page-footer > span:first-child {
  font-weight: 600;
}
.notice-row {
  padding: 24px 26px;
  border-bottom: 1px solid var(--line);
  display: flex;
  gap: 20px;
  align-items: start;
}
.notice-row:last-child {
  border: 0;
}
.notice-main {
  flex: 1;
  min-width: 0;
}
.notice-row h3 {
  margin: 10px 0 7px;
  font-size: 18px;
}
.notice-link {
  background: none;
  border: 0;
  padding: 0;
  text-align: left;
  font: inherit;
  font-weight: 600;
  color: var(--ink);
}
.notice-link:hover {
  color: var(--brand);
  text-decoration: underline;
}
.notice-row.unread .notice-link {
  color: var(--brand);
}
.unread-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  margin-right: 10px;
  border-radius: 50%;
  background: #2776bf;
  vertical-align: middle;
}
.notice-row p {
  color: var(--muted);
  font-size: 13px;
  margin-bottom: 12px;
  overflow-wrap: anywhere;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.notice-meta {
  font-size: 11px;
  color: var(--muted);
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
}
.category {
  font-size: 10px;
  text-transform: uppercase;
  letter-spacing: 1px;
  font-weight: 650;
  color: var(--brand);
}
.category.urgent {
  color: var(--danger);
}
.notice-date {
  font-size: 11px;
  white-space: nowrap;
  color: var(--muted);
}
dialog {
  border: 1px solid var(--line);
  border-radius: 10px;
  padding: 28px;
  background: var(--surface);
  color: var(--ink);
  width: min(600px, calc(100% - 32px));
  max-height: 90vh;
  box-shadow: 0 24px 80px #0003;
}
dialog::backdrop {
  background: #10252c99;
}
dialog h2 {
  font-size: 24px;
  margin-bottom: 14px;
  overflow-wrap: anywhere;
}
.dialog-heading {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 16px;
}
.dialog-heading .eyebrow {
  margin-bottom: 6px;
}
.dialog-heading .icon-button {
  flex-shrink: 0;
}
.form-intro,
.field-help {
  color: var(--muted);
  font-size: 12px;
  line-height: 1.7;
}
.form-intro {
  margin-bottom: 22px;
}
form > label,
.password-control,
.form-row > label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 15px 0;
  font-weight: 600;
  font-size: 12px;
}
.password-field {
  position: relative;
}
.password-field input {
  padding-right: 78px;
}
.password-toggle {
  position: absolute;
  top: 50%;
  right: 3px;
  transform: translateY(-50%);
  min-width: 64px;
  min-height: 36px;
  border: 0;
  border-radius: 4px;
  background: transparent;
  color: var(--brand);
  font-size: 12px;
  font-weight: 600;
}
.password-toggle:hover {
  background: var(--soft);
}
form input,
form select,
form textarea {
  width: 100%;
  font-weight: 400;
  font-size: 14px;
}
textarea {
  resize: vertical;
}
.form-row {
  display: flex;
  gap: 16px;
}
.form-row > label {
  flex: 1;
  min-width: 0;
}
.dialog-footer {
  margin-top: 26px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
.form-error,
.danger {
  color: var(--danger);
}
.destructive {
  background: #a33030;
  color: white;
}
.optional {
  font-weight: 400;
  color: var(--muted);
}
.details-meta {
  color: var(--muted);
  font-size: 12px;
}
.details-content {
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  font-size: 15px;
  line-height: 1.8;
  padding: 20px 0;
}
#attachmentArea a {
  display: block;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: 4px;
  color: var(--brand);
  overflow-wrap: anywhere;
}
#toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 100;
  background: var(--ink);
  color: var(--surface);
  border-radius: 5px;
  padding: 12px 20px;
  max-width: 90vw;
  box-shadow: 0 4px 20px #0002;
  font-size: 13px;
}
.mobile-menu {
  display: none;
}
.skip-link {
  position: fixed;
  top: -100px;
  left: 12px;
  z-index: 110;
  background: var(--surface);
  padding: 12px;
}
.skip-link:focus {
  top: 12px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
[hidden] {
  display: none !important;
}
.department-filter {
  margin: 0;
}
.department-filter select {
  margin: 0;
}
.assignment-form {
  margin-top: 14px;
}
.management-section-heading,
.management-record-heading {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 10px;
  margin-bottom: 14px;
}
.management-section-heading h3,
.management-record-heading h3 {
  margin: 0 0 4px;
}
.management-record-heading p {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}
.management-summary {
  font-size: 14px;
  line-height: 1.6;
  margin: 10px 0;
  padding: 12px;
  background: var(--soft);
  border-radius: 6px;
}
.management-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  align-items: flex-start;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
.management-actions form {
  min-width: 0;
}
.management-actions [name="reason"] {
  max-width: 240px;
}
.assignment-form > .button {
  margin-top: 10px;
}
@media (min-width: 1500px) {
  main {
    padding-top: 60px;
  }
}
@media (max-width: 1100px) {
  .sidebar {
    width: 220px;
    padding-left: 12px;
    padding-right: 12px;
  }
  .main-shell {
    margin-left: 220px;
  }
  main {
    padding: 32px 26px;
  }
  .topbar {
    padding: 16px 26px;
  }
  .workspace-profile {
    margin: 0 -12px;
    padding: 20px 12px;
  }
  .storage-note span {
    display: block;
  }
  .storage-note .status-marker {
    display: none;
  }
  .brand {
    padding-left: 8px;
    font-size: 23px;
  }
}
@media (max-width: 760px) {
  .sidebar {
    transform: translateX(-100%);
    width: 254px;
    box-shadow: 12px 0 40px #0003;
    visibility: hidden;
  }
  .sidebar.open {
    transform: translateX(0);
    top: 65px;
    visibility: visible;
    overflow-y: auto;
  }
  .main-shell {
    margin-left: 0;
  }
  .mobile-menu {
    display: grid;
  }
  .topbar {
    min-height: 65px;
    padding: 12px 18px;
    position: relative;
    z-index: 30;
  }
  .breadcrumb {
    gap: 10px;
  }
  .topbar .text-button {
    white-space: nowrap;
  }
  main {
    padding: 30px 18px 20px;
  }
  .page-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 18px;
    margin-bottom: 24px;
  }
  h1 {
    font-size: 31px;
  }
  .lede {
    font-size: 13px;
  }
  .storage-note {
    padding: 12px;
    font-size: 11px;
    gap: 8px;
  }
  .storage-note strong {
    display: block;
  }
  .board-heading {
    padding: 20px 16px 16px;
    align-items: start;
  }
  .board-heading > div {
    display: block;
  }
  .board-heading h2 {
    margin-bottom: 4px;
  }
  .sort-control {
    display: block;
    font-size: 10px;
  }
  .sort-control select {
    display: block;
    min-height: 30px;
  }
  .filters {
    padding: 0 16px 18px;
    flex-wrap: wrap;
    gap: 9px;
  }
  .search {
    flex-basis: 100%;
  }
  .department-label {
    width: 100%;
  }
  .empty-state {
    padding: 45px 18px 50px;
  }
  .empty-state h3 {
    font-size: 18px;
  }
  .board-footer {
    padding: 12px 16px;
    font-size: 10px;
  }
  .board-footer > span:first-child {
    max-width: 75%;
  }
  .page-footer {
    font-size: 10px;
  }
  .notice-row {
    padding: 20px 16px;
    gap: 8px;
    flex-direction: column;
  }
  .notice-date {
    order: -1;
  }
  .form-row {
    display: block;
  }
  dialog {
    padding: 22px;
  }
  .dialog-footer {
    flex-wrap: wrap;
  }
  .workspace-profile {
    margin-top: 0;
  }
  .sidebar-note {
    padding-top: 30px;
  }
}
@media (max-width: 600px) {
  .management-actions {
    flex-direction: column;
  }
  .management-actions form {
    width: 100%;
  }
  .page-footer {
    flex-wrap: wrap;
  }
}
@media (prefers-reduced-motion: reduce) {
  * {
    transition: none !important;
    scroll-behavior: auto !important;
  }
}
.auth-page {
  min-height: 100vh;
  padding: 48px 20px;
  max-width: 720px;
  margin: 0 auto;
}
.auth-intro {
  text-align: center;
  margin-bottom: 28px;
}
.auth-intro h1 {
  margin: 12px 0 6px;
}
.auth-intro p {
  color: var(--muted);
}
.auth-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 8px;
  padding: 28px;
}
.auth-tabs {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  border-bottom: 1px solid var(--line);
  padding-bottom: 14px;
  margin-bottom: 24px;
}
.auth-tabs button {
  border: 1px solid transparent;
  border-radius: 4px;
  padding: 9px 11px;
  background: transparent;
  font-size: 12px;
}
.auth-tabs button.active {
  color: var(--brand);
  background: var(--accent);
  border-color: var(--line);
}
.auth-card form h2 {
  margin-bottom: 12px;
}
.auth-card form .text-button {
  margin-left: 16px;
}
.auth-card select[multiple],
.management-card select[multiple] {
  min-height: 120px;
}
select[multiple] option {
  padding: 5px 8px;
}
.action-row {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}
.account-details {
  white-space: pre-line;
  font-size: 13px;
  color: var(--muted);
  overflow-wrap: anywhere;
}
#passwordForm {
  margin-top: 28px;
  padding-top: 24px;
  border-top: 1px solid var(--line);
}
.check-label {
  flex-direction: row;
  align-items: center;
}
.check-label input {
  width: 18px;
  min-height: 18px;
}
.management-dialog {
  width: min(920px, calc(100% - 28px));
}
.management-card {
  border: 1px solid var(--line);
  border-radius: 6px;
  padding: 22px;
  margin: 18px 0;
}
.management-card h3 {
  margin-bottom: 10px;
}
.management-card h3 small {
  color: var(--muted);
  font-size: 12px;
  font-weight: 400;
}
.management-card p {
  overflow-wrap: anywhere;
}
.management-card form + form {
  border-top: 1px solid var(--line);
  margin-top: 22px;
  padding-top: 12px;
}
.management-card form > label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 14px 0;
}
.management-filter {
  display: flex;
  align-items: center;
  gap: 14px;
  flex-wrap: wrap;
}
.table-scroll {
  overflow: auto;
}
table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
  font-size: 12px;
}
th,
td {
  border-bottom: 1px solid var(--line);
  padding: 12px;
  max-width: 260px;
  overflow-wrap: anywhere;
  vertical-align: top;
}
th {
  background: var(--soft);
}
@media (max-width: 760px) {
  .auth-page {
    padding: 24px 14px;
  }
  .auth-card {
    padding: 20px;
  }
  .management-card {
    padding: 16px;
  }
  .auth-tabs button {
    flex: 1;
  }
}
.document-dialog {
  width: min(1000px, 96vw);
  max-width: 96vw;
}
.document-pages {
  display: grid;
  gap: 16px;
  background: #e5e7eb;
  padding: 12px;
}
.document-pages img {
  display: block;
  width: 100%;
  height: auto;
  background: white;
  border: 1px solid #cbd5e1;
}
#attachmentArea .button {
  margin-bottom: 12px;
}
.status-pill {
  display: inline-block;
  padding: 3px 8px;
  font-size: 11px;
  font-weight: 700;
  border-radius: 4px;
  letter-spacing: 0.5px;
  text-transform: uppercase;
}
.status-pill.approved {
  background: #dcfce7;
  color: #15803d;
  border: 1px solid #bbf7d0;
}
.status-pill.pending {
  background: #fef3c7;
  color: #b45309;
  border: 1px solid #fde68a;
}
.status-pill.suspended,
.status-pill.rejected,
.status-pill.deactivated {
  background: #fee2e2;
  color: #b91c1c;
  border: 1px solid #fecaca;
}
.attachment-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: 8px;
  margin: 16px 0;
}
.attachment-meta {
  display: flex;
  align-items: center;
  gap: 12px;
}
.attachment-icon {
  font-size: 24px;
}
.attachment-name {
  display: block;
  font-size: 14px;
  color: var(--ink);
  overflow-wrap: anywhere;
  word-break: break-word;
}
.attachment-size {
  display: block;
  font-size: 12px;
  color: var(--muted);
}
.notice-zoom-bar {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 10px 0 16px;
  padding: 6px 12px;
  background: var(--soft);
  border: 1px solid var(--line);
  border-radius: 6px;
  width: fit-content;
}
.zoom-label {
  font-size: 12px;
  color: var(--muted);
}
.zoom-btn {
  padding: 3px 8px;
  font-size: 12px;
  font-weight: 600;
  border: 1px solid var(--line);
  border-radius: 4px;
  background: var(--surface);
  color: var(--brand);
  cursor: pointer;
}
.zoom-btn:hover {
  background: var(--accent);
}
.zoom-btn.reset {
  font-size: 11px;
  color: var(--muted);
}
.zoom-level {
  font-size: 12px;
  font-weight: 600;
  color: var(--brand);
  min-width: 38px;
  text-align: center;
}
`;
