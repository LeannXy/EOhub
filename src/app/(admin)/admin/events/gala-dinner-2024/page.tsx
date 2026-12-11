import type { Metadata } from "next";
import EventWorkspace from "@/components/admin/event-workspace";

export const metadata: Metadata = {
  title: "Event Workspace - EOHub Admin",
  description: "Overview, tasks, and event issues for EOHub event operations.",
};

export default function EventWorkspacePage() {
  return <EventWorkspace />;
}
