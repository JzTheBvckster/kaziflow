"use client";

import { useEffect } from "react";
import { Button } from "@/src/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import { NeoIcon } from "@/src/components/ui/neo-icon";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service (e.g. Sentry)
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Alert variant="default" className="border-danger/50 bg-danger/10">
          <NeoIcon name="attention" size={24} className="text-danger" />
          <AlertTitle className="text-danger">Something went wrong!</AlertTitle>
          <AlertDescription className="mt-2">
            An unexpected error occurred while loading this page. Our team has been notified.
            <div className="mt-4 flex gap-2">
              <Button onClick={() => reset()} variant="default">
                Try again
              </Button>
              <Button onClick={() => window.location.href = '/'} variant="neutral">
                Return home
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    </div>
  );
}
