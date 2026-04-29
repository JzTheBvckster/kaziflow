"use client";

import { useState } from "react";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import { toast } from "sonner";

import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { Calendar } from "@/src/components/ui/calendar";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/src/components/ui/carousel";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/src/components/ui/chart";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/src/components/ui/command";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/src/components/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/src/components/ui/dialog";
import { Input } from "@/src/components/ui/input";
import { Label } from "@/src/components/ui/label";
import { Progress } from "@/src/components/ui/progress";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/src/components/ui/resizable";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/src/components/ui/sheet";
import { Textarea } from "@/src/components/ui/textarea";

import {
  chartConfig,
  chartData,
  projectOptions,
  stats,
} from "@/src/features/dashboard/data";
import { useIsMobile } from "@/src/hooks/use-mobile";

export default function DashboardHome() {
  const isMobile = useIsMobile();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(
    new Date(),
  );

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">Operations overview</Badge>
          <h1>Today&apos;s work, owners, and blockers.</h1>
          <p>
            A focused cockpit for planning, shipping, and unblocking. The
            dashboard highlights delivery pressure, upcoming work, and lanes
            that need attention.
          </p>
        </div>
        <div className="neo-hero-actions">
          <Dialog>
            <DialogTrigger asChild>
              <Button>
                <NeoIcon name="add" size={20} /> New sprint
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create sprint</DialogTitle>
                <DialogDescription>
                  Capture a focused work packet for the team.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4">
                <Label htmlFor="sprint-name">Sprint name</Label>
                <Input id="sprint-name" placeholder="May launch board" />
                <Label htmlFor="sprint-note">Kickoff note</Label>
                <Textarea
                  id="sprint-note"
                  placeholder="What needs attention first?"
                />
              </div>
              <DialogFooter>
                <Button onClick={() => toast("Sprint draft saved")}>
                  Save draft
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="neutral">
                <NeoIcon name="menu" size={20} /> Quick scan
              </Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Quick scan</SheetTitle>
                <SheetDescription>
                  Search actions without leaving the board.
                </SheetDescription>
              </SheetHeader>
              <Command className="mt-4">
                <CommandInput placeholder="Search workspace..." />
                <CommandList>
                  <CommandEmpty>No command found.</CommandEmpty>
                  <CommandGroup heading="Actions">
                    <CommandItem onSelect={() => toast("Task created")}>
                      Create task
                    </CommandItem>
                    <CommandItem onSelect={() => toast("Team opened")}>
                      Open team
                    </CommandItem>
                    <CommandItem onSelect={() => toast("Settings opened")}>
                      Open settings
                    </CommandItem>
                  </CommandGroup>
                </CommandList>
              </Command>
            </SheetContent>
          </Sheet>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Today at a glance</h2>
            <p className="neo-section-subtitle">
              Skim the most important numbers before you dive deeper.
            </p>
          </div>
          <Badge>Live now</Badge>
        </div>
        <div className="neo-stats">
          {stats.map(({ label, value, detail, icon }) => (
            <Card key={label}>
              <CardHeader>
                <CardTitle>{label}</CardTitle>
                <CardAction>
                  <NeoIcon name={icon} size={28} />
                </CardAction>
              </CardHeader>
              <CardContent>
                <p className="neo-stat-value">{value}</p>
                <p className="text-sm">{detail}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Delivery pulse</h2>
            <p className="neo-section-subtitle">
              Completed work against blocked items across the week.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card className="neo-panel-large">
            <CardHeader>
              <CardTitle>Weekly output</CardTitle>
              <CardDescription>
                Track output and blockers day by day.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[280px] w-full">
                <BarChart data={chartData}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="done" fill="var(--color-done)" radius={6} />
                  <Bar
                    dataKey="blocked"
                    fill="var(--color-blocked)"
                    radius={6}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Focus date</CardTitle>
              <CardDescription>
                Pick the day for the next standup.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                className="mx-auto w-full max-w-[20rem] rounded-base border-2 border-border"
              />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Work lanes</h2>
            <p className="neo-section-subtitle">
              Quickly scan the day plan and what is next in line.
            </p>
          </div>
        </div>
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <Card>
              <CardHeader>
                <CardTitle>Today and next</CardTitle>
                <CardDescription>Right click for work actions.</CardDescription>
              </CardHeader>
              <CardContent>
                <ResizablePanelGroup
                  orientation={isMobile ? "vertical" : "horizontal"}
                  className="min-h-[220px] rounded-base border-2 border-border"
                >
                  <ResizablePanel defaultSize={55} className="p-4">
                    <p className="font-heading">Today</p>
                    <Progress value={68} className="mt-4" />
                    <p className="mt-4 text-sm">
                      3 priority tasks are ready for owner review.
                    </p>
                  </ResizablePanel>
                  <ResizableHandle withHandle />
                  <ResizablePanel defaultSize={45} className="p-4">
                    <p className="font-heading">Next</p>
                    <ul className="mt-4 grid gap-2 text-sm">
                      <li>QA mobile invites</li>
                      <li>Approve vendor changes</li>
                      <li>Publish support macros</li>
                    </ul>
                  </ResizablePanel>
                </ResizablePanelGroup>
              </CardContent>
            </Card>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem onClick={() => toast("Owner assigned")}>
              Assign owner
            </ContextMenuItem>
            <ContextMenuItem onClick={() => toast("Blocker escalated")}>
              Escalate blocker
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Project lanes</h2>
            <p className="neo-section-subtitle">
              The most active launch cards for the week.
            </p>
          </div>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Launch cards</CardTitle>
            <CardDescription>
              Carousel for the nearest project lanes.
            </CardDescription>
          </CardHeader>
          <CardContent className="px-4 sm:px-12">
            <Carousel>
              <CarouselContent>
                {projectOptions.map((project) => (
                  <CarouselItem key={project.value}>
                    <div className="neo-slide">
                      <Badge>{project.label}</Badge>
                      <p>
                        Owner review, QA gate, and release notes are grouped
                        here.
                      </p>
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </Carousel>
          </CardContent>
        </Card>
      </section>
    </>
  );
}
