import { ArrowRight, Lock } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { EmptyState, Panel } from "@/components/common/surfaces";
import { AssistantMatrix } from "@/components/panel/assistant-matrix";
import { InsightList } from "@/components/panel/insight-list";
import { PeriodPicker } from "@/components/panel/period-picker";
import {
  ASSISTANT_COLOR,
  AssistantTag,
  Chip,
  Delta,
  Eyebrow,
  pct,
  RangeBar,
  SectionHead,
  StatTile,
  Surface,
  TONE,
  VerdictChip,
  type MoveVerdict,
} from "@/components/panel/ui";
import { Bars } from "@/components/stats/blocks";
import { buttonVariants } from "@/components/ui/button";
import { AnalystNoteCard } from "@/components/visibility/analyst-note";
import { LoadError, ProgressStrip } from "@/components/visibility/frame";
import { PlanCard } from "@/components/visibility/plan-card";
import { canEditSettings, requireSession } from "@/lib/auth/session";
import { requireBusinessProfile } from "@/lib/auth/workspace";
import { PLANS } from "@/lib/billing";
import {
  capitalize,
  formatDay,
  listNames,
  periodName,
  VISIBILITY_CONTENT,
  type VerdictCopy,
  type VisibilityContent,
} from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import type { PanelLang } from "@/lib/panel-i18n";
import { getPanelLang } from "@/lib/panel-lang";
import { periodKind, periodStart } from "@/lib/periods";
import { countMovement, movement, rangeLabel, wilson } from "@/lib/stats-math";
import { getUserClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import { latestAnalystNote } from "@/services/analyst";
import { getBillingSnapshot } from "@/services/billing";
import { insightsFor, verdictOf } from "@/services/insights";
import { getStatsSnapshot, loadWeekTraffic, type WeekTraffic } from "@/services/stats";
import { ASSISTANT_NAME, getReportOverviews, type VisibilityOverview } from "@/services/visibility";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.report };
}

