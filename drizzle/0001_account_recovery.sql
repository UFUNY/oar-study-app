ALTER TABLE users ADD COLUMN email_verified_at INTEGER NOT NULL DEFAULT 0;
--> statement-breakpoint
CREATE TABLE account_tokens (token_hash TEXT PRIMARY KEY, user TEXT NOT NULL, purpose TEXT NOT NULL, email TEXT NOT NULL, expires INTEGER NOT NULL, created_at INTEGER NOT NULL);
--> statement-breakpoint
CREATE INDEX account_tokens_user_purpose ON account_tokens(user,purpose);
--> statement-breakpoint
CREATE INDEX account_tokens_expiry ON account_tokens(expires);
