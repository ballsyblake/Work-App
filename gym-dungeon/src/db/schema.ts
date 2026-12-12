// Schema v1. Mirrors the data model in the build brief.
// Deviations (flagged to owner):
//  - program_exercises.order -> sort_order (ORDER is a reserved SQL word)
//  - muscle_groups.id is a TEXT slug ('chest'), so secondary_muscle_groups JSON is readable in exports
//  - stats_weekly per-muscle volume column is named muscle_volume
//  - weights are stored in kg as REAL
export const SCHEMA_V1 = `
CREATE TABLE IF NOT EXISTS muscle_groups (
  id TEXT PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  weekly_target_volume REAL NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  primary_muscle_group TEXT NOT NULL REFERENCES muscle_groups(id),
  secondary_muscle_groups TEXT NOT NULL DEFAULT '[]',
  movement_type TEXT NOT NULL CHECK (movement_type IN ('compound','isolation')),
  equipment TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS programs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS program_days (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  program_id INTEGER NOT NULL REFERENCES programs(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  day_of_week INTEGER CHECK (day_of_week IS NULL OR day_of_week BETWEEN 0 AND 6),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS program_exercises (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  program_day_id INTEGER NOT NULL REFERENCES program_days(id) ON DELETE CASCADE,
  exercise_id INTEGER NOT NULL REFERENCES exercises(id),
  sort_order INTEGER NOT NULL DEFAULT 0,
  target_sets INTEGER NOT NULL,
  target_reps INTEGER NOT NULL,
  target_weight REAL NOT NULL,
  rest_seconds INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  program_day_id INTEGER REFERENCES program_days(id) ON DELETE SET NULL,
  started_at TEXT NOT NULL,
  ended_at TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS sets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  exercise_id INTEGER NOT NULL REFERENCES exercises(id),
  set_number INTEGER NOT NULL,
  weight REAL NOT NULL,
  reps INTEGER NOT NULL,
  completed_at TEXT NOT NULL,
  damage REAL NOT NULL DEFAULT 0,
  is_crit INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS bosses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  muscle_group_id TEXT NOT NULL REFERENCES muscle_groups(id),
  week_start TEXT NOT NULL,
  max_hp REAL NOT NULL,
  current_hp REAL NOT NULL,
  UNIQUE (muscle_group_id, week_start)
);

CREATE TABLE IF NOT EXISTS loot (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  rarity TEXT NOT NULL,
  earned_at TEXT NOT NULL,
  source_set_id INTEGER REFERENCES sets(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS stats_weekly (
  week_start TEXT PRIMARY KEY NOT NULL,
  str REAL NOT NULL DEFAULT 0,
  "end" REAL NOT NULL DEFAULT 0,
  muscle_volume TEXT NOT NULL DEFAULT '{}'
);

CREATE INDEX IF NOT EXISTS idx_sets_session ON sets(session_id);
CREATE INDEX IF NOT EXISTS idx_sets_exercise ON sets(exercise_id, completed_at);
CREATE INDEX IF NOT EXISTS idx_program_exercises_day ON program_exercises(program_day_id, sort_order);
CREATE INDEX IF NOT EXISTS idx_sessions_started ON sessions(started_at);
`;
