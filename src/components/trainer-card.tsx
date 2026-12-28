import { Link } from "@tanstack/react-router";
import { trainerDays } from "@/data/trainer-program";
import { useStore } from "@/lib/store";
import { buttonClass, Kicker, Panel } from "./ui";

/** Entry point to the "My Trainer" program from the Today screen. */
export function TrainerCard() {
  const trainer = useStore((state) => state.trainer);
  const days = trainerDays();
  const doneCount = days.filter((ref) => trainer.days[ref.day.id]).length;
  const allDaysDone = days.length > 0 && doneCount === days.length;
  const complete = trainer.completedAt != null && allDaysDone;
  const next = days.find((ref) => !trainer.days[ref.day.id]);

  let line: string;
  if (complete) {
    line = "Program complete. New workouts from your trainer bots will be added next.";
  } else if (allDaysDone) {
    line = "Every day is marked done. You can mark the program complete.";
  } else if (next) {
    line = `${doneCount} of ${days.length} days done · Next: ${next.block.title}, Week ${next.week.week}, Day ${next.day.day}`;
  } else {
    line = "The routine your trainer sent you.";
  }

  return (
    <Panel className="mt-4">
      <Kicker>My Trainer</Kicker>
      <h2 className="mt-2 font-display text-2xl font-medium tracking-tight">
        Your trainer's routine
      </h2>
      <p className="mt-1 text-sm text-muted">{line}</p>
      <Link to="/trainer" className={`${buttonClass("secondary")} mt-4`}>
        Open My Trainer
      </Link>
    </Panel>
  );
}
