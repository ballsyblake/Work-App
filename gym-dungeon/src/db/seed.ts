import type { Db, MovementType } from './types';

export const MUSCLE_GROUPS: { id: string; name: string }[] = [
  { id: 'chest', name: 'Chest' },
  { id: 'back', name: 'Back' },
  { id: 'shoulders', name: 'Shoulders' },
  { id: 'biceps', name: 'Biceps' },
  { id: 'triceps', name: 'Triceps' },
  { id: 'forearms', name: 'Forearms' },
  { id: 'core', name: 'Core' },
  { id: 'quads', name: 'Quads' },
  { id: 'hamstrings', name: 'Hamstrings' },
  { id: 'glutes', name: 'Glutes' },
  { id: 'calves', name: 'Calves' },
];

type SeedExercise = [name: string, primary: string, secondary: string[], type: MovementType, equipment: string];

export const EXERCISES: SeedExercise[] = [
  // Chest
  ['Barbell Bench Press', 'chest', ['triceps', 'shoulders'], 'compound', 'barbell'],
  ['Incline Dumbbell Press', 'chest', ['shoulders', 'triceps'], 'compound', 'dumbbell'],
  ['Dumbbell Bench Press', 'chest', ['triceps', 'shoulders'], 'compound', 'dumbbell'],
  ['Machine Chest Press', 'chest', ['triceps', 'shoulders'], 'compound', 'machine'],
  ['Cable Fly', 'chest', [], 'isolation', 'cable'],
  ['Dips', 'chest', ['triceps', 'shoulders'], 'compound', 'bodyweight'],
  // Shoulders
  ['Overhead Press', 'shoulders', ['triceps'], 'compound', 'barbell'],
  ['Seated Dumbbell Shoulder Press', 'shoulders', ['triceps'], 'compound', 'dumbbell'],
  ['Lateral Raise', 'shoulders', [], 'isolation', 'dumbbell'],
  ['Cable Lateral Raise', 'shoulders', [], 'isolation', 'cable'],
  ['Face Pull', 'shoulders', ['back'], 'isolation', 'cable'],
  ['Reverse Pec Deck', 'shoulders', ['back'], 'isolation', 'machine'],
  // Triceps
  ['Triceps Pushdown', 'triceps', [], 'isolation', 'cable'],
  ['Overhead Cable Triceps Extension', 'triceps', [], 'isolation', 'cable'],
  ['Skull Crusher', 'triceps', [], 'isolation', 'barbell'],
  ['Close-Grip Bench Press', 'triceps', ['chest', 'shoulders'], 'compound', 'barbell'],
  // Back
  ['Deadlift', 'back', ['hamstrings', 'glutes', 'forearms'], 'compound', 'barbell'],
  ['Barbell Row', 'back', ['biceps', 'shoulders'], 'compound', 'barbell'],
  ['Pull-Up', 'back', ['biceps'], 'compound', 'bodyweight'],
  ['Lat Pulldown', 'back', ['biceps'], 'compound', 'cable'],
  ['Seated Cable Row', 'back', ['biceps'], 'compound', 'cable'],
  ['One-Arm Dumbbell Row', 'back', ['biceps'], 'compound', 'dumbbell'],
  ['Chest-Supported Row', 'back', ['biceps', 'shoulders'], 'compound', 'machine'],
  // Biceps / forearms
  ['Barbell Curl', 'biceps', ['forearms'], 'isolation', 'barbell'],
  ['Dumbbell Curl', 'biceps', ['forearms'], 'isolation', 'dumbbell'],
  ['Hammer Curl', 'biceps', ['forearms'], 'isolation', 'dumbbell'],
  ['Cable Curl', 'biceps', ['forearms'], 'isolation', 'cable'],
  // Legs
  ['Back Squat', 'quads', ['glutes', 'hamstrings', 'core'], 'compound', 'barbell'],
  ['Front Squat', 'quads', ['glutes', 'core'], 'compound', 'barbell'],
  ['Leg Press', 'quads', ['glutes'], 'compound', 'machine'],
  ['Bulgarian Split Squat', 'quads', ['glutes'], 'compound', 'dumbbell'],
  ['Leg Extension', 'quads', [], 'isolation', 'machine'],
  ['Romanian Deadlift', 'hamstrings', ['glutes', 'back'], 'compound', 'barbell'],
  ['Lying Leg Curl', 'hamstrings', [], 'isolation', 'machine'],
  ['Seated Leg Curl', 'hamstrings', [], 'isolation', 'machine'],
  ['Hip Thrust', 'glutes', ['hamstrings'], 'compound', 'barbell'],
  ['Standing Calf Raise', 'calves', [], 'isolation', 'machine'],
  ['Seated Calf Raise', 'calves', [], 'isolation', 'machine'],
  // Core
  ['Cable Crunch', 'core', [], 'isolation', 'cable'],
  ['Hanging Leg Raise', 'core', [], 'isolation', 'bodyweight'],
];

