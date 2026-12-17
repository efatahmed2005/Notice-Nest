import { randomUUID } from "node:crypto";
import { configuration } from "./config.js";
import { openDatabase, transaction, audit } from "./db.js";
import { hashPassword } from "./security.js";
import { createApp } from "./app.js";

const config = configuration();
const db = openDatabase(config.databasePath);

const deptCount = db
  .prepare("SELECT count(*) as count FROM departments")
  .get().count;
if (deptCount === 0) {
  const defaultDepts = [
    ["dept-cse", "CSE", "Computer Science & Engineering"],
    ["dept-eee", "EEE", "Electrical & Electronic Engineering"],
    ["dept-me", "ME", "Mechanical Engineering"],
    ["dept-ell", "ELL", "English Language & Literature"],
    ["dept-bba", "BBA", "Business Administration"],
    ["dept-ce", "CE", "Civil Engineering"],
    ["dept-law", "LAW", "Department of Law"],
  ];
  transaction(db, () => {
    const stmt = db.prepare(
      "INSERT OR IGNORE INTO departments(id,code,name,active,created_at) VALUES(?,?,?,1,?)",
    );
    for (const [id, code, name] of defaultDepts) {
      stmt.run(id, code, name, Date.now());
    }
  });
}

if (!config.production) {
  db.prepare(
    "UPDATE users SET must_change_password=0 WHERE role='ADMIN' AND must_change_password=1",
  ).run();

  const existingAdmin = db
    .prepare("SELECT 1 FROM users WHERE role='ADMIN'")
    .get();
  if (!existingAdmin) {
    const adminEmail = (
      process.env.ADMIN_EMAIL || "admin-noticenest@nwu.ac.bd"
    ).toLowerCase();
    const adminPassword =
      process.env.ADMIN_INITIAL_PASSWORD || "Admin@NoticeNest";
    const encoded = await hashPassword(adminPassword);
    const id = randomUUID();
    transaction(db, () => {
      db.prepare(
        "INSERT INTO users(id,email,name,role,status,password_hash,must_change_password,nwu_email,nwu_verified,nwu_verified_at,created_at) VALUES(?,?,'University Administrator','ADMIN','APPROVED',?,0,?,1,?,?)",
      ).run(id, adminEmail, encoded, adminEmail, Date.now(), Date.now());
      audit(db, id, "ADMIN_PROVISIONED", id);
    });
    console.log(
      `Development admin seeded: ${adminEmail} (change password in My account or via setup:admin).`,
    );
  }
}

const app = await createApp({ ...config, db });
const server = app.listen(
  config.port,
  process.env.HOST || "0.0.0.0",
  () => {
    console.log(`NoticeNest is running at ${config.origin}`);
  },
);

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
