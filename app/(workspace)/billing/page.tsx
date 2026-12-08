import { Check } from "lucide-react";
import type { Metadata } from "next";

import {
  ManageBillingButton,
  UpgradeButton,
} from "@/components/billing/plan-actions";
import {
  MetricCard,
  PageHeader,
  Panel,
  PanelHeader,
} from "@/components/common/surfaces";
import { canEditSettings, requireSession } from "@/lib/auth/session";
import { PLANS, formatEur } from "@/lib/billing";
import { fill, formatPanelDate, WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { stripeConfigured } from "@/lib/stripe";
import { cn } from "@/lib/utils";
import {
  getBillingSnapshot,
  getMeasurementUsage,
  syncCheckoutSession,
} from "@/services/billing";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].billing.metaTitle };
}

/** What a workspace can pick today. Starter and Pro are legacy: shown only to a workspace still on one. */
const SELF_SERVE_PLANS = [PLANS.free, PLANS.visibility, PLANS.unlimited];
const LEGACY_PLANS: string[] = [PLANS.starter.id, PLANS.pro.id];

export default async function BillingPage({
  searchParams,
}: PageProps<"/billing">) {
  const session = await requireSession();

  // Back from Stripe Checkout: confirm the payment with Stripe and activate
  // the plan before rendering, so the page the buyer lands on is already paid.
  const params = await searchParams;
  const checkoutSessionId =
    typeof params.session_id === "string" ? params.session_id : null;
  const justUpgraded = checkoutSessionId
    ? await syncCheckoutSession(checkoutSessionId, session.tenantId)
    : false;

  const [snapshot, usage, lang] = await Promise.all([
    getBillingSnapshot(),
    getMeasurementUsage(),
    getPanelLang(),
  ]);
  const c = WORKSPACE_CONTENT[lang].billing;
  const stripeReady = stripeConfigured();
  const isAdmin = canEditSettings(session.role);
  const agencyManaged = snapshot.plan === "agency";
  const measures = PLANS[snapshot.effectivePlan].monthlyRuns > 0;

  return (
    <>
      <PageHeader
        title={c.title}
        description={agencyManaged ? c.descriptionAgency : c.description}
      />

      {justUpgraded && (
        <div className="mb-4 rounded-md border border-positive/30 bg-positive-soft px-3 py-2.5 text-xs text-positive">
          {fill(c.confirmed, { plan: PLANS[snapshot.plan].name })}
          {measures ? c.confirmedUnlocked : c.confirmedEnd}
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard
          label={c.planLabel}
          value={PLANS[snapshot.plan].name}
          hint={
            snapshot.plan !== snapshot.effectivePlan
              ? fill(c.runningAs, { status: snapshot.status, plan: PLANS[snapshot.effectivePlan].name })
              : snapshot.status === "active" && snapshot.renewsAt
                ? fill(c.renews, { date: formatPanelDate(snapshot.renewsAt, lang) })
                : c.noSubscription
          }
        />
        <MetricCard
          label={c.usageLabel}
          value={measures ? `${usage.used} / ${usage.limit}` : c.notIncluded}
          hint={measures ? c.usageHint : c.usageHintLocked}
        />
        <MetricCard
          label={c.reportLabel}
          value={measures ? c.included : c.notIncluded}
          hint={measures ? c.reportHint : c.reportHintLocked}
        />
      </div>

      {!agencyManaged && (
        <Panel className="mt-4">
          <PanelHeader
            title={c.plansTitle}
            description={stripeReady ? c.plansDescription : c.plansDescriptionOff}
          />
          <div
            className={cn(
              "grid gap-px bg-border sm:grid-cols-2",
              LEGACY_PLANS.includes(snapshot.plan) ? "lg:grid-cols-4" : "lg:grid-cols-3",
            )}
          >
            {(LEGACY_PLANS.includes(snapshot.plan)
              ? [PLANS[snapshot.plan], ...SELF_SERVE_PLANS]
              : SELF_SERVE_PLANS
            ).map((plan) => {
              const current = snapshot.plan === plan.id;
              return (
                <div
                  key={plan.id}
                  className={cn(
                    "flex flex-col bg-card p-4",
                    current && "ring-1 ring-inset ring-brand/40",
                  )}
                >
                  <div className="flex items-baseline justify-between">
                    <h3 className="text-sm font-semibold">{plan.name}</h3>
                    <p className="text-numeric text-sm">
                      {plan.priceCents === 0
                        ? "0 €"
                        : `${formatEur(plan.priceCents)} ${c.perMonth}`}
                    </p>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{plan.blurb}</p>
                  <ul className="mt-3 flex flex-1 flex-col gap-1.5">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex gap-1.5 text-xs">
                        <Check className="mt-0.5 size-3 shrink-0 text-positive" />
                        <span className="text-muted-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  {isAdmin && plan.id !== "free" && (
                    <div className="mt-4">
                      <UpgradeButton
                        plan={plan.id}
                        current={current}
                        stripeReady={stripeReady}
                        labels={c.actions}
                      />
                    </div>
                  )}
                  {isAdmin && plan.id === "free" && current && (
                    <p className="mt-4 text-center text-xs text-muted-foreground">
                      {c.currentPlan}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </Panel>
      )}

      {!agencyManaged && isAdmin && (
        <Panel className="mt-4">
          <PanelHeader
            title={c.invoicesTitle}
            description={c.invoicesDescription}
          />
          <div className="p-4">
            <ManageBillingButton stripeReady={stripeReady} labels={c.actions} />
          </div>
        </Panel>
      )}
    </>
  );
}
