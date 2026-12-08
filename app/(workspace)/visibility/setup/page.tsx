import type { Metadata } from "next";
import Link from "next/link";
import { Fragment } from "react";

import { AssistantTag, Eyebrow, SectionHead, Surface } from "@/components/panel/ui";
import { buttonVariants } from "@/components/ui/button";
import { LoadError } from "@/components/visibility/frame";
import { GscConnect } from "@/components/visibility/gsc-connect";
import { MeasurePanel, type BatteryPrompt } from "@/components/visibility/measure-panel";
import { formatDay, methodLabel, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import { getPanelLang } from "@/lib/panel-lang";
import { gscServiceEmail } from "@/lib/google/search-console";
import { addDays, weekStartOf } from "@/lib/periods";
import { getUserClient } from "@/lib/supabase/server";
import { ASSISTANT_LABEL, assistantsFor, isWeeklyTenant } from "@/lib/weekly-reports";
import {
  batteryGenerationConfigured,
  googleEngineConfigured,
  measurementConfigured,
  suggestPromptBattery,
} from "@/services/measurement";
import { nextMonthStart } from "@/services/reports";
import { loadVisibilityPage, type PageSearchParams } from "@/services/visibility-page";

export async function generateMetadata(): Promise<Metadata> {
  return { title: VISIBILITY_CONTENT[await getPanelLang()].meta.setup };
}

export default async function SetupPage({ searchParams }: { searchParams: PageSearchParams }) {
  const [{ session, profile, overview, gsc, canMeasure, isAdmin, monthlyRuns }, lang] = await Promise.all([
    loadVisibilityPage(searchParams),
    getPanelLang(),
  ]);
  if (overview.error) return <LoadError message={overview.error} lang={lang} />;
  const content = VISIBILITY_CONTENT[lang];
  const t = content.setup;

  const weekly = isWeeklyTenant(session.tenantId);
  const assistants = assistantsFor(session.tenantId);
  const nextRun = weekly ? addDays(weekStartOf(new Date()), 7) : nextMonthStart();

  // The measurement panel needs the saved battery, grouped by question type.
  let batteryPrompts: BatteryPrompt[] = [];
  let runsUsed = 0;
  if (canMeasure) {
    const supabase = await getUserClient();
    const [promptRows, used] = await Promise.all([
      supabase.from("visibility_prompts").select("id, text, language, active, intents(name, is_branded)").eq("tenant_id", session.tenantId).eq("active", true),
      supabase.rpc("visibility_runs_used", { p_tenant: session.tenantId }),
    ]);
    batteryPrompts = ((promptRows.data ?? []) as unknown as Array<{
      id: string;
      text: string;
      language: string | null;
      intents: { name: string; is_branded: boolean } | null;
    }>).map((row) => ({
      id: row.id,
      text: row.text,
      language: row.language ?? "en",
      intent: row.intents?.name ?? "unknown",
      isBranded: row.intents?.is_branded ?? false,
    }));
    runsUsed = typeof used.data === "number" ? used.data : 0;
  }
  const current = overview.current;
  const brandedCount = overview.prompts.filter((p) => p.isBranded).length;

  return (
    <>
      <SectionHead
        title={t.scheduleTitle}
        sub={t.scheduleSub}
        className="mt-0"
      />
      <div className="grid gap-3 lg:grid-cols-3">
        <Surface className="p-5">
          <Eyebrow>{t.cadence}</Eyebrow>
          <p className="mt-2 text-[20px] font-semibold tracking-tight">{weekly ? t.everyMonday : t.everyMonth}</p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {monthlyRuns > 0
              ? t.nextReport(formatDay(lang, `${nextRun}T00:00:00.000Z`), weekly)
              : t.scheduledPart}
          </p>
          <Link href="/reports" className="mt-3 inline-block text-[13px] font-medium text-brand hover:underline">
            {content.common.reportHistory}
          </Link>
        </Surface>
        <Surface className="p-5">
          <Eyebrow>{t.assistantsAsked}</Eyebrow>
          <ul className="mt-2.5 flex flex-col gap-2 text-[14px]">
            {assistants.map((a) => (
              <li key={a}>
                <AssistantTag platform={a === "google" ? "google_aio" : "chatgpt"} name={ASSISTANT_LABEL[a]} />
                <p className="mt-0.5 pl-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
                  {a === "google" ? t.googleDesc : t.chatgptDesc}
                </p>
              </li>
            ))}
          </ul>
        </Surface>
        <Surface className="p-5">
          <Eyebrow>{t.questions}</Eyebrow>
          <p className="mt-2 text-[20px] font-semibold tracking-tight">
            {rich(t.inBattery, {
              n: <span className="text-numeric">{canMeasure ? batteryPrompts.length : overview.prompts.length}</span>,
            })}
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
            {t.eachTwice}
            {brandedCount > 0 ? t.brandedOut(brandedCount) : ""}
          </p>
        </Surface>
      </div>

      {canMeasure ? (
        <>
          <SectionHead
            title={t.manualTitle}
            sub={t.manualSub}
          />
          <MeasurePanel
            prompts={batteryPrompts}
            suggestions={suggestPromptBattery({
              name: profile.name,
              category: profile.category,
              city: profile.city,
              district: profile.district,
              languages: profile.languages,
            })}
            hasKey={measurementConfigured()}
            canGenerate={batteryGenerationConfigured()}
            runsUsed={runsUsed}
            runsLimit={monthlyRuns}
            googleAvailable={googleEngineConfigured()}
            copy={content.measure}
          />
        </>
      ) : isAdmin ? (
        <Surface className="mt-6 flex flex-wrap items-center justify-between gap-3 px-5 py-4">
          <p className="text-[13.5px]">
            <span className="font-semibold">{t.readsOnly}</span>
            {t.readsOnlyRest}
          </p>
          <Link href="/billing" className={buttonVariants({ size: "sm", variant: "outline" })}>
            {content.common.seePlans}
          </Link>
        </Surface>
      ) : null}

      <SectionHead title={t.howTitle} sub={t.howSub} />
      <Surface className="p-5">
        <dl className="grid gap-x-8 gap-y-3 text-[13.5px] leading-relaxed sm:grid-cols-[190px_1fr]">
          {current && (
            <>
              <dt className="text-muted-foreground">{t.latest}</dt>
              <dd>
                {t.latestLine(
                  periodName(lang, current.period, current.label),
                  methodLabel(lang, current.method.label),
                  overview.prompts.length,
                  current.method.reps,
                  current.runs,
                )}
              </dd>
            </>
          )}
          {t.rules.map((rule) => (
            <Fragment key={rule.term}>
              <dt className="text-muted-foreground">{rule.term}</dt>
              <dd>{rule.text}</dd>
            </Fragment>
          ))}
        </dl>
      </Surface>

      {/* Platform-side configuration: the owner never sees Search Console numbers, the analysis does. */}
      {session.isPlatformAdmin && (
        <>
          <SectionHead
            title={t.dataSources}
            sub={gsc.connected ? t.gscConnected(gsc.siteUrl ?? "", gsc.lastSyncedOn ?? null, Boolean(gsc.lastError)) : t.gscNotConnected}
          />
          <Surface className="border-dashed p-5">
            <p className="mb-4 text-[13px] leading-relaxed text-muted-foreground">
              {t.gscNote}
              {gsc.error ? t.gscError(gsc.error) : ""}
            </p>
            <GscConnect serviceEmail={gscServiceEmail()} currentSiteUrl={gsc.siteUrl} copy={content.gsc} />
          </Surface>
        </>
      )}
    </>
  );
}
