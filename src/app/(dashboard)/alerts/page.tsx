import { AlertList } from "@/components/alerts/AlertList";
import { Container } from "@/components/layout/Container";

export const metadata = {
  title: "Alertes — Geofence",
  description: "Centre de gestion des alertes de surveillance.",
};

export default function AlertsPage() {
  return (
    <Container variant="narrow">
      <AlertList />
    </Container>
  );
}
