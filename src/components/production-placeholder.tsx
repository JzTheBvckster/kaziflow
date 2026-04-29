"use client";

import { toast } from "sonner";
import type { ButtonHTMLAttributes } from "react";

import { NeoIcon } from "@/src/components/ui/neo-icon";

export const productionPlaceholderMessage = "Still in production";

export function showProductionPlaceholder() {
  toast(productionPlaceholderMessage);
}

type ProductionActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export function ProductionActionButton({
  children,
  onClick,
  type = "button",
  ...props
}: ProductionActionButtonProps) {
  return (
    <button
      type={type}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          showProductionPlaceholder();
        }
      }}
      {...props}
    >
      {children}
    </button>
  );
}

type ProductionPlaceholderProps = {
  title?: string;
  description?: string;
};

export function ProductionPlaceholder({
  title = productionPlaceholderMessage,
  description = "This workflow is designed in the interface, but the backend connection is not live yet.",
}: ProductionPlaceholderProps) {
  return (
    <div className="production-placeholder" role="status">
      <NeoIcon name="attention" size={28} />
      <div>
        <p className="production-placeholder-title">{title}</p>
        <p className="production-placeholder-desc">{description}</p>
      </div>
    </div>
  );
}
