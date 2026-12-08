import type { Metadata } from "next";
import Link from "next/link";

import { AssistantMatrix } from "@/components/panel/assistant-matrix";
import { InsightList } from "@/components/panel/insight-list";
import {
  ASSISTANT_COLOR,
  AssistantTag,
  Delta,
  EmptyNote,
  MiniBar,
  pct,
  RangeBar,
  SectionHead,
  StatGrid,
  StatTile,
  Surface,
  VerdictChip,
  type MoveVerdict,
} from "@/components/panel/ui";
import { Bars } from "@/components/stats/blocks";
import { LoadError, NoMeasurements } from "@/components/visibility/frame";
import { methodLabel, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import { getPanelLang } from "@/lib/panel-lang";
import { movement, rangeLabel, wilson } from "@/lib/stats-math";
import { cn } from "@/lib/utils";
import { insightsFor } from "@/services/insights";
import { ASSISTANT_NAME, type Platform, type SeriesSummary } from "@/services/visibility";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.assistants };
}

function verdictOf(series: SeriesSummary | undefined): MoveVerdict {
  if (!series?.previous) return "first";
  return movement(series.previous.ownMentions, series.previous.categoryRuns, series.latest.ownMentions, series.latest.categoryRuns);
}

export default async function AssistantsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ overview, canMeasure }, lang] = await Promise.all([loadVisibilityPage(searchParams), getPanelLang()]);
  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  if (!overview.hasData || !overview.current) return <NoMeasurements canMeasure={canMeasure} lang={lang} />;
  const t = VISIBILITY_CONTENT[lang].assistants;
  const common = VISIBILITY_CONTENT[lang].common;
  /** Which surface feeds each assistant, per the citation data. */
  const READS: Record<Platform, string> = t.reads;

  const current = overview.current;
  const cmp = overview.comparison;
  const seriesById = new Map(overview.series.map((s) => [s.id, s]));
  const panel = VISIBILITY_CONTENT[lang].panel;
  const insights = insightsFor({ assistants: [overview] }, lang).filter((i) => i.id.startsWith("assistants-") || i.id.startsWith("split-"));
  const insidePlatforms = overview.platforms.filter((p) => p.runs > 0);

  return (
    <>
      {cmp ? (
        <>
          <p className="mb-5 text-[13px] text-muted-foreground">
            <span className="font-medium text-foreground">{periodName(lang, cmp.period, cmp.label)}</span>
            {t.cmpHead(cmp.questions.length)}
          </p>

          <StatGrid cols={cmp.columns.length === 2 ? 2 : 3}>
            {cmp.columns.map((col) => {
              const series = seriesById.get(col.seriesId);
              const range = wilson(col.ownMentions, col.categoryRuns);
              const isLatest = series?.latest.period === cmp.period;
              return (
                <StatTile
                  key={col.seriesId}
                  label={<AssistantTag platform={col.platform} name={col.assistant} className="text-[14px] text-foreground" />}
                  value={pct(col.score)}
                  aside={
                    <>
                      {isLatest && series?.delta !== null && series?.delta !== undefined && <Delta value={series.delta} unit={panel.pts} />}
                      {isLatest && <VerdictChip verdict={verdictOf(series)} copy={panel.verdict} />}
                    </>
                  }
                  sub={
                    <>
                      {rich(common.namedInPlausibly(col.categoryRuns), {
                        k: <span className="text-numeric">{col.ownMentions}</span>,
                        n: <span className="text-numeric">{col.categoryRuns}</span>,
                        range: rangeLabel(range),
                      })}
                      {isLatest && series?.previous
                        ? ` · ${common.previousScore(pct(series.previous.score), series.previous.period, series.previous.label)}`
                        : ""}
                    </>
                  }
                >
                  <RangeBar
                    value={col.score}
                    low={range.low}
                    high={range.high}
                    color={ASSISTANT_COLOR[col.platform]}
                    className="mt-3"
                    label={panel.range(pct(col.score), pct(range.low), pct(range.high))}
                  />
                  <p className="mt-3 text-[12.5px] leading-relaxed text-muted-foreground">
                    {methodLabel(lang, col.label)}. {READS[col.platform]}
                  </p>
                  <Link href={`/visibility?series=${col.seriesId}`} className="mt-2 text-[13px] font-medium text-brand hover:underline">
                    {t.openDetail(col.assistant)}
                  </Link>
                </StatTile>
              );
            })}
          </StatGrid>

          {insights.length > 0 && (
            <>
              <SectionHead title={t.differently} sub={t.differentlySub} className="mt-8" />
              <InsightList insights={insights} copy={panel} columns={2} />
            </>
          )}

          <SectionHead
            title={t.whereTitle}
            sub={t.whereSub}
            hint={t.whereHint}
          />
          <Surface className="overflow-hidden">
            <AssistantMatrix comparison={cmp} rows={cmp.intents.map((row) => ({ name: row.name, cells: row.cells }))} rowLabel={t.rowType} copy={panel.matrix} />
            <details className="border-t border-border">
              <summary className="cursor-pointer px-4 py-3 text-[13px] font-medium text-muted-foreground hover:text-foreground">
                {t.byQuestion(cmp.questions.length)}
              </summary>
              <div className="border-t border-border/60">
                <AssistantMatrix
                  comparison={cmp}
                  rows={cmp.questions.map((row) => ({ name: row.text, note: row.intent, cells: row.cells }))}
                  rowLabel={t.rowQuestion}
                  copy={panel.matrix}
                  dense
                />
              </div>
            </details>
          </Surface>

          <div className="grid gap-x-3 lg:grid-cols-2">
            <div>
              <SectionHead title={t.recommendTitle} sub={t.recommendSub} />
              <Surface className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-[13.5px]">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="px-4 py-3 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{t.colVenue}</th>
                      {cmp.columns.map((col) => (
                        <th key={col.seriesId} className="px-3 py-3 text-[13px] font-semibold">
                          <AssistantTag platform={col.platform} name={col.assistant} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cmp.brands.map((brand) => (
                      <tr key={brand.name} className={cn("border-b border-border/60 last:border-b-0", brand.isOwn && "bg-brand-soft/50")}>
                        <td className={cn("max-w-[190px] truncate px-4 py-2.5", brand.isOwn ? "font-semibold text-brand" : "font-medium")} title={brand.name}>
                          {brand.name}
                          {brand.isOwn && <span className="ml-2 text-[10.5px] font-semibold uppercase tracking-wide">{common.you}</span>}
                        </td>
                        {brand.cells.map((count, index) => {
                          const col = cmp.columns[index];
                          const share = count / Math.max(col.categoryRuns, 1);
                          return (
                            <td key={col.seriesId} className="px-3 py-2.5">
                              <span className="flex items-center gap-2.5">
                                <MiniBar value={share} color={ASSISTANT_COLOR[col.platform]} className="w-14 shrink-0" />
                                <span className={cn("text-numeric", count === 0 ? "text-muted-foreground" : "font-semibold")}>{pct(share)}</span>
                              </span>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Surface>
            </div>
            <div>
              <SectionHead title={t.readTitle} sub={t.readSub} />
              <Surface className="overflow-x-auto">
                <table className="w-full min-w-[440px] text-[13.5px]">
                  <thead>
                    <tr className="border-b border-border text-left">
                      <th className="px-4 py-3 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{t.colSource}</th>
                      {cmp.columns.map((col) => (
                        <th key={col.seriesId} className="px-3 py-3 text-[13px] font-semibold">
                          <AssistantTag platform={col.platform} name={col.assistant} />
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cmp.sources.map((source) => {
                      const max = Math.max(...cmp.sources.flatMap((s) => s.cells), 1);
                      return (
                        <tr key={source.domain} className="border-b border-border/60 last:border-b-0">
                          <td className="max-w-[200px] truncate px-4 py-2.5 font-medium" title={`${source.domain} · ${source.category}`}>
                            {source.domain}
                          </td>
                          {source.cells.map((count, index) => {
                            const col = cmp.columns[index];
                            return (
                              <td key={col.seriesId} className="px-3 py-2.5">
                                <span className="flex items-center gap-2.5">
                                  <MiniBar value={count} max={max} color={ASSISTANT_COLOR[col.platform]} className="w-14 shrink-0" />
                                  <span className={cn("text-numeric", count === 0 ? "text-muted-foreground" : "font-semibold")}>{count === 0 ? common.never : count}</span>
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </Surface>
            </div>
          </div>
        </>
      ) : insidePlatforms.length > 1 ? (
        <>
          <p className="mb-5 text-[13px] text-muted-foreground">
            <span className="font-medium text-foreground">{periodName(lang, current.period, current.label)}</span> · {methodLabel(lang, current.method.label)}
            {t.insideHead(insidePlatforms.length)}
          </p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {insidePlatforms.map((p) => (
              <Surface key={p.platform} className="p-5">
                <AssistantTag platform={p.platform} name={ASSISTANT_NAME[p.platform]} className="text-[14px]" />
                <p className="text-numeric mt-2 text-[30px] font-semibold leading-none tracking-tight">{pct(p.ownMentions / p.runs)}</p>
                <p className="mt-2 text-[12.5px] text-muted-foreground">
                  {t.namedInOf(p.ownMentions, p.runs)}
                </p>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{READS[p.platform]}</p>
                <div className="mt-4">
                  <Bars items={p.topDomains.slice(0, 4).map((d) => ({ label: d.domain, value: d.count }))} empty={t.noCitations} muted />
                </div>
              </Surface>
            ))}
          </div>
        </>
      ) : (
        <EmptyNote>
          {rich(t.onlyOne, {
            assistant: <span className="font-medium text-foreground">{ASSISTANT_NAME[current.platform]}</span>,
            period: t.onlyOnePeriod(current.period, current.label),
          })}
        </EmptyNote>
      )}

      <SectionHead
        title={t.seriesTitle}
        sub={t.seriesSub}
        hint={t.seriesHint}
      />
      <Surface className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-[13.5px]">
          <thead>
            <tr className="border-b border-border text-left text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
              <th className="px-4 py-3">{t.colAssistant}</th>
              <th className="px-3 py-3">{t.colMethod}</th>
              <th className="px-3 py-3">{t.colLatest}</th>
              <th className="px-3 py-3 text-right">{common.namedInAnswers}</th>
              <th className="px-3 py-3 text-right">{t.colMeasurements}</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {overview.series.map((s) => (
              <tr key={s.id} className="border-b border-border/60 last:border-b-0">
                <td className="px-4 py-3">
                  <AssistantTag platform={s.platform} name={s.assistant} />
                </td>
                <td className="px-3 py-3 text-muted-foreground">{s.label}</td>
                <td className="px-3 py-3 text-muted-foreground">{periodName(lang, s.latest.period, s.latest.label)}</td>
                <td className="px-3 py-3 text-right">
                  <span className="text-numeric font-semibold">{pct(s.latest.score)}</span>
                  <span className="text-numeric ml-2 text-[12.5px] text-muted-foreground">
                    {s.latest.ownMentions}/{s.latest.categoryRuns}
                  </span>
                </td>
                <td className="text-numeric px-3 py-3 text-right text-muted-foreground">{s.points}</td>
                <td className="px-4 py-3 text-right">
                  <Link href={`/visibility?series=${s.id}`} className="text-[13px] font-medium text-brand hover:underline">
                    {t.open}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Surface>
    </>
  );
}
