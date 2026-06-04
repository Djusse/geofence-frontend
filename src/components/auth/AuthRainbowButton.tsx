import { cn } from "@/lib/utils";
import { AUTH_RAINBOW_INNER, AUTH_RAINBOW_RING } from "@/lib/auth-ui";

interface AuthRainbowButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export function AuthRainbowButton({ children, className, ...props }: AuthRainbowButtonProps) {
  return (
    <button type="button" className={cn("w-full", AUTH_RAINBOW_RING, className)} {...props}>
      <span className={AUTH_RAINBOW_INNER}>{children}</span>
    </button>
  );
}
