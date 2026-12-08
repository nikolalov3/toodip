import type { Metadata } from "next";

import { PageHeader } from "@/components/common/surfaces";
import { Bars, Card, ErrorCard, Kpi, Kpis, NoSite, QHead } from "@/components/stats/blocks";
import { TrendChart } from "@/components/stats/trend-chart";
import { WebsiteTabs } from "@/components/stats/website-tabs";
import { fill, WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getStatsSnapshot } from "@/services/stats";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].overview.metaTitle };
}

export default async function OverviewPage() {
  const [s, lang] = await Promise.all([getStatsSnapshot(), getPanelLang()]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.overview;
  const days = { days: s.days };
  const period = fill(t.common.lastDays, days);
  const compare = fill(t.common.comparedWith, days);
  const kpi = { hintLabel: t.common.hintLabel, noPreviousLabel: t.common.noPrevious };
  return (
    <>
      <PageHeader title={c.title} description={s.site ? fill(c.descriptionSite, { site: s.site.domain ?? s.site.name }) : c.descriptionNoSite} />
      <WebsiteTabs labels={t.websiteTabs} />
      {s.error && <ErrorCard message={s.error} copy={t.common.error} />}
      {!s.site ? (
        s.error ? null : <NoSite text={t.common.noSite} />
      ) : (
        <>
          <Kpis cols={5}>
            <Kpi
              {...kpi}
              label={fill(c.pageviewsLabel, days)}
              value={s.pageviews}
              delta={s.delta.pageviews}
              deltaLabel={compare}
              hint={fill(c.pageviewsHint, days)}
            />
            <Kpi
              {...kpi}
              label={fill(c.uniquesLabel, days)}
              value={s.uniques}
              delta={s.delta.uniques}
              deltaLabel={compare}
              hint={fill(c.uniquesHint, days)}
            />
            <Kpi
              {...kpi}
              label={<>{c.fromAiLabel} · {s.fromAiPct}%</>}
              value={s.fromAi}
              highlight
              delta={s.delta.fromAi}
              deltaLabel={compare}
              hint={fill(c.fromAiHint, days)}
            />
            <Kpi
              {...kpi}
              label={fill(t.common.conversionsDays, days)}
              value={s.conversions}
              highlight
              delta={s.delta.conversions}
              deltaLabel={compare}
              hint={c.conversionsHint}
            />
            <Kpi
              {...kpi}
              label={t.common.conversionRate}
              value={`${s.conversionRate}%`}
              delta={s.delta.conversionRate}
              deltaUnit={t.common.pts}
              deltaLabel={compare}
              sub={fill(t.common.ofVisitors, { n: s.convertingVisitors, total: s.uniques })}
              hint={fill(c.rateHint, days)}
            />
          </Kpis>
          {s.truncated && (
            <p className="mt-2 text-[12px] text-muted-foreground">{c.truncated}</p>
          )}

          <QHead step={1} title={c.q1Title} period={period} sub={c.q1Sub} hint={fill(c.q1Hint, days)} hintLabel={t.common.hintLabel} />
          <Card>
            <TrendChart points={s.trend} labels={t.trendChart} />
          </Card>

          <QHead step={2} title={c.q2Title} period={period} sub={c.q2Sub} />
          <Card>
            <Bars items={s.pages} muted empty={c.q2Empty} />
          </Card>
        </>
      )}
    </>
  );
}
