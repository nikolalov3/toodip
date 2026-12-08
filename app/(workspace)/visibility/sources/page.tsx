import type { Metadata } from "next";

import { Chip, MiniBar, pct, SectionHead, StatGrid, StatTile, Surface } from "@/components/panel/ui";
import { Donut } from "@/components/stats/donut";
import { LoadError, MeasurementLine, NoMeasurements } from "@/components/visibility/frame";
import { periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { getPanelLang } from "@/lib/panel-lang";
import { cn } from "@/lib/utils";
import type { SourceCategory } from "@/services/visibility";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.sources };
}

/** Chart palette tokens, see app/globals.css. */
const CATEGORY_COLOR: Record<SourceCategory, string> = {
  Google: "var(--chart-2)",
  Social: "var(--chart-4)",
  "Guides & blogs": "var(--chart-1)",
  "Travel aggregators": "var(--chart-3)",
  Reddit: "var(--chart-5)",
  "Other & venue sites": "var(--muted-foreground)",
};

export default async function SourcesPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ overview, profile, canMeasure }, lang] = await Promise.all([loadVisibilityPage(searchParams), getPanelLang()]);
  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  if (!overview.hasData || !overview.current) return <NoMeasurements canMeasure={canMeasure} lang={lang} />;
  const t = VISIBILITY_CONTENT[lang].sources;
  const common = VISIBILITY_CONTENT[lang].common;
  /** What to do about a source that backs rivals but never the venue. */
  const GAP_ACTIONS: Record<SourceCategory, string> = t.gapActions;
  const CATEGORY_SHORT: Record<SourceCategory, string> = t.categoryShort;

  const m = overview.metrics;
  const domains = overview.domains;
  const attributed = overview.attributable > 0;
  const byCategory = new Map<SourceCategory, number>();
  for (const d of domains) byCategory.set(d.category, (byCategory.get(d.category) ?? 0) + d.total);
  const ownSourceSet = new Set(attributed ? overview.ownSources.map((s) => s.domain) : m.ownCitedSources);
  const max = domains[0]?.total ?? 1;
  const changes = overview.changes?.comparable ? overview.changes : null;
  const gapAction = (g: (typeof overview.gapSources)[number]) =>
    g.ownerRival
      ? t.rivalSiteAction(g.ownerRival)
      : GAP_ACTIONS[g.category];

  return (
    <>
      <MeasurementLine overview={overview} profile={profile} lang={lang} />

      <StatGrid cols={3}>
        <StatTile
          label={VISIBILITY_CONTENT[lang].summary.cited}
          value={<span className={m.citationRate > 0 ? "text-positive" : "text-critical"}>{pct(m.citationRate)}</span>}
          hint={t.citedHint}
          sub={m.citationRate > 0 ? m.ownCitedSources.slice(0, 3).join(", ") : t.citedNone}
        />
        <StatTile
          label={t.behindLabel}
          value={attributed ? overview.ownSources.length : common.none}
          hint={t.behindHint}
          sub={
            attributed
              ? overview.ownSources.length > 0
                ? overview.ownSources.slice(0, 3).map((s) => `${s.domain} (${s.count})`).join(", ")
                : t.behindMemory
              : t.behindNotStored
          }
        />
        <StatTile
          label={t.gapLabel}
          value={<span className={overview.gapSources.length > 0 ? "text-caution" : undefined}>{overview.gapSources.length}</span>}
          hint={t.gapHint}
          sub={overview.gapSources.length > 0 ? overview.gapSources.slice(0, 2).map((g) => g.domain).join(", ") : t.gapNone}
        />
      </StatGrid>

      {changes && (changes.newSources.length > 0 || changes.goneSources.length > 0) && (
        <Surface className="mt-3 px-5 py-4 text-[13.5px] leading-relaxed">
          {changes.newSources.length > 0 && (
            <p>
              <span className="font-semibold">{t.newSince(periodName(lang, changes.previous!.period, changes.previous!.label))}</span>{" "}
              <span className="text-muted-foreground">{changes.newSources.map((s) => `${s.domain} (${s.count})`).join(", ")}.</span>
            </p>
          )}
          {changes.goneSources.length > 0 && (
            <p className={cn(changes.newSources.length > 0 && "mt-1")}>
              <span className="font-semibold">{common.noLongerCited}</span>{" "}
              <span className="text-muted-foreground">{changes.goneSources.map((s) => `${s.domain} (${s.count})`).join(", ")}.</span>
            </p>
          )}
        </Surface>
      )}

      <SectionHead
        title={t.readingTitle}
        sub={t.readingSub}
        hint={attributed ? t.readingHintAttributed : t.readingHintCo}
      />
      <Surface className="p-5">
        <div className="flex flex-col gap-8 lg:flex-row">
          <div className="shrink-0">
            <Donut
              slices={[...byCategory.entries()].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label: CATEGORY_SHORT[label], value }))}
              center={String(overview.totalCitations)}
              centerLabel={t.citationsCenter}
              maxSlices={6}
              size={156}
              className="lg:flex-col lg:items-start"
            />
          </div>
          <div className="min-w-0 flex-1 overflow-x-auto">
            <table className="w-full min-w-[520px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border text-left text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="py-2.5">{t.colDomain}</th>
                  <th className="py-2.5">{t.colType}</th>
                  <th className="py-2.5 pr-2"> </th>
                  <th className="py-2.5 text-right">{t.colCited}</th>
                  <th className="py-2.5 pl-3 text-right">{attributed ? t.colBacks : t.colAlongside}</th>
                </tr>
              </thead>
              <tbody>
                {domains.slice(0, 14).map((d) => {
                  const isOwn = ownSourceSet.has(d.domain);
                  const backs = attributed ? (d.backsYou ?? 0) : d.runsWithOwnMention;
                  return (
                    <tr key={d.domain} className={cn("border-b border-border/60 last:border-b-0", isOwn && "text-brand")}>
                      <td className="max-w-[200px] truncate py-2.5 font-medium" title={d.domain}>
                        {d.domain}
                        {isOwn && <span className="ml-1.5 text-[10.5px] font-semibold uppercase tracking-wide">{t.backsYouBadge}</span>}
                      </td>
                      <td className="py-2.5">
                        <Chip className="rounded-md" title={t.categoryFull[d.category]}>
                          <i aria-hidden className="inline-block size-1.5 rounded-full" style={{ background: CATEGORY_COLOR[d.category] }} />
                          <span className="text-muted-foreground">{CATEGORY_SHORT[d.category]}</span>
                        </Chip>
                      </td>
                      <td className="w-[26%] py-2.5 pr-2">
                        <MiniBar value={d.total} max={max} color={CATEGORY_COLOR[d.category]} />
                      </td>
                      <td className="text-numeric py-2.5 text-right font-semibold">{d.total}</td>
                      <td className={cn("text-numeric py-2.5 pl-3 text-right", backs > 0 ? "font-medium text-positive" : "text-muted-foreground")}>
                        {backs > 0 ? `${backs}×` : common.never}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </Surface>

      <SectionHead
        id="gaps"
        title={t.gapsTitle}
        sub={attributed ? t.gapsSubAttributed : t.gapsSubCo}
      />
      <Surface className="overflow-hidden">
        {overview.gapSources.length === 0 ? (
          <p className="px-5 py-5 text-[13.5px] text-muted-foreground">{t.gapsEmpty}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-[13.5px]">
              <thead>
                <tr className="border-b border-border text-left text-[11.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                  <th className="px-5 py-3">{t.colSource}</th>
                  <th className="px-3 py-3">{t.colType}</th>
                  <th className="px-3 py-3 text-right">{t.colAnswers}</th>
                  <th className="px-3 py-3">{t.colBacksRivals}</th>
                  <th className="px-5 py-3">{t.colWhat}</th>
                </tr>
              </thead>
              <tbody>
                {overview.gapSources.map((g) => (
                  <tr key={g.domain} className="border-b border-border/60 align-top last:border-b-0">
                    <td className="px-5 py-3 font-medium">{g.domain}</td>
                    <td className="px-3 py-3 text-muted-foreground">{g.ownerRival ? t.rivalSite : CATEGORY_SHORT[g.category]}</td>
                    <td className="text-numeric px-3 py-3 text-right font-semibold">{g.count}</td>
                    <td className="px-3 py-3 text-muted-foreground">{g.rivals.join(", ")}</td>
                    <td className="px-5 py-3 leading-relaxed text-muted-foreground">{gapAction(g)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Surface>
    </>
  );
}
