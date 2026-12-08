import type { Metadata } from "next";

import { PageHeader } from "@/components/common/surfaces";
import { Bars, Card, ErrorCard, Kpi, Kpis, NoSite, QHead, SplitBars, Verdict } from "@/components/stats/blocks";
import { WebsiteTabs } from "@/components/stats/website-tabs";
import { fill, relabel, WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getStatsSnapshot } from "@/services/stats";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].conversions.metaTitle };
}

/** Both groups need a few visitors before a comparison means anything. */
const MIN_GROUP = 10;

export default async function ConversionsPage() {
  const [s, lang] = await Promise.all([getStatsSnapshot(), getPanelLang()]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.conversions;
  const days = { days: s.days };
  const period = fill(t.common.lastDays, days);
  const compare = fill(t.common.comparedWith, days);
  const kpi = { hintLabel: t.common.hintLabel, noPreviousLabel: t.common.noPrevious };
  const rates = { ai: s.aiConversionRate, rest: s.restConversionRate };
  const comparison =
    s.aiVisitors < MIN_GROUP || s.restVisitors < MIN_GROUP
      ? s.aiVisitors === 0
        ? null
        : fill(c.tooFew, { n: s.aiVisitors })
      : s.aiConversionRate > s.restConversionRate
        ? fill(c.more, rates)
        : s.aiConversionRate < s.restConversionRate
          ? fill(c.less, rates)
          : fill(c.equal, rates);
  return (
    <>
      <PageHeader title={t.overview.title} description={c.description} />
      <WebsiteTabs labels={t.websiteTabs} />
      {s.error && <ErrorCard message={s.error} copy={t.common.error} />}
      {!s.site ? (
        s.error ? null : <NoSite text={t.common.noSite} />
      ) : (
        <>
          <Kpis>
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
            <Kpi
              {...kpi}
              label={c.aiActLabel}
              value={`${s.aiConversionRate}%`}
              highlight
              sub={fill(c.aiActSub, { n: s.aiConverting, total: s.aiVisitors })}
              hint={fill(c.aiActHint, days)}
            />
            <Kpi
              {...kpi}
              label={c.restActLabel}
              value={`${s.restConversionRate}%`}
              sub={fill(c.restActSub, { n: s.restConverting, total: s.restVisitors })}
              hint={c.restActHint}
            />
            <Kpi
              {...kpi}
              label={fill(t.common.conversionsDays, days)}
              value={s.conversions}
              delta={s.delta.conversions}
              deltaLabel={compare}
              hint={c.conversionsHint}
            />
          </Kpis>
          {comparison && (
            <Verdict tone={s.aiConversionRate > s.restConversionRate && s.aiVisitors >= MIN_GROUP ? "positive" : "neutral"}>
              {comparison}
            </Verdict>
          )}

          <QHead step={1} title={c.q1Title} period={period} sub={c.q1Sub} hint={c.q1Hint} hintLabel={t.common.hintLabel} />
          <Card>
            <SplitBars items={relabel(s.conversionsSplit, t.common.eventLabels)} legend={c.legend} empty={c.q1Empty} />
          </Card>

          <QHead step={2} title={c.q2Title} period={period} sub={c.q2Sub} hint={c.q2Hint} hintLabel={t.common.hintLabel} />
          <Card>
            <Bars items={relabel(s.engagement, t.common.eventLabels)} muted empty={c.q2Empty} />
          </Card>
        </>
      )}
    </>
  );
}
