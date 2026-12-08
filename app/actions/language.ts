"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

import { isPanelLang, PANEL_LANG_COOKIE } from "@/lib/panel-i18n";

/** Saves the panel language choice for a year and re-renders the panel. */
export async function setPanelLangAction(lang: unknown): Promise<void> {
  if (!isPanelLang(lang)) return;
  const jar = await cookies();
  jar.set(PANEL_LANG_COOKIE, lang, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/", "layout");
}
