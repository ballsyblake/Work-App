import type { Db, PlannedExercise, ProgramDay, Session, SetRow } from './types';

const nowIso = () => new Date().toISOString();

export interface DayWithCount extends ProgramDay {
  exercise_count: number;
}

export async function getActiveProgramDays(db: Db): Promise<DayWithCount[]> {
  return db.getAllAsync<DayWithCount>(
    `SELECT d.*, (SELECT COUNT(*) FROM program_exercises pe WHERE pe.program_day_id = d.id) AS exercise_count
       FROM program_days d
       JOIN programs p ON p.id = d.program_id
      WHERE p.active = 1
      ORDER BY d.sort_order, d.id`,
    [],
  );
}

/**
 * Today's day: a day pinned to today's weekday wins; otherwise rotate to the day after
 * the most recently completed programmed session; otherwise the first day.
 */
export async function suggestDay(db: Db, days: ProgramDay[], today = new Date()): Promise<ProgramDay | null> {
  if (days.length === 0) return null;
  const pinned = days.find((d) => d.day_of_week === today.getDay());
  if (pinned) return pinned;
  const last = await db.getFirstAsync<{ program_day_id: number }>(
    `SELECT program_day_id FROM sessions
      WHERE program_day_id IS NOT NULL AND ended_at IS NOT NULL
      ORDER BY started_at DESC LIMIT 1`,
    [],
  );
  const idx = last ? days.findIndex((d) => d.id === last.program_day_id) : -1;
  return idx === -1 ? days[0] : days[(idx + 1) % days.length];
}

export async function getOpenSession(db: Db): Promise<(Session & { day_name: string | null }) | null> {
  return db.getFirstAsync(
    `SELECT s.*, d.name AS day_name FROM sessions s
       LEFT JOIN program_days d ON d.id = s.program_day_id
      WHERE s.ended_at IS NULL ORDER BY s.started_at DESC LIMIT 1`,
    [],
  );
}

export async function startSession(db: Db, programDayId: number | null): Promise<number> {
  const r = await db.runAsync('INSERT INTO sessions (program_day_id, started_at) VALUES (?, ?)', [
    programDayId,
    nowIso(),
  ]);
  return r.lastInsertRowId;
}

export async function getSession(db: Db, id: number): Promise<(Session & { day_name: string | null }) | null> {
  return db.getFirstAsync(
    `SELECT s.*, d.name AS day_name FROM sessions s
       LEFT JOIN program_days d ON d.id = s.program_day_id WHERE s.id = ?`,
    [id],
  );
}

export async function getPlannedExercises(db: Db, programDayId: number): Promise<PlannedExercise[]> {
  return db.getAllAsync<PlannedExercise>(
    `SELECT pe.*, e.name, e.primary_muscle_group, e.equipment
       FROM program_exercises pe JOIN exercises e ON e.id = pe.exercise_id
      WHERE pe.program_day_id = ? ORDER BY pe.sort_order, pe.id`,
    [programDayId],
  );
}

export async function getSessionSets(db: Db, sessionId: number): Promise<SetRow[]> {
  return db.getAllAsync<SetRow>('SELECT * FROM sets WHERE session_id = ? ORDER BY completed_at, id', [sessionId]);
}

/** Sets for an exercise from the most recent *other* session that included it. */
export async function getLastPerformance(db: Db, exerciseId: number, excludeSessionId: number): Promise<SetRow[]> {
  const last = await db.getFirstAsync<{ session_id: number }>(
    `SELECT st.session_id FROM sets st JOIN sessions s ON s.id = st.session_id
      WHERE st.exercise_id = ? AND st.session_id <> ?
      ORDER BY s.started_at DESC LIMIT 1`,
    [exerciseId, excludeSessionId],
  );
  if (!last) return [];
  return db.getAllAsync<SetRow>('SELECT * FROM sets WHERE session_id = ? AND exercise_id = ? ORDER BY set_number', [
    last.session_id,
    exerciseId,
  ]);
}

export async function logSet(
  db: Db,
  input: { sessionId: number; exerciseId: number; weight: number; reps: number },
): Promise<SetRow> {
  const n = await db.getFirstAsync<{ n: number }>(
    'SELECT COALESCE(MAX(set_number), 0) AS n FROM sets WHERE session_id = ? AND exercise_id = ?',
    [input.sessionId, input.exerciseId],
  );
  const setNumber = (n?.n ?? 0) + 1;
  const completedAt = nowIso();
  const r = await db.runAsync(
    `INSERT INTO sets (session_id, exercise_id, set_number, weight, reps, completed_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [input.sessionId, input.exerciseId, setNumber, input.weight, input.reps, completedAt],
  );
  return {
    id: r.lastInsertRowId,
    session_id: input.sessionId,
    exercise_id: input.exerciseId,
    set_number: setNumber,
    weight: input.weight,
    reps: input.reps,
    completed_at: completedAt,
    damage: 0,
    is_crit: 0,
  };
}

export async function deleteSet(db: Db, setId: number): Promise<void> {
  await db.runAsync('DELETE FROM sets WHERE id = ?', [setId]);
}

/** Ends the session. A session with no sets is deleted instead of cluttering history. */
export async function finishSession(db: Db, sessionId: number): Promise<'saved' | 'discarded'> {
  const n = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM sets WHERE session_id = ?', [sessionId]);
  if (!n || n.n === 0) {
    await db.runAsync('DELETE FROM sessions WHERE id = ?', [sessionId]);
    return 'discarded';
  }
  await db.runAsync('UPDATE sessions SET ended_at = ? WHERE id = ?', [nowIso(), sessionId]);
  return 'saved';
}

export interface HistorySession extends Session {
  day_name: string | null;
  set_count: number;
  volume: number;
}

export async function getHistory(db: Db, limit = 100): Promise<HistorySession[]> {
  return db.getAllAsync<HistorySession>(
    `SELECT s.*, d.name AS day_name,
            COUNT(st.id) AS set_count,
            COALESCE(SUM(st.weight * st.reps), 0) AS volume
       FROM sessions s
       LEFT JOIN program_days d ON d.id = s.program_day_id
       LEFT JOIN sets st ON st.session_id = s.id
      WHERE s.ended_at IS NOT NULL
      GROUP BY s.id
      ORDER BY s.started_at DESC
      LIMIT ?`,
    [limit],
  );
}

export interface SetWithName extends SetRow {
  exercise_name: string;
}

export async function getSessionSetsWithNames(db: Db, sessionId: number): Promise<SetWithName[]> {
  return db.getAllAsync<SetWithName>(
    `SELECT st.*, e.name AS exercise_name FROM sets st JOIN exercises e ON e.id = st.exercise_id
      WHERE st.session_id = ? ORDER BY st.completed_at, st.id`,
    [sessionId],
  );
}
