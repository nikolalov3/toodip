import { ArrowRight, ChevronDown } from "lucide-react";
import Link from "next/link";

import { Chip, Surface, TONE } from "@/components/panel/ui";
import type { VisibilityContent } from "@/lib/i18n/visibility-content";
import type { Insight } from "@/services/insights";

/**
 * The findings of a report, most important first, as one stacked list: the
 * verdict chip and the headline are always visible, the full sentence opens
 * on demand. Native details/summary, so it reads the same without JS and on
 * a phone. The first finding starts open; the rest wait.
 */
export function InsightList({
  insights,
  copy,
  limit,
}: {
  insights: Insight[];
  /** The panel words in the page language: VISIBILITY_CONTENT[lang].panel. */
  copy: VisibilityContent["panel"];
  limit?: number;
}) {
  const shown = limit ? insights.slice(0, limit) : insights;
  if (shown.length === 0) return null;
  return (
    <Surface className="overflow-hidden">
      <ul>
        {shown.map((insight, index) => {
          const tone = TONE[insight.tone];
          return (
            <li key={insight.id} className={index > 0 ? "border-t border-border/60" : undefined}>
              <details className="group" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center gap-2.5 px-4 py-3.5 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none [&::-webkit-details-marker]:hidden">
                  <Chip className={`${tone.chip} shrink-0`}>{copy.tone[insight.tone]}</Chip>
                  <span className="min-w-0 flex-1 text-[14.5px] font-semibold leading-snug text-foreground">
                    {insight.title}
                  </span>
                  <ChevronDown
                    className="size-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    aria-hidden
                  />
                </summary>
                <div className="px-4 pb-4 sm:pl-[4.25rem]">
                  <p className="text-[11.5px] font-medium uppercase tracking-[0.06em] text-muted-foreground">
                    {copy.areas[insight.area]}
                  </p>
                  <p className="mt-1.5 max-w-3xl text-[13.5px] leading-relaxed text-muted-foreground">{insight.detail}</p>
                  {insight.href && (
                    <Link
                      href={insight.href}
                      className="mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:underline"
                    >
                      {copy.seeEvidence}
                      <ArrowRight className="size-3.5" aria-hidden />
                    </Link>
                  )}
                </div>
              </details>
            </li>
          );
        })}
      </ul>
    </Surface>
  );
}
