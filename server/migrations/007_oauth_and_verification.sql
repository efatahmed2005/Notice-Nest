ALTER TABLE users ADD COLUMN google_sub TEXT;
ALTER TABLE users ADD COLUMN google_email TEXT;
ALTER TABLE users ADD COLUMN google_verified INTEGER NOT NULL DEFAULT 0 CHECK(google_verified IN (0,1));
ALTER TABLE users ADD COLUMN google_verified_at INTEGER;
ALTER TABLE users ADD COLUMN nwu_email TEXT;
ALTER TABLE users ADD COLUMN nwu_verified INTEGER NOT NULL DEFAULT 0 CHECK(nwu_verified IN (0,1));
ALTER TABLE users ADD COLUMN nwu_verified_at INTEGER;

CREATE UNIQUE INDEX IF NOT EXISTS users_google_sub ON users(google_sub) WHERE google_sub IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_google_email ON users(lower(google_email)) WHERE google_email IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS users_nwu_email ON users(lower(nwu_email)) WHERE nwu_email IS NOT NULL;

UPDATE users
SET nwu_email = lower(email),
    nwu_verified = CASE WHEN role IN ('ADMIN','TEACHER') THEN 1 ELSE nwu_verified END,
    nwu_verified_at = CASE WHEN role IN ('ADMIN','TEACHER') AND nwu_verified_at IS NULL THEN created_at ELSE nwu_verified_at END
WHERE lower(email) LIKE '%@nwu.ac.bd';

DROP TRIGGER IF EXISTS valid_student_insert;
CREATE TRIGGER valid_student_insert BEFORE INSERT ON student_identities
WHEN NOT EXISTS(
  SELECT 1 FROM users
  WHERE id=NEW.user_id
    AND role='STUDENT'
    AND (
      lower(email)=NEW.student_id || '@nwu.ac.bd'
      OR lower(COALESCE(nwu_email,''))=NEW.student_id || '@nwu.ac.bd'
    )
)
BEGIN SELECT RAISE(ABORT,'Invalid student identity'); END;

CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash TEXT PRIMARY KEY,
  code_verifier TEXT NOT NULL,
  nonce TEXT NOT NULL,
  mode TEXT NOT NULL CHECK(mode IN ('login','link')),
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  binding_hash TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS oauth_states_expiry ON oauth_states(expires_at);

CREATE TABLE IF NOT EXISTS otp_challenges (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  nwu_email TEXT NOT NULL,
  student_id TEXT NOT NULL,
  department_id TEXT REFERENCES departments(id),
  otp_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  expires_at INTEGER NOT NULL,
  consumed_at INTEGER,
  created_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS otp_challenges_email ON otp_challenges(lower(nwu_email), expires_at);
CREATE INDEX IF NOT EXISTS otp_challenges_user ON otp_challenges(user_id);
