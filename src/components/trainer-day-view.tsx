import { Link } from "@tanstack/react-router";
import { Check, ExternalLink } from "lucide-react";
import {
  findTrainerDay,
  prescription,
  trainerDays,
  weightLabel,
  type TrainerExercise,
} from "@/data/trainer-program";
import { useStore } from "@/lib/store";
import { buttonClass, cn, Kicker, Panel } from "./ui";

function ExerciseRow({ exercise }: { exercise: TrainerExercise }) {
  const checked = useStore((state) => Boolean(state.trainer.exercises[exercise.id]));
  const toggle = useStore((state) => state.toggleTrainerExercise);
  const weight = weightLabel(exercise.weight);
  const details = [
    prescription(exercise),
    weight ? `Weight: ${weight}` : null,
    exercise.tempo ? `Tempo: ${exercise.tempo}` : null,
    exercise.rest ? `Rest: ${exercise.rest}` : null,
  ].filter(Boolean);

  return (
    <li className={cn("rounded-lg border bg-surface p-3", checked ? "border-sage" : "border-line")}>
      <div className="flex items-start gap-3">
        <button
          type="button"
          role="checkbox"
          aria-checked={checked}
          aria-label={`${exercise.name} done`}
          onClick={() => toggle(exercise.id)}
          className={cn(
            "press mt-0.5 grid size-7 shrink-0 place-items-center rounded-sm border",
            checked ? "border-accent bg-accent text-accent-fg" : "border-line bg-surface-2",
          )}
        >
          {checked ? <Check className="size-4" aria-hidden="true" /> : null}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <p className={cn("font-medium", checked && "text-muted line-through")}>
              {exercise.order}. {exercise.name}
            </p>
            {exercise.category ? (
              <span className="rounded-sm border border-line px-1.5 py-0.5 text-xs text-muted">
                {exercise.category}
              </span>
            ) : null}
          </div>
          <p className="mt-1 text-sm tabular-nums text-fg">{details.join(" · ")}</p>
          {exercise.notes ? <p className="mt-1 text-sm text-muted">{exercise.notes}</p> : null}
          {exercise.videoUrl ? (
            <a
              href={exercise.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex min-h-10 items-center gap-1.5 text-sm font-medium text-sage underline underline-offset-4"
            >
              Watch demo
              <ExternalLink className="size-3.5" aria-hidden="true" />
              <span className="sr-only"> for {exercise.name} (opens YouTube)</span>
            </a>
          ) : null}
        </div>
      </div>
    </li>
  );
}

export function TrainerDayView({ dayId }: { dayId: string }) {
  const ref = findTrainerDay(dayId);
  const trainer = useStore((state) => state.trainer);
  const setDayDone = useStore((state) => state.setTrainerDayDone);
  const toggle = useStore((state) => state.toggleTrainerExercise);

  if (!ref) {
    return (
      <div>
        <h1 className="font-display text-3xl font-medium tracking-tight">Day not found</h1>
        <p className="mt-2 text-muted">That training day is not in My Trainer.</p>
        <Link to="/trainer" className={`${buttonClass("secondary")} mt-4`}>
          Back to My Trainer
        </Link>
      </div>
    );
  }

  const { block, week, day } = ref;
  const done = Boolean(trainer.days[day.id]);
  const checkedCount = day.exercises.filter((exercise) => trainer.exercises[exercise.id]).length;
  const allChecked = checkedCount === day.exercises.length;
  const order = trainerDays();
  const index = order.findIndex((item) => item.day.id === day.id);
  const prev = index > 0 ? order[index - 1] : undefined;
  const next = index >= 0 && index < order.length - 1 ? order[index + 1] : undefined;

  function markDone() {
    // Marking the day done also checks off any exercises still unchecked, so the day reads as finished.
    if (!done) {
      for (const exercise of day.exercises) {
        if (!trainer.exercises[exercise.id]) toggle(exercise.id);
      }
    }
    setDayDone(day.id, !done);
  }

  return (
    <div>
      <Link to="/trainer" className="text-sm text-muted underline underline-offset-4">
        My Trainer
      </Link>
      <div className="mt-3">
        <Kicker>
          {block.title} · Week {week.week}
          {day.location ? ` · ${day.location}` : ""}
        </Kicker>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Day {day.day}</h1>
        <p className="mt-2 text-sm text-muted">
          {day.exercises.length} exercises · {checkedCount} checked
          {done ? " · Day done" : ""}
        </p>
      </div>

      <ol className="mt-5 grid gap-2">
        {day.exercises.map((exercise) => (
          <ExerciseRow key={exercise.id} exercise={exercise} />
        ))}
      </ol>

      <Panel className="mt-5">
        {!done && allChecked ? (
          <p className="mb-3 text-sm text-muted">
            Every exercise is checked. Mark the day done when you finish.
          </p>
        ) : null}
        <button
          type="button"
          className={buttonClass(done ? "secondary" : "primary")}
          onClick={markDone}
        >
          {done ? "Mark day not done" : "Mark day done"}
        </button>
      </Panel>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {prev ? (
          <Link
            to="/trainer/$dayId"
            params={{ dayId: prev.day.id }}
            className={buttonClass("secondary")}
          >
            Previous day
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link
            to="/trainer/$dayId"
            params={{ dayId: next.day.id }}
            className={buttonClass("secondary")}
          >
            Next day
          </Link>
        ) : (
          <Link to="/trainer" className={buttonClass("secondary")}>
            Back to My Trainer
          </Link>
        )}
      </div>

      <p className="mt-8 text-xs text-subtle">
        Follow your trainer's guidance on weight and form. Stop for sharp pain. This is coaching,
        not medical advice.
      </p>
    </div>
  );
}
