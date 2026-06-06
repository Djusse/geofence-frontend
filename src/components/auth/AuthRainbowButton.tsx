import { cn } from "@/lib/utils";
import { AUTH_CTA } from "@/lib/auth-ui";

interface AuthRainbowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function AuthRainbowButton({ children, className, ...props }: AuthRainbowButtonProps) {
  return (
    <button type="button" className={cn(AUTH_CTA, className)} {...props}>
      {children}
    </button>
  );
}
