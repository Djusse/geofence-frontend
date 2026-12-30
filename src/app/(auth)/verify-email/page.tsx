import { EmailVerificationPanel } from "@/components/auth/EmailVerificationPanel";

export const metadata = {
  title: "Vérification e-mail — Yowfencer",
  description: "Vérifiez votre adresse e-mail pour activer votre compte Yowfencer.",
};

interface VerifyEmailPageProps {
  searchParams: Promise<{ token?: string; email?: string }>;
}

export default async function VerifyEmailPage({
  searchParams,
}: VerifyEmailPageProps) {
  const params = await searchParams;
  return (
    <EmailVerificationPanel
      token={params.token ?? null}
      emailInitial={params.email ?? ""}
    />
  );
}
