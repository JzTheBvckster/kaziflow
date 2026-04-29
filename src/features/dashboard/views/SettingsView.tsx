"use client";

import { useForm } from "react-hook-form";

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
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/src/components/ui/form";
import { Input } from "@/src/components/ui/input";
import { Switch } from "@/src/components/ui/switch";
import { Textarea } from "@/src/components/ui/textarea";

import { useTheme } from "@/src/features/dashboard/theme";

type SettingsValues = {
  workspaceName: string;
  notes: string;
  summaryEmail: boolean;
};

export default function SettingsView() {
  const { isDark, setTheme, toggleTheme, palette, palettes, setPalette } = useTheme();
  const form = useForm<SettingsValues>({
    defaultValues: {
      workspaceName: "KaziFlow HQ",
      notes:
        "Ship focused work, keep handoffs visible, and unblock people fast.",
      summaryEmail: true,
    },
  });

  return (
    <>
      <section className="neo-hero">
        <div>
          <Badge className="mb-4">Workspace control</Badge>
          <h1>Settings</h1>
          <p>
            Adjust the workspace identity, theme preference, and daily summary
            cadence.
          </p>
        </div>
        <div className="neo-hero-actions">
          <Button variant="neutral" onClick={showProductionPlaceholder}>
            <NeoIcon name="close" size={20} /> Reset defaults
          </Button>
          <Button onClick={showProductionPlaceholder}>
            <NeoIcon name="upload" size={20} /> Share settings
          </Button>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Workspace settings</h2>
            <p className="neo-section-subtitle">
              Preferences that surface across shared work surfaces.
            </p>
          </div>
        </div>
        <div className="neo-grid">
          <Card className="neo-panel-large">
            <CardHeader>
              <CardTitle>Workspace preferences</CardTitle>
              <CardDescription>
                Update summary details and daily digest preferences.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...form}>
                <form
                  className="grid gap-5"
                  onSubmit={form.handleSubmit(showProductionPlaceholder)}
                >
                  <FormField
                    control={form.control}
                    name="workspaceName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Workspace name</FormLabel>
                        <FormControl>
                          <Input {...field} />
                        </FormControl>
                        <FormDescription>
                          This appears across shared work surfaces.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Operating note</FormLabel>
                        <FormControl>
                          <Textarea {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="summaryEmail"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-base border-2 border-border bg-secondary-background p-4">
                        <div>
                          <FormLabel>Daily summary email</FormLabel>
                          <FormDescription>
                            Send one digest at the end of each day.
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <div className="flex flex-col gap-3 rounded-base border-2 border-border bg-main p-4 text-main-foreground sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-heading">Dark mode</p>
                      <p className="text-sm">Toggle the whole app theme.</p>
                    </div>
                    <Switch
                      checked={isDark}
                      onCheckedChange={(checked) =>
                        setTheme(checked ? "dark" : "light")
                      }
                    />
                  </div>
                  <Button type="submit">
                    <NeoIcon name="check" size={20} /> Save settings
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Theme preview</CardTitle>
              <CardDescription>
                Current mode: {isDark ? "dark" : "light"}.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-3">
              <Button onClick={toggleTheme}>
                {isDark ? "Switch to light" : "Switch to dark"}
              </Button>
              <Button variant="neutral" onClick={showProductionPlaceholder}>
                View color tokens
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="neo-section">
        <div className="neo-section-header">
          <div>
            <h2 className="neo-section-title">Theme palette</h2>
            <p className="neo-section-subtitle">
              Choose the visual tone for your workspace.
            </p>
          </div>
        </div>
        <div className="neo-palette-grid">
          {palettes.map((option) => (
            <button
              key={option.id}
              type="button"
              className={
                option.id === palette
                  ? "neo-palette-card is-active"
                  : "neo-palette-card"
              }
              onClick={() => setPalette(option.id)}
              aria-pressed={option.id === palette}
            >
              <div className="neo-palette-header">
                <span className="neo-palette-title">{option.label}</span>
                {option.id === palette ? <Badge>Active</Badge> : null}
              </div>
              <p className="neo-palette-desc">{option.description}</p>
              <div className="neo-palette-swatches">
                {option.swatches.map((swatch) => (
                  <span
                    key={swatch}
                    className="neo-palette-swatch"
                    style={{ backgroundColor: swatch }}
                  />
                ))}
              </div>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}
