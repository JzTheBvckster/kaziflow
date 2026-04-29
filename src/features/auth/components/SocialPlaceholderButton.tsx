"use client";

import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/src/components/ui/button";
import { showProductionPlaceholder } from "@/src/components/production-placeholder";
import { createClient } from "@/src/lib/supabase/client";

type SocialPlaceholderButtonProps = {
  provider: "Google" | "GitHub";
  icon: string;
};

export function SocialPlaceholderButton({
  provider,
  icon,
}: SocialPlaceholderButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    if (provider !== "Google") {
      showProductionPlaceholder();
      return;
    }

    setIsLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=/`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      setIsLoading(false);
      toast(error.message);
    }
  }

  return (
    <Button
      className="auth-social-button"
      type="button"
      variant="neutral"
      onClick={handleClick}
      disabled={isLoading}
    >
      <Image
        className={
          provider === "Google"
            ? "auth-social-icon auth-social-icon-google"
            : "auth-social-icon"
        }
        src={icon}
        alt=""
        width={48}
        height={48}
        aria-hidden="true"
      />
      <span>{isLoading ? "Redirecting..." : provider}</span>
    </Button>
  );
}
