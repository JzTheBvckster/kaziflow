"use client";

import Image from "next/image";
import { useState } from "react";

import { Button } from "@/src/components/ui/button";
import { showProductionPlaceholder } from "@/src/components/production-placeholder";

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
    window.location.assign("/auth/google");
  }

  return (
    <div className="auth-social-button-wrap">
      {provider === "Google" ? (
        <span className="auth-social-burst">Now available</span>
      ) : null}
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
    </div>
  );
}
