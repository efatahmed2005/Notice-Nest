CREATE TABLE notice_notifications (
 id INTEGER PRIMARY KEY,
 notice_id TEXT NOT NULL REFERENCES notices(id) ON DELETE CASCADE,
 recipient_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 created_at INTEGER NOT NULL,
 UNIQUE(notice_id, recipient_id)
);
CREATE INDEX notice_notifications_recipient ON notice_notifications(recipient_id, id DESC);
