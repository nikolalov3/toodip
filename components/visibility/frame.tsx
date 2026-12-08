import { Loader } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import type { PageTab } from "@/components/panel/page-tabs";
import { categoryName, methodLabel, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import type { PanelDict, PanelLang } from "@/lib/panel-i18n";
import { getPanelLang } from "@/lib/panel-lang";
import { PeriodPicker } from "@/components/panel/period-picker";
import { AssistantTag, EmptyNote, Surface } from "@/components/panel/ui";
import { ASSISTANT_NAME, type ReportInProgress, type VisibilityOverview } from "@/services/visibility";
import type { BusinessProfile } from "@/types/domain";

/**
 * The views a client reads, most important first. Raw answers, the assistant
 * comparison and the measurement setup keep their routes (evidence links and
 * the sidebar lead there) but are not first-row tabs: the first row is the
 * reading order, not the sitemap.
 */
export function visibilityTabs(dict: PanelDict): PageTab[] {
  const labels = dict.visibility.tabs;
  return [
    { href: "/visibility", label: labels.summary, exact: true },
    { href: "/visibility/questions", label: labels.questions },
    { href: "/visibility/share", label: labels.competitors },
    { href: "/visibility/sources", label: labels.sources },
    { href: "/visibility/actions", label: labels.actions },
  ];
}

/**
 * What the numbers on the page describe: which assistant, measured how, in
 * which period, on how many answers. Always the first line under the tabs,
 * so no number is ever read without its measurement.
 */
export function MeasurementLine({
  overview,
  profile,
  lang,
}: {
  overview: VisibilityOverview;
  profile?: BusinessProfile;
  lang: PanelLang;
}) {
  const current = overview.current;
  if (!current) return null;
  const t = VISIBILITY_CONTENT[lang].frame;
  const common = VISIBILITY_CONTENT[lang].common;
  const place = profile ? [profile.district, profile.city].filter(Boolean).join(", ") : "";
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted-foreground">
      <AssistantTag platform={current.platform} name={ASSISTANT_NAME[current.platform]} className="text-foreground" />
      <span aria-hidden>·</span>
      <span>{methodLabel(lang, current.method.label)}</span>
      <span aria-hidden>·</span>
      <Suspense fallback={<span className="font-medium text-foreground">{periodName(lang, current.period, current.label)}</span>}>
        <PeriodPicker
          periods={overview.periods.map((p) => ({ ...p, label: periodName(lang, p.period, p.label) }))}
          copy={VISIBILITY_CONTENT[lang].panel.picker}
        />
      </Suspense>
      <span aria-hidden>·</span>
      <span>
        {rich(t.answersPerQuestion(current.categoryRuns), {
          n: <span className="text-numeric">{current.categoryRuns}</span>,
          reps: current.method.reps,
        })}
      </span>
      {profile && (
        <>
          <span aria-hidden>·</span>
          <span>{t.categoryIn(categoryName(lang, profile.category), place)}</span>
        </>
      )}
      {overview.setAside && (
        <>
          <span aria-hidden>·</span>
          <span title={t.setAsideTitle}>
            {rich(common.setAside, { n: <span className="text-numeric">{overview.setAside.answers}</span> })}
          </span>
        </>
      )}
    </div>
  );
}

/**
 * Shown while a report's job is still asking: its answers so far are not in any number.
 * The layout renders it without a language, so it reads the panel language itself then.
 */
export async function ProgressStrip({ progress, lang }: { progress: ReportInProgress; lang?: PanelLang }) {
  const l = lang ?? (await getPanelLang());
  const t = VISIBILITY_CONTENT[l].frame;
  const share = Math.min(100, Math.round((progress.done / Math.max(progress.planned, 1)) * 100));
  return (
    <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-brand/25 bg-brand-soft px-4 py-3 text-[13px]">
      <Loader className="size-4 shrink-0 animate-spin text-brand [animation-duration:2.4s]" aria-hidden />
      <p className="min-w-0 flex-1 basis-[240px]">
        <span className="font-semibold">{t.progressHead(periodName(l, progress.period, progress.label))}</span>{" "}
        {rich(t.progressCount, {
          done: <span className="text-numeric">{progress.done}</span>,
          planned: <span className="text-numeric">{progress.planned}</span>,
        })}{" "}
        <span className="text-muted-foreground">{t.progressNote}</span>
      </p>
      <span className="h-1.5 w-full shrink-0 overflow-hidden rounded-full bg-card sm:w-28" role="progressbar" aria-valuenow={share} aria-valuemin={0} aria-valuemax={100}>
        <i className="block h-full rounded-full bg-brand" style={{ width: `${share}%` }} />
      </span>
    </div>
  );
}

export function LoadError({ message, lang }: { message: string; lang: PanelLang }) {
  const t = VISIBILITY_CONTENT[lang].frame;
  return (
    <Surface className="border-critical/40 px-5 py-4">
      <p className="text-[14px] font-semibold text-critical">{t.loadErrorTitle}</p>
      <p className="mt-1 text-[13px] text-muted-foreground">
        {t.loadErrorBody} <span className="font-mono">{message}</span>
      </p>
    </Surface>
  );
}

/** A tab with nothing to show before the first measurement. */
export function NoMeasurements({ canMeasure, lang }: { canMeasure: boolean; lang: PanelLang }) {
  const t = VISIBILITY_CONTENT[lang].frame;
  return (
    <EmptyNote>
      {t.noMeasurements}{" "}
      {canMeasure && (
        <Link href="/visibility/setup" className="font-medium text-brand hover:underline">
          {t.noMeasurementsLink}
        </Link>
      )}
    </EmptyNote>
  );
}
