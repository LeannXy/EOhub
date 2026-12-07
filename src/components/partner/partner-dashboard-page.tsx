import PartnerWorkspace from "./partner-workspace";
import type { PartnerSectionId } from "./partner-sections";

export default function PartnerDashboardPage({
  activeSection,
}: {
  activeSection: "overview" | PartnerSectionId;
}) {
  return <PartnerWorkspace activeSection={activeSection} />;
}
