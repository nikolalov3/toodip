import type { Metadata } from "next";
import Link from "next/link";

import { PageHeader } from "@/components/common/surfaces";
import { Card, ErrorCard, MiniBars, NoSite, QHead, Verdict } from "@/components/stats/blocks";
import { WebsiteTabs } from "@/components/stats/website-tabs";
import { fill, formatPanelDate, WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getStatsSnapshot, KEY_BOTS, type BotActivity } from "@/services/stats";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].bots.metaTitle };
}

function findBot(activity: BotActivity[], name: string): BotActivity | undefined {
  const needle = name.toLowerCase();
  return activity.find((b) => b.bot.toLowerCase().includes(needle));
}

export default async function BotsPage() {
  const [s, lang] = await Promise.all([getStatsSnapshot(), getPanelLang()]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.bots;
  const period = fill(t.common.lastDays, { days: s.days });
  const verdicts = KEY_BOTS.map(({ bot, assistant }) => {
    const seen = findBot(s.botActivity, bot);
    if (seen && seen.total > 0) return null;
    if (seen?.last) {
      return fill(c.lastSeen, { bot, date: formatPanelDate(seen.last, lang), assistant });
    }
    return fill(c.missing, { bot, days: s.days, assistant });
  }).filter((line): line is string => line !== null);
  const installLink = (
    <Link href="/install" className="text-brand underline-offset-2 hover:underline">
      {c.installLink}
    </Link>
  );
  return (
    <>
      <PageHeader title={t.overview.title} description={c.description} />
      <WebsiteTabs labels={t.websiteTabs} />
      {s.error && <ErrorCard message={s.error} copy={t.common.error} />}
      {!s.site ? (
        s.error ? null : <NoSite text={t.common.noSite} />
      ) : (
        <>
          <QHead
            step={1}
            title={c.q1Title}
            period={period}
            sub={fill(c.q1Sub, { weeks: s.botWeeks })}
            hint={c.q1Hint}
            hintLabel={t.common.hintLabel}
          />
          <Card>
            {s.botActivity.length === 0 ? (
              <p className="py-2 text-[13px] text-muted-foreground">
                {fill(c.noneBefore, { weeks: s.botWeeks })} {installLink}.
              </p>
            ) : (
              <>
                <p className="mb-2 flex justify-between gap-4 text-[12px] text-muted-foreground">
                  <span>{c.colCrawler}</span>
                  <span>{fill(c.colFetches, { days: s.days })}</span>
                </p>
                <ul className="divide-y divide-border">
                  {s.botActivity.map((b) => (
                    <li key={b.bot} className="py-3 first:pt-0 last:pb-0 text-[13px]">
                      <div className="flex items-center gap-3">
                        <span className="min-w-0 flex-1 truncate font-medium text-foreground" title={b.bot}>
                          {b.bot}
                        </span>
                        <MiniBars values={b.weeks} label={fill(c.miniLabel, { bot: b.bot, weeks: s.botWeeks })} />
                        <b className="text-numeric min-w-[40px] text-right font-semibold">{b.total}</b>
                      </div>
                      <p className="mt-1 text-muted-foreground">
                        {b.last ? fill(c.lastFetch, { date: formatPanelDate(b.last, lang) }) : c.lastUnknown}
                        {b.paths.length > 0 &&
                          fill(c.reads, { paths: b.paths.map((p) => `${p.label} (${p.value})`).join(", ") })}
                      </p>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <QHead step={2} title={c.q2Title} period={period} sub={c.q2Sub} />
          <Card>
            {verdicts.length === 0 ? (
              <Verdict tone="positive">{fill(c.allGood, { days: s.days })}</Verdict>
            ) : (
              verdicts.map((line) => (
                <Verdict key={line} tone="caution">
                  {line}
                </Verdict>
              ))
            )}
            <p className="mt-4 text-[13px] text-muted-foreground">
              {c.footBefore} {installLink}.
            </p>
          </Card>
        </>
      )}
    </>
  );
}
