CREATE TABLE IF NOT EXISTS game_state (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'Community Scrappy',
  name_change_count INTEGER NOT NULL DEFAULT 0,
  cumulative_exp INTEGER NOT NULL DEFAULT 0,
  banked_exp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 0,
  health INTEGER NOT NULL DEFAULT 100,
  hunger INTEGER NOT NULL DEFAULT 100,
  fitness INTEGER NOT NULL DEFAULT 100,
  happiness INTEGER NOT NULL DEFAULT 100,
  cleanliness INTEGER NOT NULL DEFAULT 100,
  active_action TEXT,
  active_action_started_at TEXT,
  active_action_completes_at TEXT,
  active_action_items TEXT,
  major_cooldown_until TEXT,
  last_sale_month TEXT,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO game_state (
  id, name, cumulative_exp, banked_exp, level, health, hunger, fitness,
  happiness, cleanliness, updated_at
) VALUES (
  1, 'Community Scrappy', 0, 0, 0, 100, 100, 100, 100, 100,
  strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
);

CREATE TABLE IF NOT EXISTS oauth_states (
  state TEXT PRIMARY KEY,
  expires_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  discord_id TEXT NOT NULL,
  nickname TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS member_actions (
  discord_id TEXT NOT NULL,
  utc_date TEXT NOT NULL,
  action_mode TEXT,
  minor_count INTEGER NOT NULL DEFAULT 0,
  major_used INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (discord_id, utc_date)
);

CREATE TABLE IF NOT EXISTS stash (
  item_name TEXT PRIMARY KEY,
  rarity TEXT NOT NULL,
  exp_value INTEGER NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS action_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  discord_id TEXT,
  nickname TEXT,
  action_kind TEXT NOT NULL,
  action_name TEXT,
  result TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS webhook_outbox (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  dedupe_key TEXT NOT NULL UNIQUE,
  payload TEXT NOT NULL,
  delivered_at TEXT,
  attempts INTEGER NOT NULL DEFAULT 0,
  last_error TEXT,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS completed_actions (
  dedupe_key TEXT PRIMARY KEY,
  completed_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sessions_expiry ON sessions(expires_at);
CREATE INDEX IF NOT EXISTS idx_action_log_created ON action_log(created_at);
