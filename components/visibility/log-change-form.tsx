"use client";

import { useState, useTransition } from "react";

import { logInterventionAction } from "@/app/actions/visibility";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { LogChangeCopy } from "@/lib/i18n/visibility-content";
import { cn } from "@/lib/utils";

/** Labels come from the copy, in the panel language. */
const KINDS = [
  { value: "record_update" },
  { value: "site_change" },
  { value: "guide_entry" },
  { value: "social_post" },
  { value: "review_reply" },
  { value: "other" },
] as const;

const SURFACES = [
  { value: "google" },
  { value: "site" },
  { value: "instagram" },
  { value: "facebook" },
  { value: "guide" },
  { value: "other" },
] as const;

const DEFAULT_SURFACE: Record<(typeof KINDS)[number]["value"], (typeof SURFACES)[number]["value"]> = {
  record_update: "google",
  site_change: "site",
  guide_entry: "guide",
  social_post: "instagram",
  review_reply: "google",
  other: "other",
};

const selectClass =
  "h-8 w-full rounded-lg border border-input bg-background px-2 text-[13px] text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring/40";

/**
 * A small append-only form for the interventions ledger. Opens inline so the
 * owner logs a change right where the measurements are read.
 */
export function LogChangeForm({ copy }: { copy: LogChangeCopy }) {
  const today = new Date().toISOString().slice(0, 10);
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<(typeof KINDS)[number]["value"]>("site_change");
  const [surface, setSurface] = useState<(typeof SURFACES)[number]["value"]>("site");
  const [performedOn, setPerformedOn] = useState(today);
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    if (description.trim().length < 3) {
      setMessage({ ok: false, text: copy.tooShort });
      return;
    }
    startTransition(async () => {
      const result = await logInterventionAction({ kind, surface, description, performedOn });
      setMessage({ ok: result.ok, text: result.message });
      if (result.ok) {
        setDescription("");
        setOpen(false);
      }
    });
  }

  return (
    <div className="px-4 py-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-muted-foreground">
          {copy.intro}
        </p>
        <Button type="button" size="sm" variant={open ? "outline" : "default"} onClick={() => setOpen((v) => !v)}>
          {open ? copy.close : copy.open}
        </Button>
      </div>
      {open && (
        <form
          className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_150px]"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <label className="flex flex-col gap-1 text-[12px] text-muted-foreground">
            {copy.whatChanged}
            <select
              className={selectClass}
              value={kind}
              onChange={(event) => {
                const next = event.target.value as (typeof KINDS)[number]["value"];
                setKind(next);
                setSurface(DEFAULT_SURFACE[next]);
              }}
            >
              {KINDS.map((k) => (
                <option key={k.value} value={k.value}>
                  {copy.kinds[k.value]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-muted-foreground">
            {copy.where}
            <select
              className={selectClass}
              value={surface}
              onChange={(event) => setSurface(event.target.value as (typeof SURFACES)[number]["value"])}
            >
              {SURFACES.map((s) => (
                <option key={s.value} value={s.value}>
                  {copy.surfaces[s.value]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-muted-foreground">
            {copy.date}
            <Input type="date" value={performedOn} max={today} onChange={(event) => setPerformedOn(event.target.value)} className="h-8 text-[13px]" />
          </label>
          <label className="flex flex-col gap-1 text-[12px] text-muted-foreground sm:col-span-3">
            {copy.description}
            <Textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={2}
              maxLength={500}
              placeholder={copy.placeholder}
              className="text-[13px]"
            />
          </label>
          <div className="flex items-center gap-3 sm:col-span-3">
            <Button type="submit" size="sm" disabled={pending}>
              {pending ? copy.saving : copy.save}
            </Button>
            {message && (
              <p className={cn("text-[12.5px]", message.ok ? "text-positive" : "text-critical")} role="status">
                {message.text}
              </p>
            )}
          </div>
        </form>
      )}
      {!open && message?.ok && (
        <p className="mt-2 text-[12.5px] text-positive" role="status">
          {message.text}
        </p>
      )}
    </div>
  );
}
