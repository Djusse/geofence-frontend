import { PasswordResetForm } from "@/components/auth/PasswordResetForm";

export const metadata = {
  title: "Réinitialisation du mot de passe — Yowfencer",
  description: "Réinitialisez votre mot de passe Yowfencer.",
};

export default function ResetPasswordPage() {
  return <PasswordResetForm />;
}