const dayIn = (locale: string) => (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" });

/** One assistant's headline number, with its range and whether it really moved. */
function AssistantTile({ overview, lang }: { overview: VisibilityOverview; lang: PanelLang }) {
  const t = VISIBILITY_CONTENT[lang].report;
  const common = VISIBILITY_CONTENT[lang].common;
  const panel = VISIBILITY_CONTENT[lang].panel;
  const current = overview.current!;
  const n = overview.categoryRuns;
  const k = overview.categoryOwnMentions;
  const range = wilson(k, n);
  const previous = overview.changes?.comparable ? overview.changes.previous : null;
  const verdict: MoveVerdict = previous ? movement(previous.ownMentions, previous.categoryRuns, k, n) : "first";
  const delta = overview.changes?.scoreDelta;
  return (
    <StatTile
      label={<AssistantTag platform={current.platform} name={ASSISTANT_NAME[current.platform]} className="text-[14px] text-foreground" />}
      value={pct(overview.metrics.brandMentionRate)}
      aside={
        <>
          {previous && delta !== null && delta !== undefined && <Delta value={delta} unit={panel.pts} />}
          <VerdictChip verdict={verdict} copy={panel.verdict} />
        </>
      }
      sub={
        <>
          {rich(common.namedInPlausibly(n), {
            k: <span className="text-numeric">{k}</span>,
            n: <span className="text-numeric">{n}</span>,
            range: rangeLabel(range),
          })}
          {previous ? ` · ${common.previousScore(pct(overview.changes?.scoreBefore ?? 0), previous.period, previous.label)}` : ""}
        </>
      }
    >
      <RangeBar
        value={overview.metrics.brandMentionRate}
        low={range.low}
        high={range.high}
        color={ASSISTANT_COLOR[current.platform]}
        className="mt-3"
        label={panel.range(pct(overview.metrics.brandMentionRate), pct(range.low), pct(range.high))}
      />
      <p className="mt-3 text-[12.5px] text-muted-foreground">
        {overview.metrics.sovRank ? t.rankLine(overview.metrics.sovRank, overview.metrics.sovBrands) : t.notRanked}
        {t.citedIn}
        {pct(overview.metrics.citationRate)}
        {overview.setAside && <span title={t.setAsideTitle}>{t.setAside(overview.setAside.answers)}</span>}
      </p>
      <Link href={`/visibility?series=${current.seriesId}`} className="mt-2 inline-flex items-center gap-1 text-[13px] font-medium text-brand hover:underline">
        {t.openInVisibility} <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </StatTile>
  );
}

/** A count from the site's week next to the week before, with the same verdict language. */
function CountTile({
  label,
  now,
  before,
  sub,
  href,
  linkLabel,
  verdictCopy,
}: {
  label: string;
  now: number;
  before: number;
  sub: string;
  href: string;
  linkLabel: string;
  verdictCopy: VerdictCopy;
}) {
  const verdict = countMovement(before, now);
  return (
    <StatTile
      label={label}
      value={now}
      aside={
        <>
          <Delta value={now - before} unit="" />
          <VerdictChip verdict={verdict} copy={verdictCopy} />
        </>
      }
      sub={sub}
    >
      <Link href={href} className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-medium text-brand hover:underline">
        {linkLabel} <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </StatTile>
  );
}

function WeekDetail({ week, t }: { week: WeekTraffic; t: VisibilityContent["report"] }) {
  const now = week.current;
  const before = week.previous;
  return (
    <div className="grid gap-3 lg:grid-cols-3">
      <Surface className="p-5">
        <Eyebrow>{t.visitsByAssistant}</Eyebrow>
        <div className="mt-3">
          <Bars items={now.byAssistant} empty={t.visitsEmpty} />
        </div>
        <p className="mt-3 text-[12.5px] text-muted-foreground">
          {t.visitsLine(now.aiVisits, now.pageviews, before.aiVisits, before.pageviews)}
        </p>
      </Surface>
      <Surface className="p-5">
        <Eyebrow>{t.landingTitle}</Eyebrow>
        <div className="mt-3">
          <Bars items={now.aiLanding} empty={t.landingEmpty} muted />
        </div>
        <p className="mt-3 text-[12.5px] text-muted-foreground">{t.landingNote}</p>
      </Surface>
      <Surface className="p-5">
        <Eyebrow>{t.crawlers}</Eyebrow>
        <div className="mt-3">
          <Bars items={now.bots.slice(0, 5)} empty={t.crawlersEmpty} muted />
        </div>
        <p className="mt-3 text-[12.5px] text-muted-foreground">
          {t.crawlersLine(now.botHits, before.botHits)}
        </p>
      </Surface>
    </div>
  );
}

export default async function ReportPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const requested = typeof params.period === "string" ? params.period : null;
  const session = await requireSession();
  const [profile, billing, lang] = await Promise.all([requireBusinessProfile(), getBillingSnapshot(), getPanelLang()]);
  const content = VISIBILITY_CONTENT[lang];
  const t = content.report;
  const day = dayIn(t.locale);
  const plan = PLANS[billing.effectivePlan];

  if (plan.monthlyRuns <= 0 && billing.effectivePlan !== "pro") {
    return (
      <>
        <h1 className="pb-6 text-[26px] font-semibold tracking-tight">{t.title}</h1>
        <Panel>
          <EmptyState icon={Lock} title={t.lockedTitle} description={t.lockedDesc} />
          <div className="flex justify-center pb-6">
            <Link href="/billing" className={buttonVariants({ size: "sm" })}>
              {content.common.seePlans}
            </Link>
          </div>
        </Panel>
      </>
    );
  }

  const overviews = await getReportOverviews(requested);
  const primary = overviews[0];
  if (primary.error) {
    return (
      <>
        <h1 className="pb-6 text-[26px] font-semibold tracking-tight">{t.title}</h1>
        <LoadError message={primary.error} lang={lang} />
      </>
    );
  }
  if (!primary.hasData || !primary.current) {
    return (
      <>
        <h1 className="pb-2 text-[26px] font-semibold tracking-tight">{t.title}</h1>
        <p className="pb-6 text-[14.5px] text-muted-foreground">{t.intro(profile.name)}</p>
        {primary.inProgress && <ProgressStrip progress={primary.inProgress} lang={lang} />}
        <Surface className="px-5 py-6">
          <p className="text-[15px] font-semibold">{t.noReport}</p>
          <p className="mt-1 max-w-2xl text-[13.5px] leading-relaxed text-muted-foreground">{t.noReportBody}</p>
          <Link href="/visibility/setup" className={cn(buttonVariants({ size: "sm" }), "mt-4")}>
            {content.common.setUpQuestions}
          </Link>
        </Surface>
      </>
    );
  }

  const current = primary.current;
  const weekly = periodKind(current.period) === "week";
  const supabase = await getUserClient();
  const [week, month, note] = await Promise.all([
    weekly ? loadWeekTraffic(supabase, session.tenantId, periodStart(current.period)) : null,
    weekly ? null : getStatsSnapshot(),
    latestAnalystNote(supabase, session.tenantId, current.period, current.method.key),
  ]);
  const insights = insightsFor({ assistants: overviews, week }, lang);
  const panel = content.panel;
  const verdict = verdictOf(insights);
  const assistants = overviews.map((o) => ASSISTANT_NAME[o.current!.platform]);
  const measured =
    current.start === current.end
      ? formatDay(lang, `${current.end}T00:00:00.000Z`)
      : t.range(day(current.start), formatDay(lang, `${current.end}T00:00:00.000Z`));
  const periodLabel = periodName(lang, current.period, current.label);
  const weekRange = week ? t.range(day(week.current.from), day(week.current.to)) : "";
  const cmp = primary.comparison;
  const isAdmin = canEditSettings(session.role);
  const hasWeek = Boolean(week?.site && !week.error);

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4 pb-6">
        <div className="min-w-0">
          <Eyebrow>{weekly ? t.weekly : periodKind(current.period) === "month" ? t.monthly : t.measurement}</Eyebrow>
          <div className="mt-1 flex flex-wrap items-center gap-3">
            <h1 className="text-[26px] font-semibold leading-tight tracking-tight">{capitalize(periodLabel)}</h1>
            <Suspense fallback={null}>
              <PeriodPicker
                periods={primary.periods.map((p) => ({ ...p, label: periodName(lang, p.period, p.label) }))}
                trigger={t.otherReports}
                copy={panel.picker}
              />
            </Suspense>
          </div>
          <p className="mt-1.5 text-[14.5px] leading-relaxed text-muted-foreground">
            {t.headerLine(profile.name, listNames(lang, assistants), measured, hasWeek ? weekRange : null)}
          </p>
        </div>
        <Link href="/reports" className={buttonVariants({ size: "sm", variant: "outline" })}>
          {content.common.reportHistory}
        </Link>
      </div>

      {primary.inProgress && <ProgressStrip progress={primary.inProgress} lang={lang} />}

      {verdict && (
        <Surface className="relative overflow-hidden px-5 py-5">
          <div className="flex flex-wrap items-center gap-2">
            <Eyebrow>{t.inTwo}</Eyebrow>
            <Chip className={TONE[verdict.tone].chip}>{panel.tone[verdict.tone]}</Chip>
          </div>
          <p className="mt-2 max-w-4xl text-[21px] font-semibold leading-snug tracking-tight text-foreground">{verdict.headline}</p>
          {verdict.also && <p className="mt-1.5 max-w-4xl text-[16px] leading-relaxed text-muted-foreground">{verdict.also}</p>}
        </Surface>
      )}

      <div className={cn("mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2", overviews.length + (hasWeek ? 2 : month?.site ? 1 : 0) >= 4 && "xl:grid-cols-4")}>
        {overviews.map((o) => (
          <AssistantTile key={o.current!.seriesId} overview={o} lang={lang} />
        ))}
        {hasWeek && (
          <>
            <CountTile
              label={t.aiVisits}
              now={week!.current.aiVisits}
              before={week!.previous.aiVisits}
              sub={`${weekRange} · ${t.weekBefore(week!.previous.aiVisits)}${week!.current.byAssistant.length ? ` · ${week!.current.byAssistant.slice(0, 3).map((a) => `${a.label} ${a.value}`).join(", ")}` : ""}`}
              href="/traffic"
              linkLabel={t.trafficFromAi}
              verdictCopy={panel.verdict}
            />
            <CountTile
              label={t.crawlerFetches}
              now={week!.current.botHits}
              before={week!.previous.botHits}
              sub={`${t.weekBefore(week!.previous.botHits)}${week!.current.bots.length ? ` · ${week!.current.bots.slice(0, 3).map((b) => `${b.label} ${b.value}`).join(", ")}` : ""}`}
              href="/bots"
              linkLabel={t.crawlers}
              verdictCopy={panel.verdict}
            />
          </>
        )}
        {!weekly && month?.site && (
          <StatTile
            label={t.monthVisits(month.days)}
            value={month.fromAi}
            aside={month.delta.fromAi !== null ? <Delta value={month.delta.fromAi} unit="%" /> : undefined}
            sub={t.monthSub(month.fromAiPct, month.pageviews)}
          >
            <Link href="/traffic" className="mt-auto inline-flex items-center gap-1 pt-3 text-[13px] font-medium text-brand hover:underline">
              {t.trafficFromAi} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </StatTile>
        )}
      </div>

      <SectionHead
        title={t.findingsTitle}
        sub={t.findingsSub}
        hint={t.findingsHint}
      />
      <InsightList insights={insights} copy={panel} limit={8} columns={2} />
      {insights.length > 8 && (
        <details className="mt-3">
          <summary className="cursor-pointer text-[13.5px] font-medium text-muted-foreground hover:text-foreground">
            {t.moreFindings(insights.length - 8)}
          </summary>
          <div className="mt-3">
            <InsightList insights={insights.slice(8)} copy={panel} columns={2} />
          </div>
        </details>
      )}

      {(note || isAdmin) && (
        <div className="mt-3">
          <AnalystNoteCard note={note} canWrite={isAdmin} periodLabel={periodLabel} seriesId={current.seriesId} lang={lang} />
        </div>
      )}

      {cmp && (
        <>
          <SectionHead
            title={t.sideTitle}
            sub={t.sideSub}
            action={
              <Link href="/visibility/assistants" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                {t.sideAction} <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            }
          />
          <Surface className="overflow-hidden">
            <AssistantMatrix comparison={cmp} rows={cmp.intents.map((row) => ({ name: row.name, cells: row.cells }))} rowLabel={content.assistants.rowType} copy={panel.matrix} />
          </Surface>
        </>
      )}

      {hasWeek && (
        <>
          <SectionHead
            title={t.websiteTitle}
            sub={t.websiteSub(
              weekRange,
              week!.current.pageviews,
              week!.current.visitors,
              week!.previous.pageviews,
              week!.previous.visitors,
              week!.current.conversions,
            )}
            action={
              <Link href="/overview" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
                {t.websiteModule} <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            }
          />
          <WeekDetail week={week!} t={t} />
        </>
      )}
      {weekly && week && !week.site && !week.error && (
        <>
          <SectionHead title={t.websiteTitle} sub={t.noSiteSub} />
          <Surface className="px-5 py-4 text-[13.5px] text-muted-foreground">
            <Link href="/install" className="font-medium text-brand hover:underline">
              {t.installTracker}
            </Link>
            {t.installRest}
          </Surface>
        </>
      )}

      <SectionHead
        title={content.summary.whatFirst}
        sub={t.whatFirstSub(ASSISTANT_NAME[current.platform])}
        action={
          <Link href="/visibility/actions" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
            {t.wholePlan} <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <PlanCard actions={primary.actions.slice(0, 3)} categoryRuns={current.categoryRuns} compact lang={lang} />

      <p className="mt-8 max-w-3xl text-[12.5px] leading-relaxed text-muted-foreground">
        {rich(t.howToRead, {
          reps: current.method.reps,
          link: (
            <Link href="/visibility/setup" className="text-brand hover:underline">
              {t.fullMethod}
            </Link>
          ),
        })}
      </p>
    </>
  );
}
