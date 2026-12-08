import { cookies, headers } from "next/headers";

import { isPanelLang, PANEL_LANG_COOKIE, type PanelLang } from "@/lib/panel-i18n";

/**
 * The panel language for this request: the cookie the user set, or a guess
 * from the browser's Accept-Language the first time, English otherwise.
 */
export async function getPanelLang(): Promise<PanelLang> {
  const jar = await cookies();
  const saved = jar.get(PANEL_LANG_COOKIE)?.value;
  if (isPanelLang(saved)) return saved;
  const accept = (await headers()).get("accept-language") ?? "";
  return /(^|,|;|\s)pl\b/i.test(accept) ? "pl" : "en";
}