// [exercise, sets, reps, weight kg, rest s]. Weights are placeholders to edit.
type SeedSlot = [exercise: string, sets: number, reps: number, weight: number, rest: number];

export const STARTER_PROGRAM: { name: string; days: { name: string; slots: SeedSlot[] }[] } = {
  name: 'Push / Pull / Legs',
  days: [
    {
      name: 'Push',
      slots: [
        ['Barbell Bench Press', 3, 8, 60, 180],
        ['Overhead Press', 3, 8, 40, 150],
        ['Incline Dumbbell Press', 3, 10, 20, 120],
        ['Lateral Raise', 3, 12, 8, 90],
        ['Triceps Pushdown', 3, 12, 25, 90],
      ],
    },
    {
      name: 'Pull',
      slots: [
        ['Deadlift', 3, 5, 100, 180],
        ['Barbell Row', 3, 8, 60, 150],
        ['Lat Pulldown', 3, 10, 50, 120],
        ['Face Pull', 3, 15, 20, 90],
        ['Barbell Curl', 3, 10, 25, 90],
      ],
    },
    {
      name: 'Legs',
      slots: [
        ['Back Squat', 3, 8, 80, 180],
        ['Romanian Deadlift', 3, 8, 70, 150],
        ['Leg Press', 3, 10, 120, 120],
        ['Lying Leg Curl', 3, 12, 35, 90],
        ['Standing Calf Raise', 3, 12, 60, 90],
      ],
    },
  ],
};

export async function seed(db: Db): Promise<void> {
  for (const mg of MUSCLE_GROUPS) {
    await db.runAsync('INSERT OR IGNORE INTO muscle_groups (id, name) VALUES (?, ?)', [mg.id, mg.name]);
  }
  for (const [name, primary, secondary, type, equipment] of EXERCISES) {
    await db.runAsync(
      `INSERT OR IGNORE INTO exercises (name, primary_muscle_group, secondary_muscle_groups, movement_type, equipment)
       VALUES (?, ?, ?, ?, ?)`,
      [name, primary, JSON.stringify(secondary), type, equipment],
    );
  }

  const existing = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM programs', []);
  if (existing && existing.n > 0) return;

  const prog = await db.runAsync('INSERT INTO programs (name, active) VALUES (?, 1)', [STARTER_PROGRAM.name]);
  for (const [dayIdx, day] of STARTER_PROGRAM.days.entries()) {
    const d = await db.runAsync(
      'INSERT INTO program_days (program_id, name, day_of_week, sort_order) VALUES (?, ?, NULL, ?)',
      [prog.lastInsertRowId, day.name, dayIdx],
    );
    for (const [slotIdx, [exName, sets, reps, weight, rest]] of day.slots.entries()) {
      const ex = await db.getFirstAsync<{ id: number }>('SELECT id FROM exercises WHERE name = ?', [exName]);
      if (!ex) throw new Error(`Seed: unknown exercise ${exName}`);
      await db.runAsync(
        `INSERT INTO program_exercises
           (program_day_id, exercise_id, sort_order, target_sets, target_reps, target_weight, rest_seconds)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [d.lastInsertRowId, ex.id, slotIdx, sets, reps, weight, rest],
      );
    }
  }
}
