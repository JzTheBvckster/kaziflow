import Image from "next/image";

import { cn } from "@/src/lib/utils";

const iconPaths = {
  add: "/icons/neubrutalism/add.svg",
  analytics: "/icons/neubrutalism/analytics.svg",
  apps: "/icons/neubrutalism/apps.svg",
  attention: "/icons/neubrutalism/attention.svg",
  basket: "/icons/neubrutalism/basket.svg",
  bookmark: "/icons/neubrutalism/bookmark.svg",
  check: "/icons/neubrutalism/check.svg",
  close: "/icons/neubrutalism/close.svg",
  creditCard: "/icons/neubrutalism/credit-card.svg",
  delete: "/icons/neubrutalism/delete.svg",
  downArrow: "/icons/neubrutalism/down-arrow.svg",
  download: "/icons/neubrutalism/download.svg",
  exit: "/icons/neubrutalism/exit.svg",
  filters: "/icons/neubrutalism/filters.svg",
  folder: "/icons/neubrutalism/folder.svg",
  hashtag: "/icons/neubrutalism/hashtag.svg",
  info: "/icons/neubrutalism/info.svg",
  layout: "/icons/neubrutalism/layout.svg",
  leftArrow: "/icons/neubrutalism/left-arrow.svg",
  letterA: "/icons/neubrutalism/letter-a.svg",
  letterK: "/icons/neubrutalism/letter-k.svg",
  mail: "/icons/neubrutalism/mail.svg",
  menu: "/icons/neubrutalism/menu.svg",
  message: "/icons/neubrutalism/message.svg",
  pieChart: "/icons/neubrutalism/pie-chart.svg",
  right: "/icons/neubrutalism/right.svg",
  time: "/icons/neubrutalism/time.svg",
  upload: "/icons/neubrutalism/upload.svg",
} as const;

export type NeoIconName = keyof typeof iconPaths;

type NeoIconProps = {
  name: NeoIconName;
  className?: string;
  size?: number;
};

export function NeoIcon({ name, className, size = 24 }: NeoIconProps) {
  return (
    <Image
      className={cn("neo-color-icon", className)}
      src={iconPaths[name]}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
    />
  );
}
