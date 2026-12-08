import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Chip, Surface } from "@/components/panel/ui";
import { VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import type { PanelLang } from "@/lib/panel-i18n";
import type { ActionItem, ActionKind } from "@/services/visibility";

const KIND_CLASS: Record<ActionKind, string> = {
  flicker: "bg-positive-soft text-positive",
  lost: "bg-critical-soft text-critical",
  guide: "bg-brand-soft text-brand",
  intent: "bg-caution-soft text-caution",
  rival_site: "bg-muted text-muted-foreground",
  citation: "bg-muted text-muted-foreground",
};

/** A link into another AI Visibility view that keeps the assistant on the page. */
function evidenceHref(href: string, query: string): string {
  const [path, hash] = href.split("#");
  return `${path}${query}${hash ? `#${hash}` : ""}`;
}

/**
 * The plan, derived from the measurement: every item carries the numbers
 * that produced it and a way to the view holding the evidence. Ordered by
 * answers at stake, weighted by how winnable the move is.
 */
export function PlanCard({
  actions,
  categoryRuns,
  query = "",
  compact,
  lang,
}: {
  actions: ActionItem[];
  categoryRuns: number;
  /** `?series=…` to carry into the evidence links. */
  query?: string;
  /** Without the header and the footer, for a summary. */
  compact?: boolean;
  lang: PanelLang;
}) {
  const t = VISIBILITY_CONTENT[lang].plan;
  const plan = VISIBILITY_CONTENT[lang].planItems;
  return (
    <Surface className="flex min-w-0 flex-col overflow-hidden">
      {!compact && (
        <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-border px-5 py-3.5">
          <p className="text-[15px] font-semibold">{t.title}</p>
          <p className="text-[12.5px] text-muted-foreground">{t.fromLatest(categoryRuns)}</p>
        </div>
      )}
      {actions.length === 0 ? (
        <p className="px-5 py-5 text-[13.5px] text-muted-foreground">
          {t.empty}
        </p>
      ) : (
        <ol className="divide-y divide-border/70">
          {actions.map((action, index) => (
            <li key={`${action.kind}-${action.title}`} className="flex gap-3.5 px-5 py-4">
              <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-brand-soft text-[12.5px] font-semibold text-brand">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                  <p className="text-[14.5px] font-semibold leading-snug">{plan.title(action.copy)}</p>
                  <Chip className={KIND_CLASS[action.kind]}>{t.kinds[action.kind]}</Chip>
                </div>
                <p className="mt-1 text-[13.5px] leading-relaxed text-muted-foreground">{plan.why(action.copy)}</p>
                <p className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px]">
                  <span className="text-numeric text-muted-foreground">{t.atStake(action.affects)}</span>
                  <Link href={evidenceHref(action.href, query)} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                    {t.evidence} <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </p>
              </div>
            </li>
          ))}
        </ol>
      )}
      {!compact && (
        <p className="mt-auto border-t border-border px-5 py-3 text-[12.5px] text-muted-foreground">
          {t.footer}
        </p>
      )}
    </Surface>
  );
}
