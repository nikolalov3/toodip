import type { Metadata } from "next";

import { Chip, EmptyNote, SectionHead, Surface } from "@/components/panel/ui";
import { AnswerText } from "@/components/visibility/answer-text";
import { LoadError, MeasurementLine, NoMeasurements } from "@/components/visibility/frame";
import { SaysCard } from "@/components/visibility/says-card";
import { VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { getPanelLang } from "@/lib/panel-lang";
import { cn } from "@/lib/utils";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.answers };
}

export default async function AnswersPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ overview, profile, canMeasure }, lang] = await Promise.all([loadVisibilityPage(searchParams), getPanelLang()]);
  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  if (!overview.hasData || !overview.current) return <NoMeasurements canMeasure={canMeasure} lang={lang} />;
  const t = VISIBILITY_CONTENT[lang].answers;

  const named = overview.recentRuns.filter((run) => run.mentionedOwn).length;

  return (
    <>
      <MeasurementLine overview={overview} profile={profile} lang={lang} />

      <SectionHead
        title={t.saysTitle}
        sub={t.saysSub}
        hint={t.saysHint}
        className="mt-0"
      />
      <SaysCard
        venueName={profile.name}
        quotes={overview.quotes}
        descriptors={overview.descriptors}
        rival={overview.rivalDescriptors}
        lang={lang}
      />

      <SectionHead
        title={t.listTitle}
        sub={t.listSub(overview.recentRuns.length, overview.recentRunsTotal, named)}
        hint={t.listHint}
      />
      {overview.recentRuns.length === 0 ? (
        <EmptyNote>{t.empty}</EmptyNote>
      ) : (
        <Surface className="overflow-hidden">
          <ul className="divide-y divide-border/60">
            {overview.recentRuns.map((run) => (
              <li key={run.id}>
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-start gap-3 px-5 py-3 hover:bg-muted/40">
                    <Chip className={cn("mt-0.5 shrink-0", run.mentionedOwn ? "bg-positive-soft text-positive" : "bg-muted text-muted-foreground")}>
                      {run.mentionedOwn ? t.namesYou : t.absent}
                    </Chip>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14px] font-medium group-open:text-brand">{run.prompt}</span>
                      <span className="mt-0.5 block truncate text-[12.5px] text-muted-foreground">
                        {run.intent}
                        {run.mentions.length > 0 ? t.names(run.mentions.slice(0, 5).join(", "), run.mentions.length - 5) : ""}
                      </span>
                    </span>
                  </summary>
                  <div className="border-t border-border/60 bg-muted/25 px-5 py-4">
                    {run.responseText ? <AnswerText text={run.responseText} /> : <p className="text-[13px] text-muted-foreground">{t.noText}</p>}
                    {run.citations.length > 0 && (
                      <p className="mt-3 border-t border-border/60 pt-3 text-[12.5px] text-muted-foreground">
                        <span className="font-medium text-foreground">{t.cited}</span> {run.citations.join(", ")}
                      </p>
                    )}
                  </div>
                </details>
              </li>
            ))}
          </ul>
        </Surface>
      )}

      <SectionHead title={t.everyTitle} sub={t.everySub} />
      <Surface className="overflow-hidden">
        <ul className="max-h-[520px] divide-y divide-border/60 overflow-y-auto">
          {overview.prompts.map((prompt) => (
            <li key={prompt.text} className="flex items-baseline justify-between gap-4 px-5 py-2.5 text-[13.5px]">
              <span className="min-w-0">
                <span className="block">{prompt.text}</span>
                <span className="block text-[12px] text-muted-foreground">
                  {prompt.intent} · {prompt.language.toUpperCase()}
                  {prompt.isBranded && <span className="ml-1.5 text-caution">{t.brandedNote}</span>}
                </span>
              </span>
              <span className={cn("text-numeric shrink-0 text-[12.5px]", prompt.ownMentions > 0 ? "font-semibold text-positive" : "text-muted-foreground")}>
                {t.namedCount(prompt.ownMentions, prompt.runs)}
              </span>
            </li>
          ))}
        </ul>
      </Surface>
    </>
  );
}
