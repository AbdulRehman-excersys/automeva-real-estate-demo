"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { PageHeader, Panel, PanelHeader } from "@/components/ui/panel";
import { Switch } from "@/components/ui/switch";
import { useDemoStore } from "@/store/demo-store";

const schema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, "Enter the business name.")
    .max(60, "Use 60 characters or fewer."),
  assistantName: z
    .string()
    .trim()
    .min(2, "Enter a name for the assistant.")
    .max(30, "Use 30 characters or fewer."),
  assistantSignature: z
    .string()
    .trim()
    .min(2, "Enter a sign-off.")
    .max(80, "Use 80 characters or fewer."),
  followUpDays: z.number().int().min(1).max(14),
  commissionRate: z
    .number({ error: "Enter a percentage." })
    .min(0, "Use 0 or more.")
    .max(100, "Use 100 or less."),
});

export function SettingsView() {
  const db = useDemoStore((s) => s.db);
  const updateSettings = useDemoStore((s) => s.updateSettings);
  const setAgentActive = useDemoStore((s) => s.setAgentActive);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm({ resolver: zodResolver(schema), values: db.settings });
  const activeCount = db.agents.filter((a) => a.active).length;

  return (
    <>
      <PageHeader
        title="Settings"
        description="Tailor the demo to the business you are presenting to."
      />
      <div className="grid items-start gap-4 xl:grid-cols-2">
        <Panel>
          <PanelHeader
            title="Business and assistant"
            description="Used in messages sent from now on"
          />
          <form
            noValidate
            className="space-y-3 p-4"
            onSubmit={handleSubmit((values) => {
              updateSettings(values);
              reset(values);
              toast.success("Settings saved");
            })}
          >
            <Field label="Business name" error={errors.businessName?.message}>
              <Input {...register("businessName")} />
            </Field>
            <Field label="Assistant name" error={errors.assistantName?.message}>
              <Input {...register("assistantName")} />
            </Field>
            <Field
              label="Message sign-off"
              error={errors.assistantSignature?.message}
              hint="Used on follow-ups for unassigned leads."
            >
              <Input {...register("assistantSignature")} />
            </Field>
            <Field label="Follow up after" error={errors.followUpDays?.message}>
              <Select {...register("followUpDays", { setValueAs: Number })}>
                {[1, 2, 3, 5, 7, 14].map((d) => (
                  <option key={d} value={d}>
                    {d === 1 ? "1 day" : `${d} days`}
                  </option>
                ))}
              </Select>
            </Field>
            <Field
              label="Default sales commission (%)"
              error={errors.commissionRate?.message}
              hint="Pre-fills new offers. You can change it on each deal."
            >
              <Input
                type="number"
                min="0"
                max="100"
                step="any"
                {...register("commissionRate", { valueAsNumber: true })}
              />
            </Field>
            <Button type="submit" variant="primary" disabled={!isDirty}>
              Save settings
            </Button>
          </form>
        </Panel>

        <div className="space-y-4">
          <Panel>
            <PanelHeader
              title="Agents"
              description="Inactive agents are not offered for new assignments"
            />
            <ul className="divide-line divide-y">
              {db.agents.map((a) => (
                <li key={a.id} className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={a.name} />
                  <div className="min-w-0 flex-1">
                    <p className="font-bold">{a.name}</p>
                    <p className="text-muted truncate text-[13px]">
                      {a.title}, {a.email}
                    </p>
                  </div>
                  <Switch
                    label={`${a.name} is active`}
                    checked={a.active}
                    onCheckedChange={(on) => {
                      if (!on && activeCount === 1) {
                        toast.error("Keep at least one agent active.");
                        return;
                      }
                      setAgentActive(a.id, on);
                      toast.success(`${a.name} set to ${on ? "active" : "inactive"}`);
                    }}
                  />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <PanelHeader title="Notifications" description="On-screen alerts in this demo" />
            <ul className="divide-line divide-y">
              {(
                [
                  ["notifyQualified", "Alert me when a lead qualifies"],
                  ["notifyBooked", "Alert me when a viewing is booked"],
                ] as const
              ).map(([key, label]) => (
                <li key={key} className="flex items-center justify-between gap-3 px-4 py-3">
                  <span>{label}</span>
                  <Switch
                    label={label}
                    checked={db.settings[key]}
                    onCheckedChange={(on) => updateSettings({ [key]: on })}
                  />
                </li>
              ))}
            </ul>
          </Panel>
          <Panel>
            <PanelHeader title="Viewing rules" />
            <div className="flex items-center justify-between gap-3 px-4 py-3">
              <span>
                Require a signed buyer agreement before a sale viewing
                <span className="text-muted block text-[13px]">
                  Many US agencies need this. Off by default in this demo.
                </span>
              </span>
              <Switch
                label="Require a signed buyer agreement before a sale viewing"
                checked={db.settings.requireAgreement}
                onCheckedChange={(on) => updateSettings({ requireAgreement: on })}
              />
            </div>
          </Panel>
          <Panel>
            <PanelHeader title="Workflow preferences" />
            <p className="p-4">
              Turn individual workflows on or off in the{" "}
              <Link href="/automations" className="text-brand font-bold hover:underline">
                Automation center
              </Link>
              .
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
