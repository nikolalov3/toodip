"use client";

import { Menu } from "lucide-react";
import { useState } from "react";

import { SidebarNav } from "@/components/layout/sidebar";
import type { PanelLang } from "@/lib/panel-i18n";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

export function MobileNav({
  workspaceName,
  isPlatformAdmin,
  hasBusinessProfile,
  siteModules,
  lang,
}: {
  workspaceName: string;
  isPlatformAdmin: boolean;
  hasBusinessProfile: boolean;
  siteModules?: string[];
  lang?: PanelLang;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button variant="ghost" size="icon-sm" aria-label="Open navigation" />
        }
      >
        <Menu className="size-4" />
      </SheetTrigger>
      <SheetContent side="left" className="w-72 p-0">
        <SheetHeader className="border-b border-border">
          <SheetTitle className="text-sm">{workspaceName}</SheetTitle>
        </SheetHeader>
        <div className="overflow-y-auto">
          <SidebarNav
            isPlatformAdmin={isPlatformAdmin}
            hasBusinessProfile={hasBusinessProfile}
            siteModules={siteModules}
            lang={lang}
            onNavigate={() => setOpen(false)}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
}
