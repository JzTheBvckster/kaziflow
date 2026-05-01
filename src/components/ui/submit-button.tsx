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
      className={cn(pending ? "is-pending" : "", className)}
      disabled={disabled || pending}
      type="submit"
      aria-busy={pending}
      {...props}
    >
      {pending ? (
        <>
          <span className="neo-loading-dot" aria-hidden="true" />
          {pendingLabel}
        </>
      ) : (
        children
      )}
    </Button>
  );
}
