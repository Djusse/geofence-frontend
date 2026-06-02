import { PasswordResetForm } from "@/components/auth/PasswordResetForm";

export const metadata = {
  title: "Réinitialisation du mot de passe — Geofence",
  description: "Réinitialisez votre mot de passe Geofence.",
};

export default function ResetPasswordPage() {
  return <PasswordResetForm />;
}
