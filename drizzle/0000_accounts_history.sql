CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, username TEXT UNIQUE NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, progress TEXT NOT NULL DEFAULT '[]', completed TEXT NOT NULL DEFAULT '[]', password_version TEXT NOT NULL DEFAULT 'scrypt-v1', display_name TEXT NOT NULL DEFAULT '', created_at INTEGER NOT NULL DEFAULT 0);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, user TEXT NOT NULL, expires INTEGER NOT NULL, seen INTEGER NOT NULL);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS owners (user TEXT PRIMARY KEY);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS attempts (sequence INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT NOT NULL, event_id TEXT NOT NULL, question_id TEXT NOT NULL, subject INTEGER, correct INTEGER NOT NULL, assisted INTEGER NOT NULL, at INTEGER NOT NULL, body TEXT NOT NULL, UNIQUE(user,event_id));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS attempts_user_sequence ON attempts(user,sequence DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS study_reports (sequence INTEGER PRIMARY KEY AUTOINCREMENT, user TEXT NOT NULL, report_id TEXT NOT NULL, completed_at INTEGER NOT NULL, body TEXT NOT NULL, UNIQUE(user,report_id));
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS reports_user_sequence ON study_reports(user,sequence DESC);
--> statement-breakpoint
CREATE TABLE IF NOT EXISTS auth_limits (bucket TEXT PRIMARY KEY, attempts INTEGER NOT NULL, expires INTEGER NOT NULL);
