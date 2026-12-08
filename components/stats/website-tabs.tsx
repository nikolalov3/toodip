import { Suspense } from "react";

import { PageTabs } from "@/components/panel/page-tabs";
import { WEBSITE_TABS } from "@/lib/nav";

/**
 * The four views of the website module, as tabs under the page title. Labels
 * come from the page's dictionary (keyed by route); a missing one falls back
 * to the English label in lib/nav.ts.
 */
export function WebsiteTabs({
  labels,
}: {
  labels?: { label: string; tabs: Record<string, string> };
}) {
  const tabs = WEBSITE_TABS.map((tab) => ({ ...tab, label: labels?.tabs[tab.href] ?? tab.label }));
  return (
    <Suspense fallback={<div className="mb-6 h-[41px] border-b border-border" />}>
      <PageTabs tabs={tabs} label={labels?.label ?? "Website views"} />
    </Suspense>
  );
}
