import type { Metadata } from "next";

import { PageHeader } from "@/components/common/surfaces";
import { Bars, Card, ErrorCard, NoSite, QHead, Sparkline, Verdict } from "@/components/stats/blocks";
import { WebsiteTabs } from "@/components/stats/website-tabs";
import { fill, relabel, WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getStatsSnapshot, KNOWN_ASSISTANTS } from "@/services/stats";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].traffic.metaTitle };
}

/** "ChatGPT", "ChatGPT and Gemini", "ChatGPT, Gemini and Claude". */
function listNames(names: string[], and: string): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")}${and}${names[names.length - 1]}`;
}

export default async function TrafficPage() {
  const [s, lang] = await Promise.all([getStatsSnapshot(), getPanelLang()]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.traffic;
  const period = fill(t.common.lastDays, { days: s.days });
  const trends = new Map(s.assistantTrends.map((a) => [a.label, a.points]));
  const sending = s.assistants.filter((a) => a.value > 0).map((a) => a.label);
  const silent = KNOWN_ASSISTANTS.filter((name) => !sending.includes(name));
  const verdict =
    sending.length === 0
      ? null
      : silent.length === 0
        ? c.verdictAll
        : fill(c.verdictSome, {
            sending: listNames(sending, c.and),
            verb: sending.length === 1 ? c.sendOne : c.sendMany,
            silent: listNames(silent, c.and),
            verb2: silent.length === 1 ? c.notOne : c.notMany,
          });
  return (
    <>
      <PageHeader title={t.overview.title} description={c.description} />
      <WebsiteTabs labels={t.websiteTabs} />
      {s.error && <ErrorCard message={s.error} copy={t.common.error} />}
      {!s.site ? (
        s.error ? null : <NoSite text={t.common.noSite} />
      ) : (
        <>
          <QHead step={1} title={c.q1Title} period={period} sub={c.q1Sub} hint={c.q1Hint} hintLabel={t.common.hintLabel} />
          <Card>
            <Bars
              items={s.assistants}
              empty={c.q1Empty}
              aside={(item) => (
                <Sparkline values={trends.get(item.label) ?? []} label={fill(c.sparkLabel, { name: item.label, days: s.days })} />
              )}
            />
            {verdict && <Verdict tone={silent.length === 0 ? "positive" : "caution"}>{verdict}</Verdict>}
          </Card>

          <QHead step={2} title={c.q2Title} period={period} sub={c.q2Sub} hint={c.q2Hint} hintLabel={t.common.hintLabel} />
          <Card>
            <Bars items={s.aiLanding} empty={c.q2Empty} />
          </Card>

          <QHead step={3} title={c.q3Title} period={period} sub={c.q3Sub} hint={c.q3Hint} hintLabel={t.common.hintLabel} />
          <Card>
            <Bars items={relabel(s.channels, t.common.channelLabels)} pct empty={c.q3Empty} />
          </Card>
        </>
      )}
    </>
  );
}
