import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ValidationFeedbackProps {
  message?: string;
  id?: string;
  className?: string;
}

/** Inline validation message for form fields — Requirements 16.2 */
export function ValidationFeedback({
  message,
  id,
  className,
}: ValidationFeedbackProps) {
  if (!message) return null;

  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex items-center gap-1.5 text-xs text-destructive mt-1",
        className
      )}
    >
      <AlertCircle className="size-3.5 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

interface FieldHintProps {
  children: React.ReactNode;
  className?: string;
}

export function FieldHint({ children, className }: FieldHintProps) {
  return (
    <p className={cn("text-xs text-muted-foreground mt-1", className)}>
      {children}
    </p>
  );
}
