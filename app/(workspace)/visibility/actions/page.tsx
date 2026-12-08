import type { Metadata } from "next";

import { Chip, Delta, pct, SectionHead, Surface } from "@/components/panel/ui";
import { LoadError, MeasurementLine, NoMeasurements } from "@/components/visibility/frame";
import { LogChangeForm } from "@/components/visibility/log-change-form";
import { PlanCard } from "@/components/visibility/plan-card";
import { formatDay, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { getPanelLang } from "@/lib/panel-lang";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.actions };
}

export default async function ActionsPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ overview, profile, query, canMeasure }, lang] = await Promise.all([loadVisibilityPage(searchParams), getPanelLang()]);
  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  if (!overview.hasData || !overview.current) return <NoMeasurements canMeasure={canMeasure} lang={lang} />;
  const t = VISIBILITY_CONTENT[lang].actionsPage;
  const KIND_LABELS: Record<string, string> = t.kinds;

  return (
    <>
      <MeasurementLine overview={overview} profile={profile} lang={lang} />

      <SectionHead
        title={t.title}
        sub={t.sub}
        hint={t.hint}
        className="mt-0"
      />
      <PlanCard actions={overview.actions} categoryRuns={overview.current.categoryRuns} query={query} lang={lang} />

      <SectionHead
        id="changes"
        title={t.changesTitle}
        sub={t.changesSub}
        hint={t.changesHint}
      />
      <Surface className="overflow-hidden">
        <div className="border-b border-border">
          <LogChangeForm copy={VISIBILITY_CONTENT[lang].logChange} />
        </div>
        {overview.interventions.length === 0 ? (
          <p className="px-5 py-6 text-center text-[13.5px] text-muted-foreground">{t.empty}</p>
        ) : (
          <ul className="divide-y divide-border/60">
            {overview.interventions.map((item) => {
              const delta = item.before && item.after ? Math.round(item.after.score * 100) - Math.round(item.before.score * 100) : null;
              return (
                <li key={item.id} className="flex flex-col gap-3 px-5 py-3.5 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[12.5px] text-muted-foreground">
                      <Chip className="bg-muted text-foreground">{KIND_LABELS[item.kind] ?? item.kind}</Chip>
                      <span>{formatDay(lang, `${item.performedOn}T00:00:00.000Z`)}</span>
                    </div>
                    <p className="mt-1.5 text-[14px] leading-relaxed">{item.description}</p>
                  </div>
                  <div className="shrink-0 text-[12.5px] text-muted-foreground sm:text-right">
                    {item.before ? (
                      <p>
                        {t.before} <span className="text-numeric font-semibold text-foreground">{pct(item.before.score)}</span> <span className="text-[12px]">({periodName(lang, item.before.period, item.before.label)})</span>
                      </p>
                    ) : (
                      <p>{t.noBefore}</p>
                    )}
                    {item.after ? (
                      <p className="mt-0.5">
                        {t.after} <span className="text-numeric font-semibold text-foreground">{pct(item.after.score)}</span> <span className="text-[12px]">({periodName(lang, item.after.period, item.after.label)})</span>
                        {delta !== null && <Delta value={delta} unit={VISIBILITY_CONTENT[lang].panel.pts} className="ml-2" />}
                      </p>
                    ) : (
                      <p className="mt-0.5">{t.notSince}</p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Surface>
      <p className="mt-2 text-[12.5px] text-muted-foreground">
        {t.footer}
      </p>
    </>
  );
}
