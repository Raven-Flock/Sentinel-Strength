import { Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { TRAINER_PROGRAM, trainerDays } from "@/data/trainer-program";
import { useStore } from "@/lib/store";
import { buttonClass, cn, Kicker, Meter, Panel } from "./ui";

export function TrainerView() {
  const trainer = useStore((state) => state.trainer);
  const setComplete = useStore((state) => state.setTrainerProgramComplete);
  const days = trainerDays();
  const doneCount = days.filter((ref) => trainer.days[ref.day.id]).length;
  const allDaysDone = days.length > 0 && doneCount === days.length;
  const markedComplete = trainer.completedAt != null;
  const complete = markedComplete && allDaysDone;
  const next = days.find((ref) => !trainer.days[ref.day.id]);

  return (
    <div>
      <Kicker>My Trainer</Kicker>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">
        {TRAINER_PROGRAM.title}
      </h1>
      <p className="mt-2 text-muted">
        The routine your trainer sent you, kept as written. Two parts: a 4-week home block, then the
        8-week block. Each week has two days.
      </p>

      <Panel className="mt-5">
        <Meter value={doneCount} max={days.length} label="Days marked done" />
        {next && !complete ? (
          <Link
            to="/trainer/$dayId"
            params={{ dayId: next.day.id }}
            className={`${buttonClass()} mt-4`}
          >
            {doneCount === 0 ? "Start" : "Continue"}: {next.block.title} · Week {next.week.week} ·
            Day {next.day.day}
          </Link>
        ) : null}
      </Panel>

      {complete ? (
        <Panel className="mt-4 border-sage">
          <Kicker>Program complete</Kicker>
          <p className="mt-2 font-medium">You finished the routine your trainer sent.</p>
          <p className="mt-1 text-sm text-muted">
            New workouts from your trainer bots will be added next. They will show up here as a new
            part of My Trainer.
          </p>
          <button
            type="button"
            className={`${buttonClass("ghost")} mt-2`}
            onClick={() => setComplete(false)}
          >
            Undo program complete
          </button>
        </Panel>
      ) : allDaysDone ? (
        <Panel className="mt-4 border-sage">
          <Kicker>All days done</Kicker>
          <p className="mt-2 text-sm text-muted">
            Every day in this program is marked done. When you are ready, mark the program complete.
          </p>
          <button
            type="button"
            className={`${buttonClass()} mt-4`}
            onClick={() => setComplete(true)}
          >
            Mark program complete
          </button>
        </Panel>
      ) : markedComplete ? (
        <Panel className="mt-4">
          <p className="text-sm text-muted">
            New workouts were added to My Trainer since you marked the program complete. They are
            listed below.
          </p>
        </Panel>
      ) : null}

      {TRAINER_PROGRAM.blocks.map((block) => (
        <section key={block.id} className="mt-8">
          <h2 className="font-display text-2xl font-medium tracking-tight">{block.title}</h2>
          <p className="mt-1 text-sm text-muted">{block.summary}</p>
          <div className="mt-4 grid gap-4">
            {block.weeks.map((week) => (
              <div key={week.week}>
                <h3 className="text-sm font-medium text-muted">Week {week.week}</h3>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {week.days.map((day) => {
                    const done = Boolean(trainer.days[day.id]);
                    const checked = day.exercises.filter(
                      (exercise) => trainer.exercises[exercise.id],
                    ).length;
                    return (
                      <Link
                        key={day.id}
                        to="/trainer/$dayId"
                        params={{ dayId: day.id }}
                        className={cn(
                          "press rounded-lg border bg-surface p-3",
                          done ? "border-sage" : "border-line",
                        )}
                      >
                        <span className="flex items-center justify-between gap-2">
                          <span className="font-medium">Day {day.day}</span>
                          {done ? <Check className="size-4 text-sage" aria-label="Done" /> : null}
                        </span>
                        <span className="mt-1 block text-sm text-muted">
                          {day.exercises.length} exercises
                          {checked > 0 && !done ? ` · ${checked} checked` : ""}
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}

      <p className="mt-8 text-xs text-subtle">
        Follow your trainer's guidance on weight and form. Stop for sharp pain. This is coaching,
        not medical advice. Progress stays on this phone.
      </p>
    </div>
  );
}
