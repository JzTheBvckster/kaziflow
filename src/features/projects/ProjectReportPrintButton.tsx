"use client";

import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";

export function ProjectReportPrintButton() {
  return (
    <Button type="button" variant="neutral" onClick={() => window.print()}>
      <NeoIcon name="download" size={18} /> Save as PDF
    </Button>
  );
}
