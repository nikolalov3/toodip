import type { Metadata } from "next";

import { Chip, Eyebrow, pct, SectionHead, StatGrid, StatTile, Surface } from "@/components/panel/ui";
import { LoadError, MeasurementLine, NoMeasurements } from "@/components/visibility/frame";
import { IntentRows } from "@/components/visibility/intent-rows";
import { periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import { getPanelLang } from "@/lib/panel-lang";
import { cn } from "@/lib/utils";
import type { QuestionStatus } from "@/services/visibility";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.questions };
}

const Q_STYLE: Record<QuestionStatus, string> = {
  reliable: "bg-positive-soft text-positive",
  flicker: "bg-caution-soft text-caution",
  absent: "bg-critical-soft text-critical",
  single: "bg-muted text-muted-foreground",
};

export default async function QuestionsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ overview, profile, canMeasure }, lang] = await Promise.all([loadVisibilityPage(searchParams), getPanelLang()]);
  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  if (!overview.hasData || !overview.current) return <NoMeasurements canMeasure={canMeasure} lang={lang} />;
  const t = VISIBILITY_CONTENT[lang].questions;
  const Q_LABEL: Record<QuestionStatus, string> = VISIBILITY_CONTENT[lang].common.statusQuestion;

  const types = overview.intents.filter((i) => !i.isBranded);
  const questions = types.flatMap((i) => i.questions.map((q) => ({ ...q, intent: i.name })));
  const count = (status: QuestionStatus) => questions.filter((q) => q.status === status).length;
  const present = types.filter((i) => i.status === "present").length;
  const flickerTypes = types.filter((i) => i.status === "flicker").length;
  const absentTypes = types.filter((i) => i.status === "none").length;
  const changes = overview.changes?.comparable ? overview.changes : null;
  const branded = overview.intents.filter((i) => i.isBranded);

  return (
    <>
      <MeasurementLine overview={overview} profile={profile} lang={lang} />

      <StatGrid>
        <StatTile
          label={t.presentLabel}
          value={
            <>
              {present}
              <span className="text-[17px] font-medium text-muted-foreground">{rich(t.ofN, { n: types.length })}</span>
            </>
          }
          accent
          hint={t.presentHint}
          sub={t.presentSub(flickerTypes, absentTypes)}
        />
        <StatTile
          label={t.reliableLabel}
          value={count("reliable")}
          hint={t.reliableHint}
          sub={t.reliableSub(questions.length)}
        />
        <StatTile
          label={t.flickerLabel}
          value={<span className={count("flicker") > 0 ? "text-caution" : undefined}>{count("flicker")}</span>}
          hint={t.flickerHint}
          sub={t.flickerSub}
        />
        <StatTile
          label={t.absentLabel}
          value={<span className={count("absent") > 0 ? "text-critical" : undefined}>{count("absent")}</span>}
          hint={t.absentHint}
          sub={t.absentSub}
        />
      </StatGrid>

      {changes && (changes.questionsWon.length > 0 || changes.questionsLost.length > 0 || changes.intents.length > 0) && (
        <>
          <SectionHead
            title={t.movedTitle(periodName(lang, changes.previous!.period, changes.previous!.label))}
            sub={t.movedSub}
            className="mt-8"
          />
          <div className="grid gap-3 lg:grid-cols-2">
            <Surface className="p-5">
              <Eyebrow className="text-positive">{t.won(changes.questionsWon.length)}</Eyebrow>
              {changes.questionsWon.length === 0 ? (
                <p className="mt-2 text-[13.5px] text-muted-foreground">{t.noWon}</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {changes.questionsWon.map((row) => (
                    <li key={row.text} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                      <span className="min-w-0">
                        {row.text} <span className="text-[12px] text-muted-foreground">· {row.intent}</span>
                      </span>
                      <span className="text-numeric shrink-0 text-[12.5px] text-muted-foreground">
                        {t.beforeAfter(row.before, row.after, row.runs)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Surface>
            <Surface className="p-5">
              <Eyebrow className="text-critical">{t.lost(changes.questionsLost.length)}</Eyebrow>
              {changes.questionsLost.length === 0 ? (
                <p className="mt-2 text-[13.5px] text-muted-foreground">{t.noLost}</p>
              ) : (
                <ul className="mt-2 flex flex-col gap-2">
                  {changes.questionsLost.map((row) => (
                    <li key={row.text} className="flex items-baseline justify-between gap-3 text-[13.5px]">
                      <span className="min-w-0">
                        {row.text} <span className="text-[12px] text-muted-foreground">· {row.intent}</span>
                      </span>
                      <span className="text-numeric shrink-0 text-[12.5px] text-muted-foreground">
                        {t.beforeAfter(row.before, row.after, row.runs)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </Surface>
          </div>
          <p className="mt-2 text-[12.5px] text-muted-foreground">
            {t.flipNote(overview.current.method.reps)}
          </p>
        </>
      )}

      <SectionHead
        title={t.standTitle}
        sub={overview.demandApplied ? t.standSubDemand : t.standSub}
        hint={t.standHint}
      />
      <Surface className="overflow-hidden">
        <IntentRows intents={types} lang={lang} />
      </Surface>

      <SectionHead title={t.everyTitle} sub={t.everySub} />
      <Surface className="overflow-hidden">
        <ul className="max-h-[560px] divide-y divide-border/60 overflow-y-auto">
          {[...questions]
            .sort((a, b) => b.own / b.runs - a.own / a.runs || a.text.localeCompare(b.text))
            .map((q) => (
              <li key={q.text} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 px-4 py-2.5 text-[13.5px]">
                <span className="min-w-0">
                  <span className="block truncate" title={q.text}>
                    {q.text}
                  </span>
                  <span className="block text-[12px] text-muted-foreground">
                    {q.intent} · {q.language.toUpperCase()}
                  </span>
                </span>
                <span className="text-numeric text-[12.5px] text-muted-foreground">
                  {q.own}/{q.runs} · {pct(q.own / Math.max(q.runs, 1))}
                </span>
                <Chip className={cn(Q_STYLE[q.status])}>{Q_LABEL[q.status]}</Chip>
              </li>
            ))}
        </ul>
      </Surface>

      {branded.length > 0 && (
        <>
          <SectionHead
            title={t.brandedTitle}
            sub={t.brandedSub}
          />
          <Surface className="overflow-hidden">
            <IntentRows intents={branded} lang={lang} />
          </Surface>
        </>
      )}
    </>
  );
}
