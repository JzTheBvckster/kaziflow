"use client";

import Image from "next/image";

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
  return (
    <Button
      className="auth-social-button"
      type="button"
      variant="neutral"
      onClick={showProductionPlaceholder}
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
      <span>{provider}</span>
    </Button>
  );
}
