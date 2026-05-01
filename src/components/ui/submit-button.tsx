"use client";

import { useFormStatus } from "react-dom";

import { Button, type ButtonProps } from "@/src/components/ui/button";
import { cn } from "@/src/lib/utils";

type SubmitButtonProps = ButtonProps & {
  pendingLabel?: string;
};

export function SubmitButton({
  children,
  className,
  disabled,
  pendingLabel = "Saving…",
  ...props
}: SubmitButtonProps) {
  const { pending } = useFormStatus();

  return (
    <Button
      className={cn(pending ? "is-pending transition-all duration-300" : "", className)}
      disabled={disabled || pending}
      type="submit"
      aria-busy={pending}
      {...props}
    >
      {pending ? (
        <span className="flex items-center gap-2 animate-in fade-in zoom-in-95 duration-200">
          <span className="neo-loading-dot" aria-hidden="true" />
          {pendingLabel}
        </span>
      ) : (
        <span className="flex items-center gap-2 animate-in fade-in zoom-in-95 duration-200">
          {children}
        </span>
      )}
    </Button>
  );
}
