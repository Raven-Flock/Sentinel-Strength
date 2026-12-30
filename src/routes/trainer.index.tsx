import { createFileRoute } from "@tanstack/react-router";
import { AppFrame, ClientOnly } from "@/components/shell";
import { TrainerView } from "@/components/trainer-view";

export const Route = createFileRoute("/trainer/")({
  component: TrainerRoute,
});

function TrainerRoute() {
  return (
    <ClientOnly>
      {() => (
        <AppFrame>
          <TrainerView />
        </AppFrame>
      )}
    </ClientOnly>
  );
}
