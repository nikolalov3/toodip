import type { Metadata } from "next";
import Link from "next/link";

import { EmptyNote, SectionHead } from "@/components/panel/ui";
import { Bars, Card, Hint, Kpi, Kpis } from "@/components/stats/blocks";
import { Donut } from "@/components/stats/donut";
import { ShareLines } from "@/components/stats/share-lines";
import { methodLabel, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { getPanelLang } from "@/lib/panel-lang";
import { cn } from "@/lib/utils";
import { getShareDetail } from "@/services/visibility-share";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.share };
}

/** The numbered question headers of the old layout, as plain section heads. */
function QHead({ title, sub, hint }: { step?: number; title: string; sub?: string; hint?: string }) {
  return <SectionHead title={title} sub={sub} hint={hint} />;
}

const STATUS_STYLE = {
  reliable: "bg-positive-soft text-positive",
  flicker: "bg-caution-soft text-caution",
  absent: "bg-critical-soft text-critical",
  single: "bg-muted text-muted-foreground",
} as const;

function pct(v: number): string {
  return `${Math.round(v * 100)}%`;
}

export default async function SharePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const rival = typeof params.rival === "string" ? params.rival : undefined;
  const series = typeof params.series === "string" ? params.series : undefined;
  const [d, lang] = await Promise.all([getShareDetail(rival, series), getPanelLang()]);
  const t = VISIBILITY_CONTENT[lang].share;
  const common = VISIBILITY_CONTENT[lang].common;
  const STATUS_LABEL = common.statusQuestion;
  const own = d.brands.find((b) => b.isOwn);
  const h2h = d.headToHead;
  const rivalHref = (name: string) => {
    const next = new URLSearchParams();
    if (series && d.seriesId) next.set("series", d.seriesId);
    next.set("rival", name);
    return `/visibility/share?${next.toString()}`;
  };

  return (
    <>
      {!d.hasData ? (
        <EmptyNote>{VISIBILITY_CONTENT[lang].frame.noMeasurements}</EmptyNote>
      ) : (
        <>
          <p className="mb-5 text-[13px] text-muted-foreground">
            <span className="font-medium text-foreground">{d.latestPeriod && d.latestLabel ? periodName(lang, d.latestPeriod, d.latestLabel) : d.latestLabel}</span> · {methodLabel(lang, d.method)} · <span className="text-numeric">{d.latestRuns}</span>{" "}
            {t.answers(d.latestRuns)} · {t.comparable(d.dates.length)}
            {d.omittedPeriods > 0 ? t.omitted(d.omittedPeriods) : ""}
          </p>
          <Kpis>
            <Kpi label={common.namedInAnswers} value={own ? pct(own.share) : "0%"} highlight hint={t.namedHint} />
            <Kpi label={common.shareOfVoice} value={pct(d.shareOfVoice)} hint={t.sovHint} />
            <Kpi
              label={t.yourRank}
              value={own ? `#${d.brands.indexOf(own) + 1}` : common.none}
              hint={t.rankHint(d.brands.length, own?.avgPosition ?? common.none)}
            />
            <Kpi label={t.reliableLabel} value={`${d.stabilitySummary.reliable}/${d.stability.length}`} hint={t.reliableHint} />
          </Kpis>

          <QHead step={1} title={t.q1} sub={t.q1Sub} hint={t.q1Hint} />
          <Card>
            {d.timeline.length < 2 ? (
              <p className="mb-3 text-[13px] text-muted-foreground">
                {t.oneMeasurement}
              </p>
            ) : null}
            <ShareLines points={d.timeline} brands={d.timelineBrands} ownName={own?.name ?? null} />
          </Card>

          <QHead step={2} title={t.q2} sub={t.q2Sub} hint={t.q2Hint} />
          <Card>
            <Donut
              slices={d.brands.map((b) => ({ label: b.name, value: b.runs, own: b.isOwn }))}
              center={pct(d.shareOfVoice)}
              centerLabel={t.sovCenter}
              maxSlices={9}
            />
          </Card>

          <QHead step={3} title={t.q3} sub={t.q3Sub} hint={t.q3Hint} />
          <Card className="overflow-x-auto p-0">
            <table className="w-full min-w-[640px] text-[13px]">
              <thead>
                <tr className="border-b border-border text-left text-[11px] uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-2.5 font-medium">{t.colType}</th>
                  <th className="px-3 py-2.5 font-medium">{t.colLang}</th>
                  <th className="px-3 py-2.5 text-right font-medium">{t.colAnswers}</th>
                  <th className="px-3 py-2.5 text-right font-medium">{t.colShare}</th>
                  <th className="px-3 py-2.5 text-right font-medium">{t.colRank}</th>
                  <th className="px-4 py-2.5 font-medium">{t.colLeader}</th>
                </tr>
              </thead>
              <tbody>
                {d.byIntent.map((row) => (
                  <tr key={row.intent} className="border-b border-border/60 last:border-b-0">
                    <td className="px-4 py-2.5 font-medium">{row.intent}</td>
                    <td className="px-3 py-2.5 uppercase text-muted-foreground">{row.language}</td>
                    <td className="text-numeric px-3 py-2.5 text-right text-muted-foreground">{row.runs}</td>
                    <td className={cn("text-numeric px-3 py-2.5 text-right font-semibold", row.ownRuns === 0 ? "text-critical" : "text-foreground")}>
                      {pct(row.ownShare)}
                    </td>
                    <td className="text-numeric px-3 py-2.5 text-right text-muted-foreground">
                      {row.ownRank ? `#${row.ownRank}/${row.brands}` : common.none}
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">
                      {row.leader ? `${row.leader.name} · ${pct(row.leader.share)}` : common.none}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>

          <QHead step={4} title={t.q4} sub={t.q4Sub} />
          <div className="grid gap-3 md:grid-cols-2">
            <Card>
              <p className="mb-3 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">{t.byPlatform}</p>
              <Bars
                items={d.byPlatform.map((s) => ({ label: `${s.label}${s.ownRank ? ` · #${s.ownRank}/${s.brands}` : ""}`, value: Math.round(s.ownShare * 100) }))}
                empty={common.noData}
                suffix={() => <span className="ml-0.5 font-normal text-muted-foreground">%</span>}
              />
            </Card>
            <Card>
              <p className="mb-3 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">{t.byLanguage}</p>
              <Bars
                items={d.byLanguage.map((s) => ({ label: `${s.label}${s.ownRank ? ` · #${s.ownRank}/${s.brands}` : ""}`, value: Math.round(s.ownShare * 100) }))}
                empty={common.noData}
                suffix={() => <span className="ml-0.5 font-normal text-muted-foreground">%</span>}
              />
            </Card>
          </div>

          <QHead step={5} title={t.q5} sub={t.q5Sub(d.positions.runs)} hint={t.q5Hint} />
          <Card>
            <Bars
              items={[
                { label: t.positions.first, value: d.positions.first },
                { label: t.positions.second, value: d.positions.second },
                { label: t.positions.third, value: d.positions.third },
                { label: t.positions.later, value: d.positions.later },
                { label: t.positions.absent, value: d.positions.absent },
              ]}
              pct
              empty={common.noData}
            />
          </Card>

          <QHead step={6} title={t.q6} sub={t.q6Sub} hint={t.q6Hint} />
          <Card className="overflow-x-auto p-0">
            <div className="flex flex-wrap gap-2 border-b border-border px-4 py-2.5 text-[12px]">
              {(["reliable", "flicker", "absent", "single"] as const).map((s) => (
                <span key={s} className={cn("rounded-md px-2 py-0.5 font-medium", STATUS_STYLE[s])}>
                  {STATUS_LABEL[s]} · {d.stabilitySummary[s]}
                </span>
              ))}
            </div>
            <ul className="max-h-[420px] divide-y divide-border/60 overflow-y-auto">
              {d.stability.map((row) => (
                <li key={row.text} className="grid grid-cols-[1fr_auto_auto] items-center gap-3 px-4 py-2 text-[13px]">
                  <span className="truncate" title={row.text}>
                    {row.text}
                    <span className="ml-2 text-[11px] text-muted-foreground">{row.intent}</span>
                  </span>
                  <span className="text-numeric text-muted-foreground">
                    {row.ownRuns}/{row.runs}
                  </span>
                  <span className={cn("rounded-md px-2 py-0.5 text-[11px] font-medium", STATUS_STYLE[row.status])}>
                    {STATUS_LABEL[row.status]}
                  </span>
                </li>
              ))}
            </ul>
          </Card>

          <QHead step={7} title={t.q7} sub={t.q7Sub} />
          <Card>
            <div className="mb-4 flex flex-wrap gap-1.5">
              {d.rivals.map((name) => (
                <Link
                  key={name}
                  href={rivalHref(name)}
                  scroll={false}
                  className={cn(
                    "rounded-lg border px-2.5 py-1 text-[12.5px] transition-colors",
                    h2h?.rival === name
                      ? "border-brand bg-brand-soft text-brand"
                      : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground",
                  )}
                >
                  {name}
                </Link>
              ))}
            </div>
            {h2h && (
              <div className="grid gap-5 md:grid-cols-2">
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-wide text-muted-foreground">
                    {h2h.rival} <span className="text-numeric">· {h2h.rivalRuns}</span>
                    {t.vsYou}
                    <span className="text-numeric">· {h2h.ownRuns}</span>
                    {t.h2hAnswers}
                    <Hint text={t.h2hHint} />
                  </p>
                  <div className="mt-3 flex flex-col gap-4">
                    <div>
                      <p className="mb-1.5 text-[12px] text-critical">{t.rivalOnly}</p>
                      <Bars items={h2h.rivalOnly.map((r) => ({ label: r.intent, value: r.rivalRuns }))} empty={t.rivalOnlyEmpty} muted />
                    </div>
                    <div>
                      <p className="mb-1.5 text-[12px] text-caution">{t.both}</p>
                      <Bars items={h2h.bothPresent.map((r) => ({ label: r.intent, value: r.rivalRuns }))} empty={t.bothEmpty} muted />
                    </div>
                    <div>
                      <p className="mb-1.5 text-[12px] text-positive">{t.ownOnly}</p>
                      <Bars items={h2h.ownOnly.map((r) => ({ label: r.intent, value: r.ownRuns }))} empty={t.ownOnlyEmpty} />
                    </div>
                  </div>
                </div>
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-wide text-muted-foreground">
                    {t.sourcesBehind(h2h.rival)}
                    <Hint text={t.sourcesBehindHint} />
                  </p>
                  <div className="mt-3">
                    <Bars items={h2h.rivalSources.map((s) => ({ label: `${s.domain} · ${s.category}`, value: s.count }))} empty={t.noCitations} muted />
                  </div>
                  <p className="mt-5 text-[12px] font-medium uppercase tracking-wide text-muted-foreground">{t.sourcesYou}</p>
                  <div className="mt-3">
                    <Bars items={h2h.ownSources.map((s) => ({ label: `${s.domain} · ${s.category}`, value: s.count }))} empty={t.sourcesYouEmpty} />
                  </div>
                </div>
              </div>
            )}
          </Card>
        </>
      )}
    </>
  );
}
