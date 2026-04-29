"use client";

import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/src/components/ui/accordion";
import { Avatar, AvatarFallback } from "@/src/components/ui/avatar";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import { showProductionPlaceholder } from "@/src/components/production-placeholder";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/src/components/ui/collapsible";
import { Progress } from "@/src/components/ui/progress";
import { Skeleton } from "@/src/components/ui/skeleton";

import { teamMembers, teamSignals } from "@/src/features/dashboard/data";

function getInitials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export default function TeamView() {
  const [panelOpen, setPanelOpen] = useState(true);

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">People and presence</Badge>
          <h1>Team</h1>
          <p>Stay ahead of the handoffs, ownership, and team health signals.</p>
        </div>
        <div className="neo-hero-actions">
          <Button onClick={showProductionPlaceholder}>
            <NeoIcon name="message" size={20} /> Message team
          </Button>
          <Button variant="neutral" onClick={showProductionPlaceholder}>
            <NeoIcon name="add" size={20} /> Invite member
          </Button>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Team pulse</h2>
            <p className="neo-section-subtitle">
              Signal cards that highlight handoffs and coverage.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          {teamSignals.map((signal) => (
            <Card key={signal.label}>
              <CardHeader>
                <CardTitle>{signal.label}</CardTitle>
                <CardDescription>{signal.detail}</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="neo-stat-value">{signal.value}</p>
              </CardContent>
            </Card>
          ))}
          <Card>
            <CardHeader>
              <CardTitle>Capacity meter</CardTitle>
              <CardDescription>
                Live read on workload across teams.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Progress value={72} className="mt-2" />
              <p className="mt-3 text-sm">72% of planned work assigned.</p>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Active members</h2>
            <p className="neo-section-subtitle">
              Roles and focus areas for today.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          {teamMembers.map((member) => (
            <Card key={member.name}>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{getInitials(member.name)}</AvatarFallback>
                  </Avatar>
                  <div>
                    <div>{member.name}</div>
                    <p className="text-sm text-foreground/70">{member.role}</p>
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="grid gap-2">
                <Badge>{member.status}</Badge>
                <p className="text-sm">Focus: {member.focus}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Notes and alerts</h2>
            <p className="neo-section-subtitle">
              Brief updates to keep leadership aligned.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Team notes</CardTitle>
              <CardDescription>
                Accordion and collapsible surfaces.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Accordion type="single" collapsible>
                <AccordionItem value="handoffs">
                  <AccordionTrigger>Handoffs</AccordionTrigger>
                  <AccordionContent>
                    Two finance handoffs need reviewer assignment.
                  </AccordionContent>
                </AccordionItem>
                <AccordionItem value="risks">
                  <AccordionTrigger>Risks</AccordionTrigger>
                  <AccordionContent>
                    Inventory sync is waiting on a database role check.
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
              <Collapsible open={panelOpen} onOpenChange={setPanelOpen}>
                <CollapsibleTrigger asChild>
                  <Button variant="neutral">Toggle system panel</Button>
                </CollapsibleTrigger>
                <CollapsibleContent className="mt-3 rounded-base border-2 border-border bg-secondary-background p-4">
                  <div className="mb-3 flex items-center gap-2 font-heading">
                    <NeoIcon name="attention" size={20} /> Notification preview
                  </div>
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-2 h-4 w-1/2" />
                </CollapsibleContent>
              </Collapsible>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Message queue</CardTitle>
              <CardDescription>
                Quick replies waiting for action.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              {[
                "Approve new vendor",
                "Confirm Friday coverage",
                "Share sprint recap",
              ].map((message) => (
                <div
                  key={message}
                  className="flex flex-col items-stretch gap-3 rounded-base border-2 border-border bg-secondary-background p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <span className="text-sm">{message}</span>
                  <Button
                    size="sm"
                    variant="neutral"
                    className="sm:w-auto"
                    onClick={showProductionPlaceholder}
                  >
                    <NeoIcon name="message" size={18} /> Reply
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
