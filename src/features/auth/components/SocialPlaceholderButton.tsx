"use client";

import Image from "next/image";
import { useState } from "react";

import { Button } from "@/src/components/ui/button";

type SocialAuthButtonProps = {
  provider: "Google" | "GitHub";
  icon: string;
};

const providerRoutes: Record<SocialAuthButtonProps["provider"], string> = {
  Google: "/auth/google",
  GitHub: "/auth/github",
};

export function SocialAuthButton({
  provider,
  icon,
}: SocialAuthButtonProps) {
  const [isLoading, setIsLoading] = useState(false);

  async function handleClick() {
    setIsLoading(true);
    window.location.assign(providerRoutes[provider]);
  }

  return (
    <div className="auth-social-button-wrap">
      <span className="auth-social-burst">Now available</span>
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
