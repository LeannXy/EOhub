import type { Metadata } from "next";
import EventPlannerWizard from "@/components/shared/event-planner-wizard";
import SiteLayout from "@/components/site/site-layout";

export const metadata: Metadata = {
  title: "Event Planner",
  description:
    "Susun kebutuhan acara, anggaran, lokasi, dan layanan melalui Event Planner EOHub.",
};

export default function Page() {
  return (
    <SiteLayout activeHref="/planner">
      <main className="bg-canvas">
        <EventPlannerWizard embedded />
      </main>
    </SiteLayout>
  );
}
