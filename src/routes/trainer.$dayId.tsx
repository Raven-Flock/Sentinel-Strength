import { createFileRoute } from "@tanstack/react-router";
import { AppFrame, ClientOnly } from "@/components/shell";
import { TrainerDayView } from "@/components/trainer-day-view";

export const Route = createFileRoute("/trainer/$dayId")({
  component: TrainerDayRoute,
});

function TrainerDayRoute() {
  const { dayId } = Route.useParams();
  return (
    <ClientOnly>
      {() => (
        <AppFrame>
          <TrainerDayView dayId={dayId} />
        </AppFrame>
      )}
    </ClientOnly>
  );
}
