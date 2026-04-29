"use client";

import { useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";

import { Alert, AlertDescription, AlertTitle } from "@/src/components/ui/alert";
import {
  ProductionPlaceholder,
  showProductionPlaceholder,
} from "@/src/components/production-placeholder";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/src/components/ui/alert-dialog";
import { Badge } from "@/src/components/ui/badge";
import { Button } from "@/src/components/ui/button";
import { NeoIcon } from "@/src/components/ui/neo-icon";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/src/components/ui/card";
import { Checkbox } from "@/src/components/ui/checkbox";
import { Combobox } from "@/src/components/ui/combobox";
import { DataTable } from "@/src/components/ui/data-table";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/src/components/ui/drawer";
import { Label } from "@/src/components/ui/label";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/src/components/ui/pagination";
import { RadioGroup, RadioGroupItem } from "@/src/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/src/components/ui/select";
import { Slider } from "@/src/components/ui/slider";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/src/components/ui/table";

import type { WorkRow } from "@/src/features/dashboard/data";
import { projectOptions, workRows } from "@/src/features/dashboard/data";

const columns: ColumnDef<WorkRow>[] = [
  {
    accessorKey: "task",
    header: "Task",
    cell: ({ row }) => (
      <span className="font-heading">{row.getValue("task")}</span>
    ),
  },
  { accessorKey: "owner", header: "Owner" },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => <Badge>{row.getValue("status")}</Badge>,
  },
  {
    accessorKey: "priority",
    header: "Priority",
    cell: ({ row }) => (
      <Badge
        className={row.getValue("priority") === "High" ? "bg-danger" : ""}
      >
        {row.getValue("priority")}
      </Badge>
    ),
  },
];

export default function ProjectsView() {
  const [selectedProject, setSelectedProject] = useState("operations");
  const [capacity, setCapacity] = useState([72]);

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">Project control</Badge>
          <h1>Projects</h1>
          <p>
            Filter by lane, review approvals, and track the tasks waiting on
            owners.
          </p>
        </div>
        <div className="neo-hero-actions">
          <Button onClick={showProductionPlaceholder}>
            <NeoIcon name="add" size={20} /> New project
          </Button>
          <Button variant="neutral" onClick={showProductionPlaceholder}>
            <NeoIcon name="download" size={20} /> Export status
          </Button>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Filters</h2>
            <p className="neo-section-subtitle">
              Narrow the queue before you dive into details.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Project scope</CardTitle>
              <CardDescription>Pick the lane and timeline.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Combobox
                options={projectOptions}
                value={selectedProject}
                onValueChange={setSelectedProject}
                placeholder="Choose project"
              />
              <Select defaultValue="this-week">
                <SelectTrigger>
                  <SelectValue placeholder="Timeline" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="this-week">This week</SelectItem>
                  <SelectItem value="month">This month</SelectItem>
                </SelectContent>
              </Select>
              <RadioGroup defaultValue="balanced" className="grid gap-2">
                <Label className="flex items-center gap-2">
                  <RadioGroupItem value="fast" /> Fast lane
                </Label>
                <Label className="flex items-center gap-2">
                  <RadioGroupItem value="balanced" /> Balanced
                </Label>
                <Label className="flex items-center gap-2">
                  <RadioGroupItem value="deep" /> Deep work
                </Label>
              </RadioGroup>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Capacity target</CardTitle>
              <CardDescription>
                Set the team load before it caps out.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <Label>Target: {capacity[0]}%</Label>
              <Slider
                value={capacity}
                onValueChange={setCapacity}
                max={100}
                step={1}
              />
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Work queue</h2>
            <p className="neo-section-subtitle">
              Filter, sort, and paginate the tasks that need attention.
            </p>
          </div>
        </div>
        <Alert>
          <NeoIcon name="attention" size={24} />
          <AlertTitle>Review focus</AlertTitle>
          <AlertDescription>
            Two high-priority items are waiting for approval.
          </AlertDescription>
        </Alert>
        <Card>
          <CardHeader>
            <CardTitle>Task table</CardTitle>
            <CardDescription>
              Filter, sort, paginate, and choose visible columns.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              columns={columns}
              data={workRows}
              filterColumn="task"
              filterPlaceholder="Filter tasks..."
            />
          </CardContent>
          <CardFooter className="overflow-x-auto">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(event) => {
                      event.preventDefault();
                      showProductionPlaceholder();
                    }}
                  />
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink
                    href="#"
                    isActive
                    onClick={(event) => {
                      event.preventDefault();
                      showProductionPlaceholder();
                    }}
                  >
                    1
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationLink
                    href="#"
                    onClick={(event) => {
                      event.preventDefault();
                      showProductionPlaceholder();
                    }}
                  >
                    2
                  </PaginationLink>
                </PaginationItem>
                <PaginationItem>
                  <PaginationEllipsis />
                </PaginationItem>
                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(event) => {
                      event.preventDefault();
                      showProductionPlaceholder();
                    }}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </CardFooter>
        </Card>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Approvals</h2>
            <p className="neo-section-subtitle">
              Confirm the launch gates and handoff checklist.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card>
            <CardHeader>
              <CardTitle>Release approvals</CardTitle>
              <CardDescription>
                Confirmation flow for critical changes.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button variant="neutral">
                    <NeoIcon name="check" size={20} /> Approve release
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Approve this release?</AlertDialogTitle>
                    <AlertDialogDescription>
                      The team will see the launch lane as ready after approval.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={showProductionPlaceholder}>
                      Approve
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Drawer>
                <DrawerTrigger asChild>
                  <Button>
                    <NeoIcon name="bookmark" size={20} /> Open checklist
                  </Button>
                </DrawerTrigger>
                <DrawerContent>
                  <DrawerHeader>
                    <DrawerTitle>Launch checklist</DrawerTitle>
                    <DrawerDescription>
                      Confirm the handoff requirements.
                    </DrawerDescription>
                  </DrawerHeader>
                  <div className="mx-auto grid w-full max-w-lg gap-3 p-4">
                    <ProductionPlaceholder description="Checklist persistence and release approval history are not connected yet." />
                    {["QA passed", "Owner assigned", "Notes published"].map(
                      (item) => (
                        <Label key={item} className="flex items-center gap-3">
                          <Checkbox disabled /> {item}
                        </Label>
                      ),
                    )}
                  </div>
                  <DrawerFooter>
                    <Button onClick={showProductionPlaceholder}>
                      Save checklist
                    </Button>
                  </DrawerFooter>
                </DrawerContent>
              </Drawer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Review lanes</CardTitle>
              <CardDescription>
                Compact view of the active project lanes.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Lane</TableHead>
                    <TableHead>Lead</TableHead>
                    <TableHead>State</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {["Design", "Auth", "Reports"].map((lane, index) => (
                    <TableRow key={lane}>
                      <TableCell>{lane}</TableCell>
                      <TableCell>{["Maya", "Leo", "Noor"][index]}</TableCell>
                      <TableCell>
                        <Badge>{index === 1 ? "Review" : "Live"}</Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
