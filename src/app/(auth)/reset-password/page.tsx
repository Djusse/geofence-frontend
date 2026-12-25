import { PasswordResetForm } from "@/components/auth/PasswordResetForm";

export const metadata = {
  title: "Réinitialisation du mot de passe — Yeofencer",
  description: "Réinitialisez votre mot de passe Yeofencer.",
};

export default function ResetPasswordPage() {
  return <PasswordResetForm />;
}
