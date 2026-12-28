import raw from "./trainer-program.json";

/**
 * "My Trainer" — Sean's personal-trainer routine, transcribed from the two
 * spreadsheets he shared. The JSON file is the source of truth; trainer bots
 * extend it by pull request (see docs/trainer-program.md).
 */

export type TrainerExercise = {
  id: string;
  order: number;
  /** Display name, with obvious spelling fixes applied. */
  name: string;
  /** The trainer's text exactly as written in the sheet. */
  originalName: string;
  /** Trainer's "Type" column (Super Set, Push, Pull, Core, Mobility, ...), when given. */
  category: string | null;
  sets: number;
  /** Reps as written; may be a range ("12-15") or a time ("30 secs", "2 mins"). */
  reps: string | null;
  weight: string | null;
  tempo: string | null;
  rest: string | null;
  notes: string | null;
  originalNotes: string | null;
  videoUrl: string | null;
  sourceRow: number;
};

export type TrainerDay = {
  id: string;
  day: number;
  location: string | null;
  exercises: TrainerExercise[];
};

export type TrainerWeek = {
  week: number;
  days: TrainerDay[];
};

export type TrainerBlock = {
  id: string;
  title: string;
  weeksLabel: string;
  location: string | null;
  sourceFile: string;
  summary: string;
  weeks: TrainerWeek[];
};

export type TrainerProgram = {
  id: string;
  title: string;
  description: string;
  blocks: TrainerBlock[];
};

export const TRAINER_PROGRAM = raw as TrainerProgram;

export type TrainerDayRef = {
  block: TrainerBlock;
  week: TrainerWeek;
  day: TrainerDay;
};

/** Every training day in program order. */
export function trainerDays(program: TrainerProgram = TRAINER_PROGRAM): TrainerDayRef[] {
  const out: TrainerDayRef[] = [];
  for (const block of program.blocks) {
    for (const week of block.weeks) {
      for (const day of week.days) {
        out.push({ block, week, day });
      }
    }
  }
  return out;
}

export function findTrainerDay(
  dayId: string,
  program: TrainerProgram = TRAINER_PROGRAM,
): TrainerDayRef | undefined {
  return trainerDays(program).find((ref) => ref.day.id === dayId);
}

export function trainerExerciseCount(program: TrainerProgram = TRAINER_PROGRAM): number {
  return trainerDays(program).reduce((sum, ref) => sum + ref.day.exercises.length, 0);
}

/** "4 × 15", "3 × 12-15", "1 × 2 mins", or just the reps when sets are missing. */
export function prescription(exercise: Pick<TrainerExercise, "sets" | "reps">): string {
  const sets = exercise.sets != null ? String(exercise.sets) : null;
  if (sets && exercise.reps) return `${sets} × ${exercise.reps}`;
  if (sets) return `${sets} set${exercise.sets === 1 ? "" : "s"}`;
  return exercise.reps ?? "";
}

/** Weight guidance worth showing. "None" means no added weight, so it is left off. */
export function weightLabel(weight: string | null): string | null {
  if (!weight) return null;
  if (weight.trim().toLowerCase() === "none") return null;
  return weight;
}
