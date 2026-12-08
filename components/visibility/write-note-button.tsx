"use client";

import { useState, useTransition } from "react";

import { writeAnalystNoteAction } from "@/app/actions/visibility";
import { Button } from "@/components/ui/button";
import type { WriteNoteCopy } from "@/lib/i18n/visibility-content";
import { cn } from "@/lib/utils";

/** Asks the server to write (or rewrite) the summary in words for the series on the page. */
export function WriteNoteButton({ hasNote, seriesId, copy }: { hasNote: boolean; seriesId?: string; copy: WriteNoteCopy }) {
  const [pending, startTransition] = useTransition();
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <Button
        type="button"
        size="sm"
        variant={hasNote ? "outline" : "default"}
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await writeAnalystNoteAction(seriesId);
            setMessage({ ok: result.ok, text: result.ok ? "" : result.message });
          })
        }
      >
        {pending ? copy.writing : hasNote ? copy.again : copy.write}
      </Button>
      {message && !message.ok && (
        <span className={cn("text-[12px]", "text-critical")} role="status">
          {message.text}
        </span>
      )}
    </span>
  );
}
