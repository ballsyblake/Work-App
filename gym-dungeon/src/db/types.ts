// Minimal DB surface used by the app. expo-sqlite's SQLiteDatabase satisfies it;
// tests use a node:sqlite adapter (scripts/test-db.ts).
export type Param = string | number | null;

export interface Db {
  execAsync(sql: string): Promise<void>;
  runAsync(sql: string, params: Param[]): Promise<{ lastInsertRowId: number; changes: number }>;
  getAllAsync<T>(sql: string, params: Param[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, params: Param[]): Promise<T | null>;
  withTransactionAsync(task: () => Promise<void>): Promise<void>;
}

export type MovementType = 'compound' | 'isolation';

export interface MuscleGroup {
  id: string;
  name: string;
  weekly_target_volume: number;
}

export interface Exercise {
  id: number;
  name: string;
  primary_muscle_group: string;
  secondary_muscle_groups: string; // JSON string[]
  movement_type: MovementType;
  equipment: string;
}

export interface Program {
  id: number;
  name: string;
  active: number;
}

export interface ProgramDay {
  id: number;
  program_id: number;
  name: string;
  day_of_week: number | null;
  sort_order: number;
}

export interface ProgramExercise {
  id: number;
  program_day_id: number;
  exercise_id: number;
  sort_order: number;
  target_sets: number;
  target_reps: number;
  target_weight: number;
  rest_seconds: number;
}

/** program_exercises joined with exercise info, for the session screen */
export interface PlannedExercise extends ProgramExercise {
  name: string;
  primary_muscle_group: string;
  equipment: string;
}

export interface Session {
  id: number;
  program_day_id: number | null;
  started_at: string;
  ended_at: string | null;
  notes: string | null;
}

export interface SetRow {
  id: number;
  session_id: number;
  exercise_id: number;
  set_number: number;
  weight: number;
  reps: number;
  completed_at: string;
  damage: number;
  is_crit: number;
}
