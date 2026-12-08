import type { Metadata } from "next";
import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { requireSession } from "@/lib/auth/session";
import { fill, WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getRepository } from "@/lib/repositories";

/**
 * Authenticated surfaces read cookies and must never be prerendered. Without
 * this, a build in an environment that has no Supabase configuration tries to
 * render them as static pages and fails, instead of deploying an app that
 * reports the missing configuration at runtime.
 */
export const dynamic = "force-dynamic";


export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].onboarding.metaTitle };
}

export default async function OnboardingPage() {
  await requireSession();
  const repo = await getRepository();
  const [profile, tenant, lang] = await Promise.all([
    repo.getBusinessProfile(),
    repo.getTenant(),
    getPanelLang(),
  ]);
  const c = WORKSPACE_CONTENT[lang].onboarding;

  return (
    <div className="mx-auto min-h-screen w-full max-w-3xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <Logo size={30} wordmarkClassName="text-base" />
        <h1 className="mt-6 text-xl font-semibold tracking-tight">
          {fill(c.title, { name: tenant.name })}
        </h1>
        <p className="mt-1 max-w-xl text-sm text-muted-foreground">
          {c.intro}
        </p>
      </header>

      <OnboardingWizard profile={profile} labels={c.wizard} />

      <p className="mt-6 text-xs text-muted-foreground">
        {c.skipBefore}{" "}
        <Link href="/overview" className="text-brand hover:underline">
          {c.skipLink}
        </Link>
        {c.skipAfter}
      </p>
    </div>
  );
}
