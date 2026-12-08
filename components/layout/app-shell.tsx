import Link from "next/link";
import type { ReactNode } from "react";

import { PinMark } from "@/components/brand/logo";
import { MobileNav } from "@/components/layout/mobile-nav";
import { SidebarNav } from "@/components/layout/sidebar";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { UserMenu } from "@/components/layout/user-menu";
import type { Session } from "@/lib/auth/session";
import { WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import type { PanelLang } from "@/lib/panel-i18n";
import type { BusinessProfile } from "@/types/domain";

export function AppShell({
  session,
  profile,
  siteDomain,
  siteModules,
  lang = "en",
  children,
}: {
  session: Session;
  profile: BusinessProfile | null;
  /** The linked traffic site's domain, shown under the workspace name. */
  siteDomain?: string | null;
  /** Optional per-site modules to show in the nav (e.g. the Belmont survey). */
  siteModules?: string[];
  /** Panel language from the cookie; labels the nav and the toggle. */
  lang?: PanelLang;
  children: ReactNode;
}) {
  const shell = WORKSPACE_CONTENT[lang].appShell;
  const location = profile
    ? [profile.district, profile.city].filter(Boolean).join(", ")
    : shell.setupNotFinished;

  return (
    <div className="min-h-screen bg-background">
      <div aria-hidden className="glass-ambient" />
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 flex-col border-r border-sidebar-border bg-sidebar/70 backdrop-blur-2xl lg:flex">
        <div className="flex h-14 items-center gap-2 px-5">
          <PinMark size={17} className="text-foreground" />
          <span className="text-[15px] font-semibold tracking-tight">toodip</span>
        </div>
        <div className="glass-chip mx-3 mb-3 rounded-xl px-3.5 py-3">
          <p className="truncate text-[14px] font-semibold leading-tight">{session.tenantName}</p>
          <p className="mt-1 truncate text-[12px] leading-tight text-muted-foreground">
            {siteDomain ?? location}
          </p>
        </div>

        <div className="flex-1 overflow-y-auto">
          <SidebarNav
            isPlatformAdmin={session.isPlatformAdmin}
            hasBusinessProfile={Boolean(profile)}
            siteModules={siteModules}
            lang={lang}
          />
        </div>

        {!profile && (
          <div className="border-t border-sidebar-border px-3 py-3">
            <div className="rounded-md border border-border bg-card px-2.5 py-2">
              <p className="text-[11px] font-medium">
                {session.isPlatformAdmin ? shell.platformConsole : shell.setupNotFinished}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                {session.isPlatformAdmin ? shell.platformConsoleHint : shell.setupHint}
              </p>
            </div>
          </div>
        )}

        {session.isPlatformAdmin && session.workspaces.length > 1 && (
          <div className="border-t border-sidebar-border px-3 py-3">
            <p className="px-1 pb-1.5 text-[11px] font-medium text-muted-foreground">
              {shell.workingIn}
            </p>
            <Link
              href="/clients"
              className="flex items-center justify-between gap-2 rounded-md border border-border bg-card px-2.5 py-2 text-xs transition-colors hover:bg-accent"
            >
              <span className="truncate font-medium">{session.tenantName}</span>
              <span className="shrink-0 text-muted-foreground">{shell.switch}</span>
            </Link>
          </div>
        )}
      </aside>

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border/50 bg-background/60 px-4 backdrop-blur-xl sm:px-6">
          <div className="lg:hidden">
            <MobileNav
              workspaceName={session.tenantName}
              isPlatformAdmin={session.isPlatformAdmin}
              hasBusinessProfile={Boolean(profile)}
              siteModules={siteModules}
              lang={lang}
            />
          </div>

          <Link href={session.homePath} className="text-sm font-medium lg:hidden">
            {session.tenantName}
          </Link>

          <div className="ml-auto flex items-center gap-2">
            <LanguageToggle lang={lang} />
            <ThemeToggle />
            <UserMenu
              fullName={session.fullName}
              email={session.email}
              initials={session.initials}
              role={session.role}
              workspaces={session.workspaces}
              activeWorkspaceId={session.tenantId}
              canSwitchWorkspace={session.isPlatformAdmin}
              labels={WORKSPACE_CONTENT[lang].userMenu}
            />
          </div>
        </header>

        <main className="panel-in mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:px-10">{children}</main>
      </div>
    </div>
  );
}
