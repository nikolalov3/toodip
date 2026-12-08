import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { InsightList } from "@/components/panel/insight-list";
import { TrendLines } from "@/components/panel/trend-lines";
import {
  ASSISTANT_COLOR,
  Delta,
  Eyebrow,
  pct,
  RangeBar,
  SectionHead,
  StatGrid,
  StatTile,
  Surface,
  VerdictChip,
  type MoveVerdict,
} from "@/components/panel/ui";
import { AnalystNoteCard } from "@/components/visibility/analyst-note";
import { ChangesCard } from "@/components/visibility/changes-card";
import { LoadError, MeasurementLine } from "@/components/visibility/frame";
import { PlanCard } from "@/components/visibility/plan-card";
import { buttonVariants } from "@/components/ui/button";
import { periodName, VISIBILITY_CONTENT, type VisibilityContent } from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import { getPanelLang } from "@/lib/panel-lang";
import { periodKind } from "@/lib/periods";
import { movement, rangeLabel, wilson } from "@/lib/stats-math";
import { getUserClient } from "@/lib/supabase/server";
import { latestAnalystNote } from "@/services/analyst";
import { insightsFor } from "@/services/insights";
import { ASSISTANT_NAME } from "@/services/visibility";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.summary };
}

function GettingStarted({ canMeasure, content }: { canMeasure: boolean; content: VisibilityContent }) {
  const t = content.summary;
  const steps = t.steps;
  return (
    <Surface className="overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <p className="text-[15px] font-semibold">{t.gettingStarted}</p>
          <p className="text-[13px] text-muted-foreground">
            {canMeasure ? t.gettingStartedCan : t.gettingStartedCannot}
          </p>
        </div>
        {canMeasure && (
          <Link href="/visibility/setup" className={buttonVariants({ size: "sm" })}>
            {content.common.setUpQuestions}
          </Link>
        )}
      </div>
      <ol className="grid gap-px bg-border sm:grid-cols-3">
        {steps.map((step, index) => (
          <li key={step.title} className="bg-card p-5">
            <span className="flex size-7 items-center justify-center rounded-full bg-brand-soft text-[12.5px] font-semibold text-brand">{index + 1}</span>
            <p className="mt-3 text-[14.5px] font-semibold">{step.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">{step.body}</p>
          </li>
        ))}
      </ol>
    </Surface>
  );
}

export default async function VisibilitySummaryPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ session, profile, overview, query, canMeasure, isAdmin }, lang] = await Promise.all([
    loadVisibilityPage(searchParams),
    getPanelLang(),
  ]);
  const content = VISIBILITY_CONTENT[lang];
  const t = content.summary;
  const common = content.common;

  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  if (!overview.hasData || !overview.current) return <GettingStarted canMeasure={canMeasure} content={content} />;

  const current = overview.current;
  const m = overview.metrics;
  const n = overview.categoryRuns;
  const k = overview.categoryOwnMentions;
  const range = wilson(k, n);
  const changes = overview.changes;
  const previous = changes?.comparable ? changes.previous : null;
  const verdict: MoveVerdict = previous ? movement(previous.ownMentions, previous.categoryRuns, k, n) : "first";
  const color = ASSISTANT_COLOR[current.platform];
  const assistant = ASSISTANT_NAME[current.platform];
  const leader = overview.leaderboard.find((row) => !row.isOwn) ?? null;
  const insights = insightsFor({ assistants: [overview] }, lang);
  const panel = content.panel;
  const note = await latestAnalystNote(await getUserClient(), session.tenantId, current.period, current.method.key);
  const periodLabel = periodName(lang, current.period, current.label);

  return (
    <>
      <MeasurementLine overview={overview} profile={profile} lang={lang} />

      <StatGrid>
        <StatTile
          label={common.namedInAnswers}
          value={pct(m.brandMentionRate)}
          accent
          hint={t.namedHint}
          aside={
            <>
              {previous && changes?.scoreDelta !== null && changes?.scoreDelta !== undefined && <Delta value={changes.scoreDelta} unit={panel.pts} />}
              <VerdictChip verdict={verdict} copy={panel.verdict} />
            </>
          }
          sub={
            rich(common.answersPlausibly(n), {
              k: <span className="text-numeric">{k}</span>,
              n: <span className="text-numeric">{n}</span>,
              range: rangeLabel(range),
            })
          }
        >
          <RangeBar
            value={m.brandMentionRate}
            low={range.low}
            high={range.high}
            color={color}
            className="mt-3"
            label={panel.range(pct(m.brandMentionRate), pct(range.low), pct(range.high))}
          />
        </StatTile>
        <StatTile
          label={common.shareOfVoice}
          value={pct(m.shareOfVoice)}
          hint={t.sovHint}
          aside={previous && changes?.sovDelta !== null && changes?.sovDelta !== undefined ? <Delta value={changes.sovDelta} unit={panel.pts} /> : undefined}
          sub={
            rich(t.sovSub(overview.totalAppearances, m.sovBrands), {
              total: <span className="text-numeric">{overview.totalAppearances}</span>,
              brands: <span className="text-numeric">{m.sovBrands}</span>,
            })
          }
        />
        <StatTile
          label={t.rank}
          value={
            m.sovRank ? (
              <>
                #{m.sovRank}
                <span className="text-[17px] font-medium text-muted-foreground">{rich(t.rankOf, { n: m.sovBrands })}</span>
              </>
            ) : (
              common.none
            )
          }
          hint={t.rankHint}
          sub={
            leader
              ? m.sovRank === 1
                ? t.rankNext(leader.name, pct(leader.share))
                : t.rankLeader(leader.name, pct(leader.share))
              : t.rankNone
          }
        />
        <StatTile
          label={t.cited}
          value={<span className={m.citationRate > 0 ? "text-positive" : "text-critical"}>{pct(m.citationRate)}</span>}
          hint={t.citedHint}
          sub={
            m.citationRate > 0
              ? m.ownCitedSources.slice(0, 2).join(", ")
              : overview.ownSources.length > 0
                ? t.citedInstead(overview.ownSources.slice(0, 2).map((s) => s.domain).join(", "))
                : t.citedMemory
          }
        />
      </StatGrid>

      <SectionHead
        title={periodKind(current.period) === "week" ? t.saysWeek : t.says}
        sub={t.saysSub(n, assistant)}
        action={
          <Link href="/report" className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
            {t.fullReport} <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        }
        className="mt-8"
      />
      <InsightList insights={insights} copy={panel} limit={4} columns={2} />

      {(note || isAdmin) && (
        <div className="mt-3">
          <AnalystNoteCard note={note} canWrite={isAdmin} periodLabel={periodLabel} seriesId={current.seriesId} lang={lang} />
        </div>
      )}

      <SectionHead
        title={t.moving}
        sub={t.movingSub}
        hint={t.movingHint}
      />
      <div className="flex min-w-0 flex-col gap-3">
        <Surface className="min-w-0 p-5">
          <Eyebrow>{t.namedOverTime}</Eyebrow>
          <div className="mt-3">
            <TrendLines points={overview.timeline} selectedSeriesId={current.seriesId} lang={lang} />
          </div>
        </Surface>
        <div className="min-w-0">
          {changes ? (
            <ChangesCard
              changes={changes}
              currentLabel={periodLabel}
              currentRuns={current.categoryRuns}
              method={current.method}
              lang={lang}
            />
          ) : (
            <Surface className="h-full p-5">
              <Eyebrow>{common.sinceLastMeasurement}</Eyebrow>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
                {t.baseline(pct(m.brandMentionRate), periodLabel)}
              </p>
            </Surface>
          )}
        </div>
      </div>

      <SectionHead
        title={t.whatFirst}
        sub={t.whatFirstSub}
        action={
          <Link href={`/visibility/actions${query}`} className="inline-flex items-center gap-1 font-medium text-brand hover:underline">
            {t.wholePlan} <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        }
      />
      <PlanCard actions={overview.actions.slice(0, 3)} categoryRuns={current.categoryRuns} query={query} compact lang={lang} />
    </>
  );
}
