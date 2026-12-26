import { RegisterForm } from "@/components/auth/RegisterForm";

export const metadata = {
  title: "Créer un compte — Yowfencer",
  description: "Créez votre compte Yowfencer pour commencer à surveiller vos objets.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
