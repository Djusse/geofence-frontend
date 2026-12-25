import { AlertList } from "@/components/alerts/AlertList";

export const metadata = {
  title: "Alertes — Yeofencer",
  description: "Centre de gestion des alertes de surveillance.",
};

export default function AlertsPage() {
  return <AlertList />;
}
