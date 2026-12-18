CREATE TABLE notice_reads (
 user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 notice_id TEXT NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
 read_at INTEGER NOT NULL,
 PRIMARY KEY(user_id, notice_id)
);
CREATE INDEX notice_reads_notice ON notice_reads(notice_id);
