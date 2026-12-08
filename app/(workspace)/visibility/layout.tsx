import { Lock } from "lucide-react";
import Link from "next/link";
import { Suspense, type ReactNode } from "react";

import { EmptyState, PageHeader, Panel } from "@/components/common/surfaces";
import { PageTabs } from "@/components/panel/page-tabs";
import { SeriesSwitcher } from "@/components/panel/series-switcher";
import { buttonVariants } from "@/components/ui/button";
import { ProgressStrip, visibilityTabs } from "@/components/visibility/frame";
import { TabIntro } from "@/components/visibility/tab-intro";
import { requireBusinessProfile } from "@/lib/auth/workspace";
import { PLANS } from "@/lib/billing";
import { methodLabel, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { PANEL_DICTS } from "@/lib/panel-i18n";
import { getPanelLang } from "@/lib/panel-lang";
import { getBillingSnapshot } from "@/services/billing";
import { getVisibilityOverview } from "@/services/visibility";

/** Measurement runs live inside server actions invoked from these routes. */
export const maxDuration = 60;

/**
 * The frame every AI Visibility view shares: title, tabs, the assistant
 * switcher and the note that a report is still being measured. The views
 * below it each answer one question about the same measurement.
 */
export default async function VisibilityLayout({ children }: { children: ReactNode }) {
  const [, billing, lang] = await Promise.all([
    requireBusinessProfile(),
    getBillingSnapshot(),
    getPanelLang(),
  ]);
  const dict = PANEL_DICTS[lang];
  const plan = PLANS[billing.effectivePlan];
  const canRead = plan.monthlyRuns > 0 || billing.effectivePlan === "pro";

  const header = (
    <PageHeader title={dict.visibility.title} description={dict.visibility.description} />
  );

  if (!canRead) {
    return (
      <>
        {header}
        <Panel>
          <EmptyState
            icon={Lock}
            title={dict.visibility.locked.title}
            description={dict.visibility.locked.description}
          />
          <div className="flex justify-center pb-6">
            <Link href="/billing" className={buttonVariants({ size: "sm" })}>
              {dict.visibility.locked.cta}
            </Link>
          </div>
        </Panel>
      </>
    );
  }

  // The default overview only feeds the switcher and the progress note; the
  // ledger behind it is read once per request and shared with the view.
  const overview = await getVisibilityOverview();
  // The switcher is a client component: it gets the method and period already in the panel language.
  const series = overview.series.map((s) => ({
    ...s,
    label: methodLabel(lang, s.label),
    latest: { ...s.latest, label: periodName(lang, s.latest.period, s.latest.label) },
  }));

  return (
    <>
      {header}
      <Suspense fallback={<div className="mb-6 h-[41px] border-b border-border" />}>
        <PageTabs tabs={visibilityTabs(dict)} keep={["series", "period"]} label={dict.visibility.title} />
      </Suspense>
      <TabIntro intros={dict.visibility.intros} />
      {overview.inProgress && <ProgressStrip progress={overview.inProgress} lang={lang} />}
      <Suspense fallback={null}>
        <SeriesSwitcher
          series={series}
          defaultId={overview.current?.seriesId ?? null}
          copy={VISIBILITY_CONTENT[lang].panel.switcher}
        />
      </Suspense>
      {children}
    </>
  );
}
