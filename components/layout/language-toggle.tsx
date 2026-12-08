"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";

import { setPanelLangAction } from "@/app/actions/language";
import { PANEL_DICTS, type PanelLang } from "@/lib/panel-i18n";
import { cn } from "@/lib/utils";

/** EN/PL switch in the header; the choice is a cookie, so it follows the user. */
export function LanguageToggle({ lang }: { lang: PanelLang }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const choose = (next: PanelLang) => {
    if (next === lang || pending) return;
    startTransition(async () => {
      await setPanelLangAction(next);
      router.refresh();
    });
  };

  return (
    <div
      role="group"
      aria-label={PANEL_DICTS[lang].languageSwitch.label}
      className="glass-chip flex h-8 items-center rounded-md p-0.5"
    >
      {(["en", "pl"] as const).map((code) => (
        <button
          key={code}
          type="button"
          onClick={() => choose(code)}
          aria-pressed={lang === code}
          disabled={pending}
          className={cn(
            "flex h-full items-center rounded-[5px] px-2 text-[11px] font-semibold uppercase tracking-wide transition-colors",
            lang === code
              ? "bg-brand-soft text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {code}
        </button>
      ))}
    </div>
  );
}
