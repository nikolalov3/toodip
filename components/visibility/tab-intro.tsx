"use client";

import { usePathname } from "next/navigation";

/**
 * One plain sentence under the tabs saying what the open view shows, and one
 * saying what to do with it. Keyed by route, so one component covers every
 * view, including the ones that are not first-row tabs (answers, assistants,
 * setup).
 */
export function TabIntro({ intros }: { intros: Record<string, { what: string; takeaway: string }> }) {
  const pathname = usePathname();
  const key = Object.keys(intros)
    .sort((a, b) => b.length - a.length)
    .find((href) => pathname === href || pathname.startsWith(`${href}/`));
  const intro = key ? intros[key] : undefined;
  if (!intro) return null;
  return (
    <p className="-mt-3 mb-5 max-w-[640px] text-[13.5px] leading-snug text-muted-foreground">
      {intro.what} <span className="text-foreground/80">{intro.takeaway}</span>
    </p>
  );
}
