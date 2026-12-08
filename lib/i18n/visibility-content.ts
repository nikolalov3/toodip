/**
 * The AI Visibility views and the Report, Polish and English. Same idea as
 * lib/panel-i18n.ts: one typed shape, two dictionaries, so a missing Polish
 * line is a type error. The frame around these views (navigation, tabs, the
 * Visibility header) lives in lib/panel-i18n.ts.
 *
 * Server components pick a dictionary with getPanelLang(). Client components
 * never import this file: they receive their slice (plain strings and plural
 * forms, nothing that cannot cross to the browser) through props, and fill it
 * with the helpers in lib/i18n/visibility-format.ts.
 *
 * Only the fixed interface is here. Data stays as it is: questions from the
 * battery, question type names, venue names, domains, the assistants' answers,
 * the written summary, and the method labels the measurement carries.
 */

import { formatDate } from "@/lib/format";
import { periodKind, periodPhrase, periodStart } from "@/lib/periods";
import type { PanelLang } from "@/lib/panel-i18n";
import { plural, type PluralForms } from "@/lib/i18n/visibility-format";
import type { InsightArea, InsightTone } from "@/services/insights";
import type { ReportStatus } from "@/services/reports";
import type { ActionKind, IntentStatus, Platform, QuestionStatus, SourceCategory } from "@/services/visibility";
import type { BusinessCategory } from "@/types/domain";

/* ------------------------------------------------------------------ */
/* Dates and periods                                                   */
/* ------------------------------------------------------------------ */

const PL_MONTH = [
  "styczeń",
  "luty",
  "marzec",
  "kwiecień",
  "maj",
  "czerwiec",
  "lipiec",
  "sierpień",
  "wrzesień",
  "październik",
  "listopad",
  "grudzień",
];
const PL_MONTH_SHORT = ["sty", "lut", "mar", "kwi", "maj", "cze", "lip", "sie", "wrz", "paź", "lis", "gru"];

/**
 * A period's name in the panel language. English keeps the label the
 * measurement already carries ("Nov 2026", "Week of 16 Nov 2026"); Polish is
 * built from the period key: "listopad 2026", "tydzień od 16 lis 2026".
 */
export function periodName(lang: PanelLang, period: string, label: string): string {
  if (lang === "en") return label;
  const d = new Date(`${periodStart(period)}T00:00:00Z`);
  const kind = periodKind(period);
  if (kind === "month") return `${PL_MONTH[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  const day = `${d.getUTCDate()} ${PL_MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  return kind === "week" ? `tydzień od ${day}` : day;
}

/** "8 Dec 2026" in English (unchanged), "8 gru 2026" in Polish. */
export function formatDay(lang: PanelLang, iso: string): string {
  if (lang === "en") return formatDate(iso);
  return new Date(iso).toLocaleDateString("pl-PL", { day: "numeric", month: "short", year: "numeric" });
}

/** First letter up, for a period name used as a heading. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "A, B and C" / "A, B i C". */
export function listNames(lang: PanelLang, names: string[]): string {
  if (names.length <= 1) return names.join("");
  return `${names.slice(0, -1).join(", ")} ${lang === "pl" ? "i" : "and"} ${names[names.length - 1]}`;
}

/**
 * An English template that needs no argument where the Polish one needs a
 * count for its plural: both sides then share one signature.
 */
function fixed<A extends unknown[]>(text: string): (...args: A) => string {
  return () => text;
}

/** The previous score next to a tile; Polish names the period from its key and label. */
type PreviousScore = (score: string, period: string, label: string) => string;
/** The period in "only one assistant was asked …". */
type PeriodPhrase = (period: string, label: string) => string;

const ANSWERS_PL: PluralForms = ["odpowiedź", "odpowiedzi", "odpowiedzi"];
const QUESTIONS_PL: PluralForms = ["pytanie", "pytania", "pytań"];
const RUNS_PL: PluralForms = ["wykonanie", "wykonania", "wykonań"];

/* ------------------------------------------------------------------ */
/* Client slices: plain strings and plural forms only                  */
/* ------------------------------------------------------------------ */

export interface MeasurePanelCopy {
  noQuestionsInFile: string;
  allLinesSkipped: string;
  /** {n} {questions} */
  imported: string;
  generationFailed: string;
  /** {n} {questions} */
  written: string;
  /** {n} {rows} */
  invalidRows: string;
  invalidRowsForms: PluralForms;
  questionForms: PluralForms;
  runForms: PluralForms;
  titleEdit: string;
  titleSetup: string;
  descEdit: string;
  descSetup: string;
  cancel: string;
  websiteLabel: string;
  websitePlaceholder: string;
  howMany: string;
  writing: string;
  regenerate: string;
  generate: string;
  colQuestion: string;
  colIntent: string;
  colLang: string;
  colBranded: string;
  questionPlaceholder: string;
  ariaQuestion: string;
  ariaIntent: string;
  ariaLanguage: string;
  ariaBranded: string;
  ariaRemove: string;
  intentPlaceholder: string;
  langPlaceholder: string;
  brandedTitle: string;
  addQuestion: string;
  importTitle: string;
  importCsv: string;
  /** {n} incomplete */
  incomplete: string;
  templates: string;
  saving: string;
  /** {n} {questions} */
  saveN: string;
  /** {done} {runs}, {mentioned}, {failedPart}, {cost} */
  finished: string;
  /** {n} */
  finishedFailed: string;
  runTitle: string;
  runDescKey: string;
  runDescNoKey: string;
  regroupTitle: string;
  grouping: string;
  regroup: string;
  editQuestions: string;
  brandedSuffix: string;
  repetitions: string;
  assistant: string;
  both: string;
  /** {selected} {questions} × {reps}{assistants} = {total} {runs} · ≈ ${cost} · ~{minutes} min · */
  estimate: string;
  /** {n} */
  estimateAssistants: string;
  usedThisMonth: string;
  stop: string;
  /** {n} {runs} */
  runN: string;
  allowanceUsed: string;
  /** {n} {runs} */
  onlyLeft: string;
  /** {done}/{total}, {mentioned} */
  progress: string;
  /** {n} */
  progressFailed: string;
}

export interface LogChangeCopy {
  kinds: Record<"record_update" | "site_change" | "guide_entry" | "social_post" | "review_reply" | "other", string>;
  surfaces: Record<"google" | "site" | "instagram" | "facebook" | "guide" | "other", string>;
  tooShort: string;
  intro: string;
  close: string;
  open: string;
  whatChanged: string;
  where: string;
  date: string;
  description: string;
  placeholder: string;
  saving: string;
  save: string;
}

export interface WriteNoteCopy {
  writing: string;
  again: string;
  write: string;
}

export interface GscConnectCopy {
  /** {path} {account} {permission} */
  step1: string;
  step1Path: string;
  step1Permission: string;
  noServiceAccount: string;
  /** {domain} {prefix} */
  step2: string;
  ariaProperty: string;
  connecting: string;
  update: string;
  connect: string;
}

const measureEn: MeasurePanelCopy = {
  noQuestionsInFile: "No questions found in that file.",
  allLinesSkipped: "Every line was empty, too short, or already in the table.",
  imported: "{n} {questions} imported. Check intents, then save.",
  generationFailed: "Generation failed.",
  written: "{n} {questions} written for your business.",
  invalidRows: "{n} {rows} need a question (8+ characters), an intent and a two-letter language.",
  invalidRowsForms: ["row", "rows", "rows"],
  questionForms: ["question", "questions", "questions"],
  runForms: ["run", "runs", "runs"],
  titleEdit: "Edit your question battery",
  titleSetup: "Set up your question battery",
  descEdit: "Change, add or import questions. Lines you remove stop being asked from the next measurement; saved history stays.",
  descSetup:
    "The questions your customers ask AI assistants before choosing. Edit any line, add your own, remove what does not fit. Nothing runs until you save.",
  cancel: "Cancel",
  websiteLabel: "Your website (optional — sharpens the questions)",
  websitePlaceholder: "https://yourvenue.com",
  howMany: "How many",
  writing: "Writing questions…",
  regenerate: "Regenerate",
  generate: "Generate with AI",
  colQuestion: "Question",
  colIntent: "Intent",
  colLang: "Lang",
  colBranded: "Branded",
  questionPlaceholder: "What would a customer ask an AI assistant?",
  ariaQuestion: "Question",
  ariaIntent: "Intent",
  ariaLanguage: "Language",
  ariaBranded: "Branded",
  ariaRemove: "Remove question",
  intentPlaceholder: "e.g. Best in city",
  langPlaceholder: "en",
  brandedTitle: "Asks about you by name — scored separately, never inflates the category score",
  addQuestion: "Add question",
  importTitle: "CSV with one question per line; optional columns: intent, language, branded",
  importCsv: "Import CSV",
  incomplete: "· {n} incomplete",
  templates: "· standard templates (no AI key configured)",
  saving: "Saving…",
  saveN: "Save {n} {questions}",
  finished: "Measurement finished: {done} {runs}, {mentioned} mentioned this venue{failedPart} · ${cost}.",
  finishedFailed: ", {n} failed",
  runTitle: "Run a measurement",
  runDescKey:
    "Each question is asked with web search on, as many times as you set, on the assistant you choose. Results land in the other tabs the moment the loop finishes.",
  runDescNoKey:
    "Needs a measurement engine key (OPENAI_API_KEY or OPENROUTER_API_KEY) on the server. Add it and reload; the battery is ready to go.",
  regroupTitle:
    "Let AI label every question with a customer intent (matcha, specialty coffee, breakfast…), so the per-type views have something to show.",
  grouping: "Grouping…",
  regroup: "Regroup intents",
  editQuestions: "Edit questions",
  brandedSuffix: " (branded)",
  repetitions: "Repetitions per question",
  assistant: "Assistant",
  both: "Both",
  estimate: "{selected} {questions} × {reps}{assistants} = {total} {runs} · ≈ ${cost} · ~{minutes} min ·",
  estimateAssistants: " × {n} assistants",
  usedThisMonth: "used this month",
  stop: "Stop after current runs",
  runN: "Run {n} executions",
  allowanceUsed: "This month's allowance is used up. It resets on the 1st, or upgrade on the Billing page.",
  onlyLeft:
    "Only {n} executions left this month — the run stops there. Lower the repetitions or deselect an intent to fit the whole battery.",
  progress: "{done}/{total} done · {mentioned} mentioned this venue",
  progressFailed: " · {n} failed",
};

const measurePl: MeasurePanelCopy = {
  noQuestionsInFile: "W tym pliku nie ma pytań.",
  allLinesSkipped: "Każdy wiersz był pusty, za krótki albo już jest w tabeli.",
  imported: "Zaimportowano: {n} {questions}. Sprawdź typy pytań i zapisz.",
  generationFailed: "Nie udało się wygenerować pytań.",
  written: "Gotowe: {n} {questions} dla Twojego lokalu.",
  invalidRows: "Niepełne wiersze: {n}. Każdy potrzebuje pytania (min. 8 znaków), typu pytania i dwuliterowego kodu języka.",
  invalidRowsForms: ["wiersz", "wiersze", "wierszy"],
  questionForms: QUESTIONS_PL,
  runForms: RUNS_PL,
  titleEdit: "Edytuj baterię pytań",
  titleSetup: "Ustaw baterię pytań",
  descEdit:
    "Zmieniaj, dodawaj lub importuj pytania. Usunięte wiersze nie będą zadawane od kolejnego pomiaru; zapisana historia zostaje.",
  descSetup:
    "Pytania, które Twoi klienci zadają asystentom AI, zanim wybiorą lokal. Popraw dowolny wiersz, dodaj własne, usuń to, co nie pasuje. Nic się nie uruchomi, dopóki nie zapiszesz.",
  cancel: "Anuluj",
  websiteLabel: "Twoja strona (opcjonalnie, pytania będą trafniejsze)",
  websitePlaceholder: "https://twojlokal.pl",
  howMany: "Ile pytań",
  writing: "Trwa pisanie pytań…",
  regenerate: "Wygeneruj ponownie",
  generate: "Wygeneruj z AI",
  colQuestion: "Pytanie",
  colIntent: "Typ pytania",
  colLang: "Język",
  colBranded: "Z nazwą",
  questionPlaceholder: "O co klient zapytałby asystenta AI?",
  ariaQuestion: "Pytanie",
  ariaIntent: "Typ pytania",
  ariaLanguage: "Język",
  ariaBranded: "Z nazwą",
  ariaRemove: "Usuń pytanie",
  intentPlaceholder: "np. Najlepsze w mieście",
  langPlaceholder: "pl",
  brandedTitle: "Pyta o Twój lokal z nazwy; liczone osobno, nigdy nie zawyża wyniku kategorii",
  addQuestion: "Dodaj pytanie",
  importTitle: "CSV z jednym pytaniem w wierszu; kolumny opcjonalne: intencja, język, brandowe",
  importCsv: "Importuj CSV",
  incomplete: "· niepełne: {n}",
  templates: "· standardowe szablony (brak klucza AI)",
  saving: "Zapisywanie…",
  saveN: "Zapisz {n} {questions}",
  finished: "Pomiar zakończony: {done} {runs}, z nazwą lokalu: {mentioned}{failedPart} · ${cost}.",
  finishedFailed: ", nieudane: {n}",
  runTitle: "Uruchom pomiar",
  runDescKey:
    "Każde pytanie zadajemy z włączonym wyszukiwaniem w sieci, tyle razy, ile ustawisz, wybranemu asystentowi. Wyniki pojawią się w pozostałych zakładkach zaraz po zakończeniu.",
  runDescNoKey:
    "Na serwerze potrzebny jest klucz silnika pomiaru (OPENAI_API_KEY lub OPENROUTER_API_KEY). Dodaj go i odśwież stronę; bateria pytań jest gotowa.",
  regroupTitle:
    "AI przypisze każdemu pytaniu typ (matcha, kawa speciality, śniadania…), żeby widoki według typu pytania miały co pokazać.",
  grouping: "Grupowanie…",
  regroup: "Pogrupuj typy pytań",
  editQuestions: "Edytuj pytania",
  brandedSuffix: " (z nazwą)",
  repetitions: "Powtórzenia na pytanie",
  assistant: "Asystent",
  both: "Oba",
  estimate: "{selected} {questions} × {reps}{assistants} = {total} {runs} · ≈ ${cost} · ~{minutes} min ·",
  estimateAssistants: " × {n} (ChatGPT i Google AI)",
  usedThisMonth: "wykorzystano w tym miesiącu",
  stop: "Zatrzymaj po bieżących wykonaniach",
  runN: "Uruchom {n} {runs}",
  allowanceUsed: "Limit na ten miesiąc jest wykorzystany. Odnowi się 1. dnia miesiąca; możesz też zmienić plan na stronie Rozliczenia.",
  onlyLeft:
    "Pozostałe wykonania w tym miesiącu: {n}; pomiar na tym się zatrzyma. Zmniejsz liczbę powtórzeń albo odznacz typ pytania, żeby zmieścić całą baterię.",
  progress: "{done}/{total} gotowe · z nazwą lokalu: {mentioned}",
  progressFailed: " · nieudane: {n}",
};

const logChangeEn: LogChangeCopy = {
  kinds: {
    record_update: "Google Business Profile",
    site_change: "Website content or schema",
    guide_entry: "Listing in a guide or directory",
    social_post: "Instagram or Facebook",
    review_reply: "Review replies",
    other: "Something else",
  },
  surfaces: {
    google: "Google",
    site: "Own website",
    instagram: "Instagram",
    facebook: "Facebook",
    guide: "External guide",
    other: "Other",
  },
  tooShort: "Describe the change in a few words.",
  intro: "Changed something? Log it with its date and the next measurement reads against it.",
  close: "Close",
  open: "Log a change",
  whatChanged: "What changed",
  where: "Where",
  date: "Date",
  description: "Description",
  placeholder: "e.g. Added opening hours, menu with prices and a FAQ page to the website",
  saving: "Saving…",
  save: "Save",
};

const logChangePl: LogChangeCopy = {
  kinds: {
    record_update: "Profil Firmy w Google",
    site_change: "Treść lub dane strukturalne strony",
    guide_entry: "Wpis w przewodniku lub katalogu",
    social_post: "Instagram lub Facebook",
    review_reply: "Odpowiedzi na opinie",
    other: "Coś innego",
  },
  surfaces: {
    google: "Google",
    site: "Własna strona",
    instagram: "Instagram",
    facebook: "Facebook",
    guide: "Zewnętrzny przewodnik",
    other: "Inne",
  },
  tooShort: "Opisz zmianę w kilku słowach.",
  intro: "Wprowadzono zmianę? Zapisz ją z datą, a kolejny pomiar zostanie z nią zestawiony.",
  close: "Zamknij",
  open: "Zapisz zmianę",
  whatChanged: "Co się zmieniło",
  where: "Gdzie",
  date: "Data",
  description: "Opis",
  placeholder: "np. Dodano na stronie godziny otwarcia, menu z cenami i stronę FAQ",
  saving: "Zapisywanie…",
  save: "Zapisz",
};

const writeNoteEn: WriteNoteCopy = { writing: "Writing…", again: "Write again", write: "Write the summary" };
const writeNotePl: WriteNoteCopy = { writing: "Trwa pisanie…", again: "Napisz ponownie", write: "Napisz podsumowanie" };

const gscEn: GscConnectCopy = {
  step1: "In Google Search Console open the property, then {path} and add {account} with {permission} permission. It can read reports and change nothing.",
  step1Path: "Settings → Users and permissions → Add user",
  step1Permission: "Restricted",
  noServiceAccount: "the toodip service account (not configured on this server yet)",
  step2: "Paste the property exactly as Search Console names it: {domain} for a domain property, or {prefix} for a URL prefix.",
  ariaProperty: "Search Console property",
  connecting: "Connecting…",
  update: "Update",
  connect: "Connect",
};

const gscPl: GscConnectCopy = {
  step1: "W Google Search Console otwórz usługę, potem {path} i dodaj {account} z uprawnieniem {permission}. To konto może czytać raporty i niczego nie zmienia.",
  step1Path: "Ustawienia → Użytkownicy i uprawnienia → Dodaj użytkownika",
  step1Permission: "Ograniczone",
  noServiceAccount: "konto serwisowe toodip (jeszcze nieskonfigurowane na tym serwerze)",
  step2: "Wklej usługę dokładnie tak, jak nazywa ją Search Console: {domain} dla usługi domeny albo {prefix} dla prefiksu URL.",
  ariaProperty: "Usługa w Search Console",
  connecting: "Łączenie…",
  update: "Zaktualizuj",
  connect: "Połącz",
};

/* ------------------------------------------------------------------ */
/* Shared panel pieces, method labels, categories                      */
/* ------------------------------------------------------------------ */

/** Labels for the verdict chip: whether a movement is more than chance. */
export type VerdictCopy = Record<"up" | "down" | "noise" | "first", { label: string; title: string }>;

export interface SeriesSwitcherCopy {
  assistant: string;
  /** {n} */
  earlier: string;
}

export interface PeriodPickerCopy {
  latest: string;
}

export interface AssistantMatrixCopy {
  notAsked: string;
  /** {name} */
  only: string;
  onlyTitle: string;
}

const PL_METHOD: Array<[RegExp, string]> = [
  [/unknown model/g, "model nieznany"],
  [/baseline \(web search\)/g, "pomiar bazowy (wyszukiwanie w sieci)"],
  [/ChatGPT default model/g, "domyślny model ChatGPT"],
  [/the panel's own rules/g, "reguły panelu"],
  [/ · Profound export/g, " · eksport z Profound"],
  [/ · web search, imported/g, " · wyszukiwanie w sieci, import"],
  [/ · Google Search/g, " · wyszukiwarka Google"],
  [/ · web search/g, " · wyszukiwanie w sieci"],
];

/**
 * How a measurement was made ("GPT-6 Luna · web search"), in the panel
 * language. The label is composed in services/visibility from fixed English
 * pieces around the model name; Polish swaps those pieces and keeps the name.
 */
export function methodLabel(lang: PanelLang, label: string): string {
  if (lang === "en") return label;
  return PL_METHOD.reduce((text, [pattern, word]) => text.replace(pattern, word), label);
}

/** A period on a chart axis: English keeps "Nov" / "16 Nov", Polish "lis" / "16 lis". */
export function periodShortName(lang: PanelLang, period: string, shortLabel: string): string {
  if (lang === "en") return shortLabel;
  const d = new Date(`${periodStart(period)}T00:00:00Z`);
  const month = PL_MONTH_SHORT[d.getUTCMonth()];
  return periodKind(period) === "month" ? month : `${d.getUTCDate()} ${month}`;
}

/** "16 Nov" / "16 lis", for a day inside a week. */
export function shortDay(lang: PanelLang, iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

const CATEGORY_PL: Record<BusinessCategory, string> = {
  cafe: "kawiarnia",
  restaurant: "restauracja",
  bakery: "piekarnia",
  bar: "bar",
  hotel: "hotel",
  beauty: "salon urody",
  clinic: "klinika",
  trades: "usługi",
  other: "inna działalność",
};

/** The venue's category as the measurement line names it; English keeps the stored key. */
export function categoryName(lang: PanelLang, category: string): string {
  if (lang === "en") return category;
  return CATEGORY_PL[category as BusinessCategory] ?? category;
}

const panelEn = {
  tone: { good: "Win", bad: "Loss", watch: "Watch", neutral: "Steady" } satisfies Record<InsightTone, string>,
  verdict: {
    up: { label: "Real rise", title: "More than chance between two measurements explains." },
    down: { label: "Real fall", title: "More than chance between two measurements explains." },
    noise: { label: "Within noise", title: "Two measurements of an unchanged venue differ this much by chance." },
    first: { label: "First measurement", title: "Nothing made the same way to compare with yet." },
  } satisfies VerdictCopy as VerdictCopy,
  pts: " pts",
  areas: {
    answers: "AI answers",
    assistants: "Assistants",
    questions: "Questions",
    rivals: "Competitors",
    sources: "Sources",
    traffic: "Website",
    crawlers: "AI crawlers",
  } satisfies Record<InsightArea, string>,
  seeEvidence: "See the evidence",
  /** RangeBar's spoken label: value, low, high. */
  range: (value: string, low: string, high: string) => `${value}, plausibly between ${low} and ${high}`,
  switcher: { assistant: "Assistant", earlier: "Earlier measurements ({n})" } as SeriesSwitcherCopy,
  picker: { latest: "latest" } as PeriodPickerCopy,
  matrix: {
    notAsked: "not asked",
    only: "only {name}",
    onlyTitle: "Asked at least three times on each, and the rates are half apart or more.",
  } as AssistantMatrixCopy,
  trend: {
    /** {reps} */
    perQuestion: " · ×{reps} per question",
    changeLogged: "change logged",
    aria: (n: number) => `Share of answers naming the venue across ${n} measurements`,
    point: (label: string, own: number, runs: number, score: number, low: number, high: number, method: string) =>
      `${label}: named in ${own} of ${runs} answers (${score}%), plausibly ${low} to ${high}%. ${method}.`,
  },
};

const panelPl: typeof panelEn = {
  tone: { good: "Wygrana", bad: "Strata", watch: "Do obserwacji", neutral: "Bez zmian" },
  verdict: {
    up: { label: "Prawdziwy wzrost", title: "Tego nie tłumaczy przypadek między dwoma pomiarami." },
    down: { label: "Prawdziwy spadek", title: "Tego nie tłumaczy przypadek między dwoma pomiarami." },
    noise: { label: "W granicach przypadku", title: "Dwa pomiary lokalu, w którym nic się nie zmieniło, różnią się tyle przez przypadek." },
    first: { label: "Pierwszy pomiar", title: "Nie ma jeszcze pomiaru wykonanego tak samo, z którym można porównać." },
  },
  pts: " pkt",
  areas: {
    answers: "Odpowiedzi AI",
    assistants: "Asystenci",
    questions: "Pytania",
    rivals: "Konkurenci",
    sources: "Źródła",
    traffic: "Strona www",
    crawlers: "Roboty AI",
  },
  seeEvidence: "Zobacz dowody",
  range: (value: string, low: string, high: string) => `${value}, prawdopodobnie między ${low} a ${high}`,
  switcher: { assistant: "Asystent", earlier: "Wcześniejsze pomiary ({n})" },
  picker: { latest: "najnowszy" },
  matrix: {
    notAsked: "nie pytano",
    only: "tylko {name}",
    onlyTitle: "Zadane każdemu co najmniej trzy razy, a wyniki różnią się o połowę lub więcej.",
  },
  trend: {
    perQuestion: " · ×{reps} na pytanie",
    changeLogged: "zapisana zmiana",
    aria: (n: number) => `Odsetek odpowiedzi wymieniających lokal w ${n} ${plural(n, ["pomiarze", "pomiarach", "pomiarach"])}`,
    point: (label: string, own: number, runs: number, score: number, low: number, high: number, method: string) =>
      `${label}: wymieniony w ${own} z ${runs} odpowiedzi (${score}%), prawdopodobnie od ${low} do ${high}%. ${method}.`,
  },
};

/* ------------------------------------------------------------------ */
/* The plan: what to do, built from the measurement                    */
/* ------------------------------------------------------------------ */

/**
 * What a plan item is about, as data. services/visibility builds it from the
 * measurement; the words come from here, so the plan reads in the panel
 * language while the English title stays the item's stable identity.
 */
export type ActionCopy =
  | {
      key: "intent";
      status: IntentStatus;
      name: string;
      runs: number;
      own: number;
      leader: { name: string; share: number; sources: string[] } | null;
      /** Google impressions a month, when Search Console is connected. */
      demand: number | null;
    }
  | { key: "flicker"; text: string; own: number; runs: number }
  | { key: "lost"; text: string; before: number; after: number; runs: number }
  | { key: "guide"; category: SourceCategory; domain: string; count: number; rivals: string[] }
  | { key: "rival_site"; rivals: string[]; domains: string[]; total: number }
  | { key: "citation"; never: boolean; rate: number };

const pctText = (rate: number) => `${Math.round(rate * 100)}%`;

const planItemsEn = {
  title: (c: ActionCopy): string => {
    switch (c.key) {
      case "intent":
        return `${c.status === "none" ? "Get into" : c.status === "flicker" ? "Hold on to" : "Grow in"} "${c.name}" questions`;
      case "flicker":
        return `Stabilise "${c.text}"`;
      case "lost":
        return `Recover "${c.text}"`;
      case "guide":
        return c.category === "Reddit"
          ? `Get recommended in the ${c.domain} threads the assistants read`
          : c.category === "Social"
            ? `Show up on ${c.domain}`
            : c.category === "Google"
              ? "Complete your Google Business Profile"
              : `Get listed on ${c.domain}`;
      case "rival_site":
        return `Match what ${c.rivals.join(" and ")} publish on their own sites`;
      case "citation":
        return c.never ? "Make your website a source the assistants can quote" : "Make more of your website quotable";
    }
  },
  why: (c: ActionCopy): string => {
    switch (c.key) {
      case "intent": {
        const read = c.leader?.sources.length ? `, read from ${c.leader.sources.join(", ")}` : "";
        const google = c.demand ? ` People search Google for this ${c.demand.toLocaleString("en-GB")} times a month.` : "";
        return c.leader
          ? `${c.runs} answers; you are named in ${c.own}. ${c.leader.name} is named in ${pctText(c.leader.share)}${read}.${google}`
          : `${c.runs} answers; you are named in ${c.own} and no rival dominates yet.${google}`;
      }
      case "flicker":
        return `Named in ${c.own} of ${c.runs} repetitions. The assistant already considers you; one more page or listing tips it.`;
      case "lost":
        return `Named in ${c.before} of ${c.runs} answers last time, ${c.after} now. Check what changed on the pages the assistants read for it.`;
      case "guide":
        return `Cited at a rival's item in ${c.count} answers (${c.rivals.join(", ")}) and never at yours.`;
      case "rival_site":
        return `${c.domains.join(", ")} are cited in ${c.total} answers recommending them. Menu with prices, hours, district and a FAQ are what gets quoted.`;
      case "citation":
        return `Your site is cited in ${pctText(c.rate)} of answers. Assistants recommend from pages they can read: facts in plain text, not only in images.`;
    }
  },
};

const ANSWERS_LOC_PL: PluralForms = ["odpowiedzi", "odpowiedziach", "odpowiedziach"];

const planItemsPl: typeof planItemsEn = {
  title: (c: ActionCopy): string => {
    switch (c.key) {
      case "intent":
        return c.status === "none"
          ? `Zdobądź pytania „${c.name}”`
          : c.status === "flicker"
            ? `Utrzymaj się w pytaniach „${c.name}”`
            : `Zwiększ udział w pytaniach „${c.name}”`;
      case "flicker":
        return `Utrwal obecność w pytaniu „${c.text}”`;
      case "lost":
        return `Odzyskaj pytanie „${c.text}”`;
      case "guide":
        return c.category === "Reddit"
          ? `Zdobądź polecenia w wątkach ${c.domain}, które czytają asystenci`
          : c.category === "Social"
            ? `Pokaż się na ${c.domain}`
            : c.category === "Google"
              ? "Uzupełnij Profil Firmy w Google"
              : `Zdobądź wpis w ${c.domain}`;
      case "rival_site":
        return `Dorównaj temu, co ${c.rivals.join(" i ")} ${c.rivals.length === 1 ? "publikuje" : "publikują"} na swoich stronach`;
      case "citation":
        return c.never ? "Zrób ze swojej strony źródło, które asystenci mogą cytować" : "Daj asystentom więcej do cytowania ze swojej strony";
    }
  },
  why: (c: ActionCopy): string => {
    switch (c.key) {
      case "intent": {
        const read = c.leader?.sources.length ? `, źródła: ${c.leader.sources.join(", ")}` : "";
        const google = c.demand ? ` Ludzie szukają tego w Google ${c.demand.toLocaleString("pl-PL")} razy w miesiącu.` : "";
        const answers = `${c.runs} ${plural(c.runs, ANSWERS_PL)}`;
        return c.leader
          ? `${answers}; Twój lokal pada w ${c.own}. ${c.leader.name} pada w ${pctText(c.leader.share)}${read}.${google}`
          : `${answers}; Twój lokal pada w ${c.own}, a żaden konkurent jeszcze nie dominuje.${google}`;
      }
      case "flicker":
        return `Wymieniony w ${c.own} z ${c.runs} powtórzeń. Asystent już Cię bierze pod uwagę; jeszcze jedna strona lub wpis przechyli szalę.`;
      case "lost":
        return `Ostatnio wymieniony w ${c.before} z ${c.runs} odpowiedzi, teraz w ${c.after}. Sprawdź, co się zmieniło na stronach, które asystenci czytają przy tym pytaniu.`;
      case "guide":
        return `Cytowane przy wpisie konkurenta w ${c.count} ${plural(c.count, ANSWERS_LOC_PL)} (${c.rivals.join(", ")}) i nigdy przy Twoim.`;
      case "rival_site":
        return `${c.domains.join(", ")}: cytowane w ${c.total} ${plural(c.total, ANSWERS_LOC_PL)} polecających te lokale. Cytowane są menu z cenami, godziny otwarcia, dzielnica i FAQ.`;
      case "citation":
        return `Twoja strona jest cytowana w ${pctText(c.rate)} odpowiedzi. Asystenci polecają na podstawie stron, które mogą przeczytać: fakty zapisane zwykłym tekstem, nie tylko na obrazkach.`;
    }
  },
};

/* ------------------------------------------------------------------ */
/* Findings worked out by rules (services/insights)                    */
/* ------------------------------------------------------------------ */

/** A previous period: its key, and the label it carries in English. */
interface Prev {
  period: string;
  label: string;
}

const signedText = (n: number) => `${n > 0 ? "+" : ""}${n}`;
const pluralEn = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const upperFirstText = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const insightsEn = {
  status: { none: "absent", flicker: "flickering", present: "present" } satisfies Record<IntentStatus, string>,
  andMore: (n: number) => `; and ${n} more`,
  join: (items: string[]) => items.join(" and "),
  quote: (text: string) => `"${text}"`,
  span: (from: string, to: string) => `${shortDay("en", from)} to ${shortDay("en", to)}`,

  scoreNoiseTitle: (rate: string) => `named in ${rate} of answers, no real change`,
  scoreNoiseDetail: (before: string, prev: Prev, rate: string, delta: number, threshold: number) =>
    `${before} ${periodPhrase(prev.period)}, ${rate} now (${signedText(delta)} points). Two measurements of an unchanged venue differ this much by chance; with these samples a change counts from about ${threshold} points.`,
  scoreMovedTitle: (up: boolean, before: string, rate: string) => `named in answers ${up ? "rose" : "fell"} from ${before} to ${rate}`,
  scoreMovedDetail: (up: boolean, delta: number, prev: Prev, prevOwn: number, prevRuns: number, k: number, n: number) =>
    `${signedText(delta)} points ${periodPhrase(prev.period, "since")}: ${prevOwn} of ${prevRuns} answers then, ${k} of ${n} now. More than chance between two measurements explains, so this is a real ${up ? "gain" : "loss"}.`,
  typeCounts: (prev: Prev, beforeOwn: number, beforeRuns: number, afterOwn: number, afterRuns: number) =>
    `${beforeOwn} of ${beforeRuns} answers ${periodPhrase(prev.period)}, ${afterOwn} of ${afterRuns} now`,
  typeRealTitle: (name: string, before: string, after: string) => `"${name}" questions went from ${before} to ${after}`,
  typeRealDetail: (counts: string, gained: boolean) =>
    `Named in ${counts}. More than chance explains, so this is a real ${gained ? "gain" : "loss"} for the type.`,
  typeNoiseTitle: (name: string, before: string, after: string) => `"${name}" questions read ${after} now, ${before} before`,
  typeNoiseDetail: (counts: string) =>
    `Named in ${counts}. With so few answers the difference is one chance produces; if the next report says the same, it is a finding.`,
  lostTitle: (n: number) => `${pluralEn(n, "question")} you were named for no longer name you`,
  lostItem: (text: string, before: number, runs: number, after: number) => `"${text}" (${before} of ${runs} then, ${after} now)`,
  wonTitle: (n: number) => `${pluralEn(n, "question")} name you that did not before`,
  wonItem: (text: string, after: number, runs: number) => `"${text}" (${after} of ${runs} now)`,
  leadNote: ". A question is asked only a few times, so each is a lead until the next report repeats it.",
  rivalTitle: (name: string, up: boolean, before: string, after: string) =>
    `${name} is named ${up ? "more" : "less"} often: ${before} to ${after} of answers`,
  rivalUp: (prev: Prev) =>
    `A real rise ${periodPhrase(prev.period, "since")}, not chance. Head to head shows the questions they win and the pages the assistant reads for them.`,
  rivalDown: (prev: Prev) =>
    `A real fall ${periodPhrase(prev.period, "since")}. The answers they left are open to whoever the assistant can quote.`,
  backingTitle: (domains: string[], count: number) => `${domains.join(" and ")} now ${count === 1 ? "backs" : "back"} your mentions`,
  backingDetail: (items: Array<{ domain: string; count: number }>, prev: Prev) =>
    `Cited at the very items that name you (${items.map((s) => `${s.domain} in ${pluralEn(s.count, "answer")}`).join(", ")}), which was not the case ${periodPhrase(prev.period)}.`,
  firstTitle: (rate: string, k: number, n: number) => `named in ${rate} of answers (${k} of ${n})`,
  firstDetail: (n: number, range: string) =>
    `The first measurement made this way, so there is nothing to compare it with yet. With ${n} answers the true rate plausibly lies between ${range}; the next report shows whether it moves.`,
  memoryTitle: (answers: number, named: number) =>
    named === 0
      ? `${pluralEn(answers, "answer")} came from memory, without a search, and none named you`
      : `${pluralEn(answers, "answer")} came from memory, without a search; ${named} named you`,
  memoryDetail: (n: number) =>
    `They are kept out of the score, which counts the ${n} answers built on a search, and the same questions were asked again with a search.`,
  memorySearchOnly: (assistant: string, rate: string) =>
    ` It shows where your visibility comes from: ${assistant} names you in ${rate} of answers when it searches and never from what it already knows, so it rests on the pages search returns today.`,
  leadTitle: "you are the venue named most often",
  leadDetail: (rate: string, leader: string, share: string, brands: number) =>
    `${rate} of answers name you; next is ${leader} with ${share}, among ${brands} venues named for the same questions.`,
  behindTitle: (leader: string, share: string, rate: string) => `${leader} leads with ${share} of answers, you have ${rate}`,
  behindRank: (rank: number, brands: number) => `You rank #${rank} of ${brands} venues named for the same questions.`,
  behindNone: (brands: number) => `No answer names you yet; ${brands} venues are named for the same questions.`,
  absentTitle: (absent: number, types: number) => `never named for ${absent} of ${pluralEn(types, "question type")}`,
  absentItem: (name: string, leader: string | null, share: string) => `"${name}"${leader ? ` (${leader} leads with ${share})` : ""}`,
  flickerTitle: (n: number) => `${pluralEn(n, "question")} ${n === 1 ? "names" : "name"} you only some of the time`,
  flickerItem: (text: string, own: number, runs: number) => `"${text}" (${own} of ${runs})`,
  flickerNote: ". The assistant already considers you there; these are the cheapest answers to win.",
  citedTitle: "your own website is never cited as a source",
  citedInstead: (list: string) =>
    `Where you are named, the assistant quotes ${list} instead. It recommends from pages it can read facts on.`,
  citedElse: "It describes you from other people's pages or from memory. It recommends from pages it can read facts on.",
  gapTitle: (domain: string, count: number) => `${domain} backs your rivals in ${pluralEn(count, "answer")} and never you`,
  gapDetail: (rivals: string[]) =>
    `Cited where ${rivals.join(" and ")} ${rivals.length === 1 ? "is" : "are"} recommended. A page the assistant already trusts; being on it is a direct route into those answers.`,

  agreeTitle: (a: string, b: string, pa: string, pb: string) => `${a} and ${b} name you about equally often (${pa} and ${pb})`,
  agreeDetail: "Asked the same questions in the same period. The difference is one chance produces; the assistants still differ type by type.",
  splitGapTitle: (high: string, hp: string, low: string, lp: string) => `${high} names you in ${hp} of answers, ${low} in ${lp}`,
  splitGapDetail: "The same questions in the same period, and the difference is more than chance.",
  drivers: (items: string[]) => ` It comes mostly from ${items.join(", ")}.`,
  driverItem: (name: string, ho: number, hr: number, lo: number, lr: number) => `"${name}" (${ho} of ${hr} against ${lo} of ${lr})`,
  onlyTitle: (only: string, name: string) => `Only ${only} names you for "${name}"`,
  onlyDetail: (only: string, mo: number, mr: number, other: string, tr: number) =>
    `${only}: ${mo} of ${mr} answers. ${other}: 0 of ${tr}. What ${other} reads for this type does not mention you yet.`,
  readsTitle: (a: string, ra: string[], b: string, rb: string[]) => `${a} reads ${ra.join(", ")}; ${b} reads ${rb.join(", ")}`,
  readsShared: (shared: string[]) => `${shared.join(" and ")} ${shared.length === 1 ? "feeds" : "feed"} both, so a mention there works twice.`,
  readsNone: "No overlap among their most cited sources: each assistant has to be won on the pages it reads.",

  noVisitsTitle: (span: string) => `No visits from AI assistants, ${span}`,
  noVisitsDetail: `None the week before either. Assistants send people when they link the site as a source, so this follows the "own site cited" number.`,
  visitsNoiseTitle: (n: number, span: string, before: number) => `Assistants sent ${pluralEn(n, "visit")}, ${span}; ${before} the week before`,
  visitsNoiseDetail: (byAssistant: string) =>
    `${byAssistant ? `${byAssistant}. ` : ""}At counts this small the difference is ordinary week to week wobble, not a trend.`,
  visitsMovedTitle: (up: boolean, before: number, now: number) => `Visits from AI assistants ${up ? "rose" : "fell"} from ${before} to ${now}`,
  visitsMovedDetail: (span: string, byAssistant: string) =>
    `${span} against the week before${byAssistant ? `: ${byAssistant}` : ""}. More than the usual week to week wobble.`,
  landingTitle: (pages: string[]) => `Assistants send people to ${pages.join(" and ")}`,
  landingDetail: "The pages they link are the pages they quote. Facts on these pages (menu, hours, address) are what visitors arrive expecting.",
  conversionsTitle: (n: number) => `${pluralEn(n, "conversion")} by visitors an assistant sent`,
  conversionsDetail: (total: number, span: string, visitors: number) => `Out of ${total} on the site, ${span}: ${visitors} people arrived from an assistant.`,
  crawlersGoneTitle: (bots: string[], span: string) => `${bots.join(" and ")} did not fetch the site, ${span}`,
  crawlersGoneDetail: (count: number, list: string, assistants: string[]) =>
    `${count === 1 ? "It" : "They"} did the week before (${list}). ${assistants.join(" and ")} can only quote pages its crawler has read.`,
  crawlNoiseTitle: (hits: number, before: number) =>
    `AI crawlers fetched the site ${pluralEn(hits, "time")}, about as often as the week before (${before})`,
  crawlMovedTitle: (up: boolean, before: number, hits: number) => `AI crawler visits ${up ? "rose" : "fell"} from ${before} to ${hits}`,
  crawlDetail: (bots: string, paths: string) => `${bots || "None this week"}.${paths ? ` Most read: ${paths}.` : ""}`,

  citedNoVisitsTitle: (assistant: string, cited: string, span: string) =>
    `${assistant} cites your site in ${cited} of answers and sent no visitors, ${span}`,
  citedNoVisitsDetail: "People read the answer and do not click through. The page it cites should give a reason to: the menu, a booking link, today's hours.",
  visitsNoCiteTitle: (assistant: string, n: number) => `${assistant} sent ${pluralEn(n, "visit")} without citing your site in any measured answer`,
  visitsNoCiteDetail:
    "Those visitors asked it something the question set does not cover, most likely about you by name. The landing pages show what they were after.",
  bothTitle: (assistant: string, cited: string, n: number, span: string) =>
    `${assistant} cites your site in ${cited} of answers and sent ${pluralEn(n, "visit")}, ${span}`,
  bothDetail: "Citations are where AI traffic comes from: an assistant links the pages it quotes.",
};

const prevPl = (prev: Prev) => periodName("pl", prev.period, prev.label);
const plCount = (n: number, forms: PluralForms) => `${n} ${plural(n, forms)}`;

const insightsPl: typeof insightsEn = {
  status: { none: "brak", flicker: "czasem", present: "obecny" },
  andMore: (n: number) => `; i jeszcze ${n}`,
  join: (items: string[]) => items.join(" i "),
  quote: (text: string) => `„${text}”`,
  span: (from: string, to: string) => `od ${shortDay("pl", from)} do ${shortDay("pl", to)}`,

  scoreNoiseTitle: (rate: string) => `wymieniany w ${rate} odpowiedzi, bez prawdziwej zmiany`,
  scoreNoiseDetail: (before: string, prev: Prev, rate: string, delta: number, threshold: number) =>
    `${before} poprzednio (${prevPl(prev)}), ${rate} teraz (${signedText(delta)} pkt). Dwa pomiary lokalu, w którym nic się nie zmieniło, różnią się tyle przez przypadek; przy takich próbach zmiana liczy się od około ${threshold} pkt.`,
  scoreMovedTitle: (up: boolean, before: string, rate: string) =>
    `udział odpowiedzi z Twoim lokalem ${up ? "wzrósł" : "spadł"} z ${before} do ${rate}`,
  scoreMovedDetail: (up: boolean, delta: number, prev: Prev, prevOwn: number, prevRuns: number, k: number, n: number) =>
    `${signedText(delta)} pkt od poprzedniego pomiaru (${prevPl(prev)}): wtedy ${prevOwn} z ${prevRuns} odpowiedzi, teraz ${k} z ${n}. Tego nie tłumaczy przypadek, więc to prawdziwy ${up ? "wzrost" : "spadek"}.`,
  typeCounts: (prev: Prev, beforeOwn: number, beforeRuns: number, afterOwn: number, afterRuns: number) =>
    `${beforeOwn} z ${beforeRuns} odpowiedzi poprzednio (${prevPl(prev)}), ${afterOwn} z ${afterRuns} teraz`,
  typeRealTitle: (name: string, before: string, after: string) => `pytania „${name}” zmieniły status z „${before}” na „${after}”`,
  typeRealDetail: (counts: string, gained: boolean) =>
    `Twój lokal: ${counts}. Tego nie tłumaczy przypadek, więc to prawdziwy ${gained ? "zysk" : "spadek"} w tym typie pytania.`,
  typeNoiseTitle: (name: string, before: string, after: string) => `pytania „${name}”: teraz „${after}”, wcześniej „${before}”`,
  typeNoiseDetail: (counts: string) =>
    `Twój lokal: ${counts}. Przy tak małej liczbie odpowiedzi taka różnica może być przypadkiem; jeśli kolejny raport pokaże to samo, będzie to wniosek.`,
  lostTitle: (n: number) => `pytania, które przestały wymieniać Twój lokal: ${n}`,
  lostItem: (text: string, before: number, runs: number, after: number) => `„${text}” (wtedy ${before} z ${runs}, teraz ${after})`,
  wonTitle: (n: number) => `pytania, które zaczęły wymieniać Twój lokal: ${n}`,
  wonItem: (text: string, after: number, runs: number) => `„${text}” (teraz ${after} z ${runs})`,
  leadNote: ". Każde pytanie zadajemy tylko kilka razy, więc to trop, dopóki kolejny raport go nie potwierdzi.",
  rivalTitle: (name: string, up: boolean, before: string, after: string) =>
    `${name} pada ${up ? "częściej" : "rzadziej"}: z ${before} do ${after} odpowiedzi`,
  rivalUp: (prev: Prev) =>
    `Prawdziwy wzrost od poprzedniego pomiaru (${prevPl(prev)}), nie przypadek. Porównanie z konkurentem pokazuje pytania, które wygrywa, i strony, które asystent dla niego czyta.`,
  rivalDown: (prev: Prev) =>
    `Prawdziwy spadek od poprzedniego pomiaru (${prevPl(prev)}). Odpowiedzi, z których zniknął, są do wzięcia dla każdego, kogo asystent może zacytować.`,
  backingTitle: (domains: string[], count: number) =>
    `${domains.join(" i ")} ${count === 1 ? "wspiera" : "wspierają"} teraz Twoje wzmianki`,
  backingDetail: (items: Array<{ domain: string; count: number }>, prev: Prev) =>
    `Cytowane dokładnie przy wpisach z Twoją nazwą (${items.map((s) => `${s.domain} w ${plCount(s.count, ANSWERS_LOC_PL)}`).join(", ")}), czego nie było poprzednio (${prevPl(prev)}).`,
  firstTitle: (rate: string, k: number, n: number) => `wymieniany w ${rate} odpowiedzi (${k} z ${n})`,
  firstDetail: (n: number, range: string) =>
    `To pierwszy pomiar wykonany w ten sposób, więc nie ma jeszcze z czym porównać. Przy ${plCount(n, ANSWERS_LOC_PL)} prawdziwy wynik prawdopodobnie leży w przedziale ${range}; kolejny raport pokaże, czy się zmienia.`,
  memoryTitle: (answers: number, named: number) =>
    named === 0
      ? `odpowiedzi z pamięci, bez wyszukiwania: ${answers}; żadna nie wymieniła Twojego lokalu`
      : `odpowiedzi z pamięci, bez wyszukiwania: ${answers}; z Twoim lokalem: ${named}`,
  memoryDetail: (n: number) =>
    `Nie wchodzą do wyniku, który liczy tylko odpowiedzi oparte na wyszukiwaniu (${n}), a te same pytania zadano ponownie z wyszukiwaniem.`,
  memorySearchOnly: (assistant: string, rate: string) =>
    ` To pokazuje, skąd bierze się Twoja widoczność: ${assistant} wymienia Twój lokal w ${rate} odpowiedzi, gdy szuka w sieci, i nigdy z tego, co już wie, więc opiera się ona na stronach, które wyszukiwarka zwraca dziś.`,
  leadTitle: "Twój lokal jest wymieniany najczęściej",
  leadDetail: (rate: string, leader: string, share: string, brands: number) =>
    `${rate} odpowiedzi wymienia Twój lokal; następny jest ${leader} z wynikiem ${share}, spośród ${brands} ${plural(brands, ["lokalu", "lokali", "lokali"])} wymienianych przy tych samych pytaniach.`,
  behindTitle: (leader: string, share: string, rate: string) => `${leader} prowadzi z wynikiem ${share} odpowiedzi, Ty masz ${rate}`,
  behindRank: (rank: number, brands: number) =>
    `Twoja pozycja: #${rank} z ${brands} ${plural(brands, ["lokalu", "lokali", "lokali"])} wymienianych przy tych samych pytaniach.`,
  behindNone: (brands: number) =>
    `Żadna odpowiedź jeszcze nie wymienia Twojego lokalu; liczba lokali wymienianych przy tych samych pytaniach: ${brands}.`,
  absentTitle: (absent: number, types: number) => `brak Twojego lokalu w ${absent} z ${types} ${plural(types, ["typu", "typów", "typów"])} pytań`,
  absentItem: (name: string, leader: string | null, share: string) => `„${name}”${leader ? ` (prowadzi ${leader}, ${share})` : ""}`,
  flickerTitle: (n: number) => `pytania, które wymieniają Twój lokal tylko czasem: ${n}`,
  flickerItem: (text: string, own: number, runs: number) => `„${text}” (${own} z ${runs})`,
  flickerNote: ". Asystent już Cię tam bierze pod uwagę; te odpowiedzi najłatwiej zdobyć.",
  citedTitle: "Twoja strona nigdy nie jest cytowana jako źródło",
  citedInstead: (list: string) =>
    `Tam, gdzie pada Twoja nazwa, asystent cytuje zamiast niej ${list}. Poleca na podstawie stron, z których może odczytać fakty.`,
  citedElse: "Opisuje Twój lokal na podstawie cudzych stron albo z pamięci. Poleca na podstawie stron, z których może odczytać fakty.",
  gapTitle: (domain: string, count: number) => `${domain} wspiera konkurentów w ${plCount(count, ANSWERS_LOC_PL)} i nigdy Ciebie`,
  gapDetail: (rivals: string[]) =>
    `Cytowane tam, gdzie asystent poleca: ${rivals.join(" i ")}. To strona, której asystent już ufa; obecność na niej to prosta droga do tych odpowiedzi.`,

  agreeTitle: (a: string, b: string, pa: string, pb: string) =>
    `${a} i ${b} wymieniają Twój lokal mniej więcej tak samo często (${pa} i ${pb})`,
  agreeDetail: "Te same pytania w tym samym okresie. Różnica mieści się w granicach przypadku; asystenci wciąż różnią się w poszczególnych typach pytań.",
  splitGapTitle: (high: string, hp: string, low: string, lp: string) => `${high} wymienia Twój lokal w ${hp} odpowiedzi, ${low} w ${lp}`,
  splitGapDetail: "Te same pytania w tym samym okresie, a różnica wykracza poza przypadek.",
  drivers: (items: string[]) => ` Wynika głównie z: ${items.join(", ")}.`,
  driverItem: (name: string, ho: number, hr: number, lo: number, lr: number) => `„${name}” (${ho} z ${hr} wobec ${lo} z ${lr})`,
  onlyTitle: (only: string, name: string) => `Tylko ${only} wymienia Twój lokal w pytaniach „${name}”`,
  onlyDetail: (only: string, mo: number, mr: number, other: string, tr: number) =>
    `${only}: ${mo} z ${mr} odpowiedzi. ${other}: 0 z ${tr}. To, co ${other} czyta przy tym typie pytania, jeszcze o Tobie nie wspomina.`,
  readsTitle: (a: string, ra: string[], b: string, rb: string[]) => `${a} czyta ${ra.join(", ")}; ${b} czyta ${rb.join(", ")}`,
  readsShared: (shared: string[]) =>
    `${shared.join(" i ")} ${shared.length === 1 ? "zasila" : "zasilają"} obu asystentów, więc wzmianka tam działa podwójnie.`,
  readsNone: "Ich najczęściej cytowane źródła się nie pokrywają: każdego asystenta trzeba zdobyć na stronach, które czyta.",

  noVisitsTitle: (span: string) => `Brak wejść od asystentów AI, ${span}`,
  noVisitsDetail:
    "Tydzień wcześniej też ich nie było. Asystenci przysyłają ludzi, gdy linkują stronę jako źródło, więc ta liczba idzie za wskaźnikiem „cytowanie własnej strony”.",
  visitsNoiseTitle: (n: number, span: string, before: number) => `Wejścia od asystentów: ${n}, ${span}; tydzień wcześniej ${before}`,
  visitsNoiseDetail: (byAssistant: string) =>
    `${byAssistant ? `${byAssistant}. ` : ""}Przy tak małych liczbach różnica to zwykłe wahania między tygodniami, a nie trend.`,
  visitsMovedTitle: (up: boolean, before: number, now: number) => `Wejścia od asystentów AI ${up ? "wzrosły" : "spadły"} z ${before} do ${now}`,
  visitsMovedDetail: (span: string, byAssistant: string) =>
    `${upperFirstText(span)} w porównaniu z poprzednim tygodniem${byAssistant ? `: ${byAssistant}` : ""}. To więcej niż zwykłe wahania między tygodniami.`,
  landingTitle: (pages: string[]) => `Asystenci kierują ludzi na ${pages.join(" i ")}`,
  landingDetail: "Strony, do których linkują, to strony, które cytują. Odwiedzający przychodzą po fakty z tych stron: menu, godziny otwarcia, adres.",
  conversionsTitle: (n: number) => `Konwersje odwiedzających przysłanych przez asystenta: ${n}`,
  conversionsDetail: (total: number, span: string, visitors: number) =>
    `Spośród ${total} na stronie, ${span}: od asystenta ${visitors === 1 ? "przyszła" : "przyszło"} ${plCount(visitors, ["osoba", "osoby", "osób"])}.`,
  crawlersGoneTitle: (bots: string[], span: string) => `${bots.join(" i ")} nie ${bots.length === 1 ? "pobrał" : "pobrały"} strony, ${span}`,
  crawlersGoneDetail: (count: number, list: string, assistants: string[]) =>
    `Tydzień wcześniej ${count === 1 ? "pobrał" : "pobrały"} (${list}). ${assistants.join(" i ")} może cytować tylko strony, które przeczytał jego robot.`,
  crawlNoiseTitle: (hits: number, before: number) =>
    `Roboty AI pobrały stronę ${plCount(hits, ["raz", "razy", "razy"])}, mniej więcej tyle co tydzień wcześniej (${before})`,
  crawlMovedTitle: (up: boolean, before: number, hits: number) => `Wizyty robotów AI ${up ? "wzrosły" : "spadły"} z ${before} do ${hits}`,
  crawlDetail: (bots: string, paths: string) => `${bots || "W tym tygodniu brak"}.${paths ? ` Najczęściej czytane: ${paths}.` : ""}`,

  citedNoVisitsTitle: (assistant: string, cited: string, span: string) =>
    `${assistant} cytuje Twoją stronę w ${cited} odpowiedzi i nie przysłał odwiedzających, ${span}`,
  citedNoVisitsDetail:
    "Ludzie czytają odpowiedź i nie klikają dalej. Cytowana strona powinna dać im powód: menu, link do rezerwacji, dzisiejsze godziny otwarcia.",
  visitsNoCiteTitle: (assistant: string, n: number) =>
    `${assistant} przysłał odwiedzających (${n}), choć w żadnej zmierzonej odpowiedzi nie cytował Twojej strony`,
  visitsNoCiteDetail:
    "Ci odwiedzający zapytali o coś spoza zestawu pytań, najpewniej o Twój lokal z nazwy. Strony wejścia pokazują, czego szukali.",
  bothTitle: (assistant: string, cited: string, n: number, span: string) =>
    `${assistant} cytuje Twoją stronę w ${cited} odpowiedzi i przysłał odwiedzających: ${n}, ${span}`,
  bothDetail: "Z cytowań bierze się ruch z AI: asystent linkuje strony, które cytuje.",
};

/* ------------------------------------------------------------------ */
/* English                                                             */
/* ------------------------------------------------------------------ */

const en = {
  meta: {
    summary: "AI Visibility",
    questions: "Questions · AI Visibility",
    share: "Competitors · AI Visibility",
    sources: "Sources · AI Visibility",
    actions: "Actions · AI Visibility",
    answers: "Answers · AI Visibility",
    assistants: "Assistants · AI Visibility",
    setup: "Setup · AI Visibility",
    report: "Report",
    reports: "Report history",
  },

  common: {
    none: "—",
    noData: "No data.",
    seePlans: "See plans",
    reportHistory: "Report history",
    setUpQuestions: "Set up the questions",
    namedInAnswers: "Named in answers",
    shareOfVoice: "Share of voice",
    sinceLastMeasurement: "Since the last measurement",
    noLongerCited: "No longer cited:",
    never: "never",
    you: "you",
    statusIntent: { none: "Absent", flicker: "Flickering", present: "Present" } satisfies Record<IntentStatus, string>,
    statusQuestion: {
      reliable: "Reliable",
      flicker: "Flickering",
      absent: "Absent",
      single: "Asked once",
    } satisfies Record<QuestionStatus, string>,
    /** "{k} of {n} answers · plausibly {range}" */
    answersPlausibly: fixed<[n: number]>("{k} of {n} answers · plausibly {range}"),
    /** "named in {k} of {n} answers · plausibly {range}" */
    namedInPlausibly: fixed<[n: number]>("named in {k} of {n} answers · plausibly {range}"),
    /** The previous score next to a tile: "30% in Nov 2026". */
    previousScore: ((score: string, period: string) => `${score} ${periodPhrase(period)}`) as PreviousScore,
    setAside: "{n} more from memory, not counted",
  },

  frame: {
    /** {n} answers, ×{reps} per question */
    answersPerQuestion: fixed<[n: number]>("{n} answers, ×{reps} per question"),
    categoryIn: (category: string, place: string) => `${category}${place ? ` in ${place}` : ""}`,
    setAsideTitle:
      "Answers the assistant gave from memory, without searching. They are stored as evidence, kept out of every number, and the questions were asked again with a search.",
    progressHead: (label: string) => `The report for ${label.replace(/^Week/, "the week")} is being measured:`,
    progressCount: "{done} of {planned} answers.",
    progressNote: "The numbers below are from the last finished report; a fragment is never shown as a result.",
    loadErrorTitle: "The measurements could not be loaded.",
    loadErrorBody:
      "This is a read error, not an empty workspace: your data is still there. Reload the page; if it keeps failing, write to support with this message:",
    noMeasurements: "No measurements yet. Once the first report runs, this view fills in.",
    noMeasurementsLink: "Set up the questions and run the first one",
  },

  summary: {
    steps: [
      {
        title: "Save your question set",
        body: "A proposed list of the questions your customers ask AI assistants. Review, edit, import your own, then save.",
      },
      {
        title: "Run the first measurement",
        body: "Every question is asked with web search on, twice, and the answers are kept as evidence. A few minutes.",
      },
      {
        title: "Read the next report",
        body: "One measurement is a snapshot; two are a trend. Fix what the results point to and the next report shows whether it worked.",
      },
    ],
    gettingStarted: "Getting started",
    gettingStartedCan: "Three steps to your first visibility score.",
    gettingStartedCannot: "How a workspace gets its first visibility score.",
    namedHint:
      "Share of answers in this measurement that name you. Questions that name you themselves are left out. The band under the number is the range the true rate plausibly lies in: asked again, the assistant answers a little differently.",
    sovHint:
      "Your mentions as a share of every venue mention in the answers. Moves when rivals gain or lose, not only when you do.",
    sovSub: fixed<[total: number, brands: number]>("of {total} venue mentions across {brands} venues"),
    rank: "Rank",
    rankOf: " of {n}",
    rankHint: "Your position among every venue the assistant names for the same questions, by how many answers name each.",
    rankNext: (name: string, share: string) => `Next: ${name}, ${share} of answers`,
    rankLeader: (name: string, share: string) => `Leader: ${name}, ${share} of answers`,
    rankNone: "No other venue named",
    cited: "Own site cited",
    citedHint: "Share of answers citing your website or profiles as a source. Assistants recommend from pages they can quote.",
    citedInstead: (list: string) => `Quoted instead: ${list}`,
    citedMemory: "Named from memory, nothing to quote",
    saysWeek: "What this week's measurement says",
    says: "What this measurement says",
    saysSub: (n: number, assistant: string) =>
      `Worked out by rules from the ${n} ${assistant} answers: every comparison is first checked against chance.`,
    fullReport: "The full report, all assistants and traffic",
    moving: "Is it moving?",
    movingSub: "One point per measurement. The band is the range the true value plausibly lies in; a move inside the band is noise.",
    movingHint:
      "Measurements made another way (another assistant, another model, an import) are drawn as thin dashed lines and never compared with the one on this page.",
    namedOverTime: "Named in answers over time",
    baseline: (rate: string, label: string) =>
      `This is the first measurement: ${rate} in ${label} is your baseline. The next report draws the comparison here.`,
    whatFirst: "What to do first",
    whatFirstSub: "The moves with the most answers at stake, from this measurement.",
    wholePlan: "The whole plan and the change log",
  },

  changes: {
    otherMethod: (prevLabel: string, prevMethod: string, method: string) =>
      `The previous measurement (${prevLabel}) was made with ${prevMethod}, this one with ${method}. Numbers from different methods are not compared. The next measurement made this way draws the comparison here.`,
    noEarlier: "No earlier measurement made the same way yet. The next one draws the comparison here.",
    more: (n: number) => `and ${n} more`,
    since: (label: string) => `Since ${label}`,
    methodLine: (method: string, reps: number, before: number, after: number, now: string) =>
      `${method}, ×${reps} per question · ${before} → ${after} answers · now ${now}`,
    pointsSuffix: " pts",
    quiet: "No movement beyond the noise between two repetitions: the same question types, rivals and sources as last time.",
    intentsTitle: "Question types that moved",
    intentsEmpty: "Every question type kept its status.",
    rivalsTitle: "Rivals moving",
    rivalsEmpty: "No rival moved more than a tenth of the answers.",
    questionsTitle: "Questions won and lost",
    questionsEmpty: "No question flipped between named and absent.",
    won: "won",
    lost: "lost",
    behind: "Behind your mentions:",
    nothingCited: "nothing cited at your items",
    behindNote: "(footnotes at the items naming you, then and now)",
    newSources: "New sources the assistants read:",
  },

  plan: {
    kinds: {
      flicker: "Cheap win",
      lost: "Recover",
      guide: "Get listed",
      intent: "Win the type",
      rival_site: "Match a rival",
      citation: "Your site",
    } satisfies Record<ActionKind, string>,
    title: "The plan",
    fromLatest: (n: number) => `from the latest ${n} answers, most at stake first`,
    empty:
      "Nothing to chase: every question type names you reliably and your site is cited. Hold the position and read the next report.",
    atStake: (n: number) => `${n} answers at stake`,
    evidence: "Evidence",
    footer: "Done one? Log it below and the next report shows the score before and after it.",
  },

  analyst: {
    eyebrow: "Summary in words",
    noneCanWrite: (label: string) =>
      `No written summary yet for ${label}. It is worded from the facts on this page; no number in it is invented.`,
    noneRead: (label: string) => `No written summary yet for ${label}. It is written when the report finishes.`,
    byRules: (date: string, n: number) => `Written by the panel's own rules on ${date} from ${n} facts it computed.`,
    byModel: (date: string, n: number) =>
      `Worded by DeepSeek on ${date} from ${n} facts the panel computed. The model saw no raw answers and did no arithmetic; a sentence stating a number that is not in the facts is dropped.`,
    hover: "Hover a fact id to read the fact.",
  },

  says: {
    inWords: "In the assistants' words",
    noQuote: (venue: string) => `No answer in this measurement names ${venue}, so there is nothing to quote yet.`,
    asked: "asked: ",
    wordsYou: "Words next to your name",
    nothingRepeats: "Nothing repeats yet.",
    wordsRival: (name: string) => `Words next to ${name}`,
    rivalOnly: "Said about them, never about you: {words}. If any of it is true of you too, it belongs on your site and your profiles.",
  },

  intents: {
    branded: "branded",
    counts: (questions: number, runs: number) =>
      `${questions} ${questions === 1 ? "question" : "questions"} · ${runs} answers`,
    aria: (own: string, leader: string) => `You ${own}, leader ${leader}`,
    you: "you",
    leader: "leader",
    noRival: "no rival",
    leads: "leads: ",
    noDominates: "no rival dominates",
    mobileYou: (own: number, runs: number) => ` · you ${own}/${runs}`,
    questionsTitle: "The questions, with your result",
    whoOwns: "Who owns it",
    noVenue: "No venue named.",
    readWhen: (name: string) => `Read when naming ${name}`,
    noSource: "No source cited at their item: named from memory.",
  },

  questions: {
    presentLabel: "Question types you are present in",
    ofN: " of {n}",
    presentHint:
      "A question type groups the questions that ask for the same thing. Present = named in at least a quarter of that type's answers.",
    presentSub: (flicker: number, absent: number) => `${flicker} flickering, ${absent} absent`,
    reliableLabel: "Reliable questions",
    reliableHint: "Questions where every repetition named you.",
    reliableSub: (n: number) => `of ${n} questions asked`,
    flickerLabel: "Flickering questions",
    flickerHint:
      "Named in some repetitions and not in others. The assistant already considers you there: these are the cheapest answers to win.",
    flickerSub: "named only some of the time",
    absentLabel: "Absent questions",
    absentHint: "Asked more than once and never named you.",
    absentSub: "never named",
    movedTitle: (label: string) => `What moved since ${label}`,
    movedSub: "Questions that flipped between named and absent, and question types that changed status.",
    won: (n: number) => `Won · ${n}`,
    lost: (n: number) => `Lost · ${n}`,
    noWon: "No question started naming you.",
    noLost: "No question stopped naming you.",
    beforeAfter: (before: number, after: number, runs: number) => `${before} → ${after} of ${runs}`,
    flipNote: (reps: number) =>
      `A single question is asked only ${reps} times, so one flip can be chance. A question that stays won or lost in the next report is a finding.`,
    standTitle: "Where do you stand, question type by question type?",
    standSubDemand:
      "Most worth winning first, weighted by how often people ask Google the same things. Open a row for the customers' actual questions, who owns the type and what the assistant reads when it names the leader.",
    standSub:
      "Most worth winning first. Open a row for the customers' actual questions, who owns the type and what the assistant reads when it names the leader.",
    standHint:
      "Absent = never named for this type. Flickering = named in fewer than a quarter of the answers. Present = named in at least a quarter. Bars compare your share with the leading rival's.",
    everyTitle: "Every question, with your result",
    everySub: "Sorted from the questions that name you most reliably to the ones that never do.",
    brandedTitle: "Questions that name you",
    brandedSub:
      "Asked to see what the assistant says about you by name. They are kept out of every score: being named when the question names you says nothing about being recommended.",
  },

  share: {
    answers: fixed<[n: number]>("answers"),
    comparable: (n: number) => `${n} comparable measurement${n === 1 ? "" : "s"}`,
    omitted: (n: number) => `, ${n} made another way left out`,
    namedHint: "Share of answers in the latest measurement that name you. The same number as on the Summary tab.",
    sovHint: "Your mentions as a share of every venue mention in the latest measurement. The same number as on the Summary tab.",
    yourRank: "Your rank",
    rankHint: (n: number, avg: string | number) =>
      `Among ${n} venues the assistants name for the same questions. Avg. position when named: ${avg}.`,
    reliableLabel: "Reliable questions (latest)",
    reliableHint: "Questions where every repetition in the latest measurement named you.",
    q1: "How is the share moving?",
    q1Sub: "Share of answers naming each venue, one point per measurement made the same way.",
    q1Hint:
      "Answers naming the venue / all category answers in that measurement. A monthly report is one point. Top five rivals of the latest measurement plus you. Measurements made with another model are left out, so every point is comparable.",
    oneMeasurement: "One measurement with this method so far. The second one draws the trend.",
    q2: "Who gets named?",
    q2Sub: "Share of all venue mentions in the latest measurement. Your slice highlighted.",
    q2Hint:
      "The ring splits every mention between venues, so slices add up to 100%. The number next to each name is that venue's share of voice.",
    sovCenter: "share of voice",
    q3: "Where do I win, where am I missing?",
    q3Sub: "Share per type of customer question. Sorted by your share.",
    q3Hint: "Each row is one intent from the battery. Leader = the rival named most often for that intent.",
    colType: "Question type",
    colLang: "Lang",
    colAnswers: "Answers",
    colShare: "Your share",
    colRank: "Rank",
    colLeader: "Leader",
    q4: "Does it differ by assistant and language?",
    q4Sub: "The same questions, split by platform and by the language they were asked in.",
    byPlatform: "By platform",
    byLanguage: "By language",
    q5: "When I am named, where in the answer?",
    q5Sub: (n: number) => `Latest measurement: ${n} answers.`,
    q5Hint: "Being first in the answer is worth more than being fifth. Absent = the answer did not name you at all.",
    positions: {
      first: "Named first",
      second: "Named second",
      third: "Named third",
      later: "Named later",
      absent: "Absent",
    },
    q6: "Which questions are reliable, which flicker?",
    q6Sub: "Per question, across repetitions in the latest measurement.",
    q6Hint:
      "Reliable = named every time. Flickering = sometimes. Absent = never. Flickering questions are the cheapest wins: the assistant already considers you.",
    q7: "Head to head",
    q7Sub: "Pick a rival. Across every measurement made the same way: the questions they win, and the sources behind them.",
    vsYou: " vs you ",
    h2hAnswers: " answers",
    h2hHint: "Answers naming each of you, across all measurement days.",
    rivalOnly: "They are named, you are not",
    rivalOnlyEmpty: "None. Every question they win, you are in too.",
    both: "Both named",
    bothEmpty: "No shared questions.",
    ownOnly: "You are named, they are not",
    ownOnlyEmpty: "None yet.",
    sourcesBehind: (rival: string) => `Sources behind ${rival}`,
    sourcesBehindHint: "Domains cited in answers that name the rival. Co-occurrence by answer, not proof the site wrote about them.",
    noCitations: "No citations recorded.",
    sourcesYou: "Sources behind you",
    sourcesYouEmpty: "No answer naming you has citations yet.",
  },

  sources: {
    gapActions: {
      Google: "Complete the Google Business Profile: attributes, photos, Q&A, review replies.",
      Social: "Post about this on Instagram or Facebook; the assistants read public profiles.",
      "Guides & blogs": "Pitch a listing or a mention to this guide; it is already in the answers.",
      "Travel aggregators": "Claim and complete the listing on this site.",
      Reddit: "Join the thread openly as the owner, or ask regulars to recommend you there.",
      "Other & venue sites": "Check whether this site lists venues; a page about you here is read next time.",
    } satisfies Record<SourceCategory, string>,
    categoryShort: {
      Google: "Google",
      Social: "Social",
      "Guides & blogs": "Guides",
      "Travel aggregators": "Travel",
      Reddit: "Reddit",
      "Other & venue sites": "Venue sites",
    } satisfies Record<SourceCategory, string>,
    categoryFull: {
      Google: "Google",
      Social: "Social",
      "Guides & blogs": "Guides & blogs",
      "Travel aggregators": "Travel aggregators",
      Reddit: "Reddit",
      "Other & venue sites": "Other & venue sites",
    } satisfies Record<SourceCategory, string>,
    rivalSiteAction: (rival: string) =>
      `This is ${rival}'s own website, read when they are recommended. Your site needs the same facts: menu with prices, hours, district, FAQ.`,
    citedHint: "Share of answers citing your website or your social profiles as a source.",
    citedNone: "No answer cites your website or profiles",
    behindLabel: "Sources behind your mentions",
    behindHint:
      "Distinct sources cited at the very list items that name you: what the assistant used for you, not a site that merely appears in the same answer.",
    behindMemory: "Named from memory, with nothing to quote",
    behindNotStored: "Answer texts are not stored for this measurement",
    gapLabel: "Sources backing only rivals",
    gapHint: "Cited at a rival's item in at least two answers and never at yours.",
    gapNone: "Every repeated source also backs you",
    newSince: (label: string) => `New since ${label}:`,
    readingTitle: "What is the assistant reading?",
    readingSub: "The sources behind the answers, and which of them back your mentions.",
    readingHintAttributed:
      "Category questions only. Cited = answers citing the domain anywhere. Backs you = answers where the domain is the footnote at the very item that names you.",
    readingHintCo:
      "Category questions only. Cited = answers citing the domain anywhere. Alongside you = answers citing the domain that also name you: co-occurrence, because the answer texts of this measurement are not stored.",
    citationsCenter: "citations",
    colDomain: "Domain",
    colType: "Type",
    colCited: "Cited",
    colBacks: "Backs you",
    colAlongside: "Alongside you",
    backsYouBadge: "backs you",
    gapsTitle: "Sources behind your rivals that never back you",
    gapsSubAttributed:
      "Cited at a rival's item in at least two answers and never at yours. A guide here is a page the assistant already trusts; a rival's own site shows what gets quoted.",
    gapsSubCo: "Cited in at least two answers that recommend someone else and in no answer that names you.",
    gapsEmpty: "Every source cited more than once also backs an answer that names you. Nothing to chase here.",
    colSource: "Source",
    colAnswers: "Answers",
    colBacksRivals: "Backs",
    colWhat: "What to do",
    rivalSite: "Rival's site",
  },

  actionsPage: {
    kinds: {
      record_update: "Google record",
      review_reply: "Review reply",
      site_change: "Website",
      guide_entry: "Guide entry",
      social_post: "Social",
      other: "Other",
    } as Record<string, string>,
    title: "What to do, most answers at stake first",
    sub: "Every item is derived from the measurement: the numbers that produced it are next to it, and the evidence is one click away.",
    hint: "Ordered by the answers a move would touch, weighted by how winnable it is: a question that already names you sometimes is cheaper to win than a type you are absent from.",
    changesTitle: "What have you changed, and did it work?",
    changesSub: "Log every fix with its date. The next report puts the score before and after it side by side, measured the same way.",
    changesHint:
      "Before = the last measurement finished before the change. After = the first measurement started after it. Only measurements of the assistant on this page count, so the two numbers are comparable.",
    empty: "Nothing logged yet. The first change you log starts the record.",
    before: "before",
    noBefore: "no comparable measurement before",
    after: "after",
    notSince: "not measured since",
    footer: "A score after a change is one measurement. Whether the difference is more than chance is on the Summary tab, next to the trend.",
  },

  answers: {
    saysTitle: "What does the assistant say about you?",
    saysSub:
      "The sentences that name you, and the words that travel with your name against the words that travel with your strongest rival's.",
    saysHint:
      "Quotes come from this measurement's answers with everything but the assistant's own words removed. Word counts are per answer, across every sentence naming the venue; five letters or more, common words dropped.",
    listTitle: "The answers themselves",
    listSub: (shown: number, total: number, named: number) =>
      `${shown} of ${total} answers from this measurement, the ${named} that name you first. Open one to read it as the customer would.`,
    listHint:
      "Every number in the panel is counted from these stored answers. Grey chips inside an answer are the sources the assistant cited at that spot.",
    empty: "No answers stored for this measurement.",
    namesYou: "names you",
    absent: "absent",
    names: (list: string, more: number) => ` · names ${list}${more > 0 ? ` and ${more} more` : ""}`,
    noText: "No text recorded for this answer.",
    cited: "Sources cited:",
    everyTitle: "Every question asked",
    everySub: "The whole battery, with how often each question named you in this measurement.",
    brandedNote: "branded, kept out of every score",
    namedCount: (own: number, runs: number) => `${own}/${runs} named`,
  },

  assistants: {
    reads: {
      google_aio: "Builds its answer on Google Search: pages that rank, the Google Business Profile, reviews.",
      perplexity: "Reads Instagram, Facebook, blogs and venue websites.",
      chatgpt: "Reads guides, lists and structured venue pages found by web search.",
      other: "",
    } satisfies Record<Platform, string>,
    cmpHead: (n: number) => ` · the same ${n} questions asked on each assistant · questions naming you directly left out`,
    openDetail: (assistant: string) => `Open ${assistant} in detail`,
    differently: "Do they see you differently?",
    differentlySub: "Compared answer for answer, after checking the difference against chance.",
    whereTitle: "Where does each one name you?",
    whereSub: "Answers naming you out of answers asked, per question type. A flag marks a type only one assistant gives you.",
    whereHint:
      "Each question is asked more than once on each assistant, so a cell like 3/6 means three of six answers named you. The flag appears when a type was asked at least three times on each assistant and the rates are half apart or more.",
    rowType: "Question type",
    rowQuestion: "Question",
    byQuestion: (n: number) => `Question by question (${n})`,
    recommendTitle: "Who does each one recommend?",
    recommendSub: "Share of answers naming each venue. You first, then the venues named most across the assistants.",
    colVenue: "Venue",
    readTitle: "What does each one read?",
    readSub: "Answers citing each source. A source both read works twice; one only a single assistant reads has to be won there.",
    colSource: "Source",
    insideHead: (n: number) => ` · one measurement covering ${n} assistants`,
    namedInOf: (own: number, runs: number) => `named in ${own} of ${runs} answers`,
    noCitations: "No citations.",
    onlyOne:
      "Only {assistant} was asked {period}, so there is nothing to put side by side for that period. The weekly report asks ChatGPT and Google AI the same questions in the same week; from the first one they are compared here, type by type and question by question.",
    onlyOnePeriod: ((period: string) => periodPhrase(period)) as PeriodPhrase,
    seriesTitle: "Every way this venue has been measured",
    seriesSub: "One row per series: an assistant asked with one model. Numbers are compared inside a row and never across rows.",
    seriesHint:
      "A series is every measurement made the same way. Changing the assistant or the model starts a new series, because two models answer differently even when nothing about the venue changed.",
    colAssistant: "Assistant",
    colMethod: "Measured with",
    colLatest: "Latest",
    colMeasurements: "Measurements",
    open: "Open",
  },

  setup: {
    scheduleTitle: "The report schedule",
    scheduleSub: "Reports run on their own. The same questions are asked every time, so one report can be compared with the last.",
    cadence: "Cadence",
    everyMonday: "Every Monday",
    everyMonth: "Every month",
    nextReport: (date: string, weekly: boolean) =>
      `Next report: ${date}. ${weekly ? "Read together with the website's traffic of the week before." : "It starts on the 1st and usually finishes within the day."}`,
    scheduledPart: "Scheduled reports are part of the Visibility plan.",
    assistantsAsked: "Assistants asked",
    googleDesc: "Gemini answering with Google Search, the grounding Google's own AI answers are built on.",
    chatgptDesc: "A GPT model answering with live web search, the way ChatGPT answers a customer.",
    questions: "Questions",
    inBattery: "{n} in the battery",
    eachTwice: "Each asked twice per assistant, because an assistant asked the same thing twice does not always answer the same.",
    brandedOut: (n: number) => ` ${n} of them name you directly and stay out of every score.`,
    manualTitle: "Questions and manual measurements",
    manualSub: "Edit the battery, or ask it now without waiting for the next report. A manual measurement joins the current period's numbers.",
    readsOnly: "This plan reads results only.",
    readsOnlyRest: " Running measurements is part of the Visibility plan.",
    howTitle: "How it is measured",
    howSub: "The rules every number in the panel follows.",
    latest: "Latest measurement",
    latestLine: (label: string, method: string, questions: number, reps: number, runs: number) =>
      `${label}, ${method}: ${questions} questions × ${reps} repetitions = ${runs} answers`,
    rules: [
      {
        term: "A mention is",
        text: "Your name in the assistant's own words. A link to your site or a footnote is a source, counted separately, never a mention.",
      },
      {
        term: "A source backs a venue when",
        text: "Its footnote sits at the list item naming that venue. A site cited elsewhere in the same answer does not count for you.",
      },
      {
        term: "An answer counts when",
        text: "It was built on a search. Asked without help, Google's assistant sometimes answers from memory; such an answer is stored as evidence, kept out of every number, and the question is asked again until each one has its answers.",
      },
      {
        term: "Comparisons",
        text: "Only inside one series: the same assistant asked with the same model. ChatGPT and Google AI are shown side by side and never added up, and changing a model starts a new series.",
      },
      {
        term: "Real change or noise",
        text: "Every movement is tested against chance before it is called a rise or a fall. With about 70 answers per assistant, a change counts from roughly 15 percentage points; anything smaller is reported as noise.",
      },
      {
        term: "Google AI",
        text: "Gemini with Google Search as its search tool. It is the closest reproducible measurement of what Google's AI answers; it is not a capture of an AI Overviews box on a results page.",
      },
      {
        term: "What a model does here",
        text: "Reads venue names out of an answer, and words the written summary. Every count, comparison and verdict is computed by the panel's own rules.",
      },
    ],
    dataSources: "Data sources (platform only)",
    gscConnected: (siteUrl: string, syncedTo: string | null, failed: boolean) =>
      `Search Console: ${siteUrl}${syncedTo ? `, synced to ${syncedTo}` : ", first sync pending"}${failed ? ", last sync failed" : ""}`,
    gscNotConnected: "Search Console: not connected",
    gscNote:
      "Search Console rows are never shown in the panel. They enter the written summary and the ordering of question types only next to a Google AI measurement, where Google's search demand and Google's answers describe one ecosystem.",
    gscError: (error: string) => ` Reading them failed: ${error}.`,
  },

  report: {
    locale: "en-GB",
    title: "Report",
    lockedTitle: "Part of the Visibility plan",
    lockedDesc:
      "A report on whether ChatGPT and Google AI recommend this venue, what changed since the last one, and what to do about it.",
    intro: (name: string) => `What the assistants say about ${name}, what changed, and what to do about it.`,
    noReport: "No report yet",
    noReportBody:
      "The first report appears here as soon as the first measurement finishes. It needs a set of questions your customers ask AI assistants.",
    range: (from: string, to: string) => `${from} to ${to}`,
    weekly: "Weekly report",
    monthly: "Monthly report",
    measurement: "Measurement",
    otherReports: "Other reports",
    headerLine: (name: string, assistants: string, measured: string, traffic: string | null) =>
      `${name} · ${assistants} asked ${measured}${traffic ? ` · website traffic ${traffic}` : ""}`,
    inTwo: "The report in two sentences",
    rankLine: (rank: number, brands: number) => `Rank #${rank} of ${brands} venues`,
    notRanked: "Not ranked yet",
    citedIn: " · own site cited in ",
    setAsideTitle: "Answers given from memory, without a search. Stored as evidence, kept out of every number, and asked again with a search.",
    setAside: (n: number) => ` · ${n} more from memory, not counted`,
    openInVisibility: "Open in AI Visibility",
    visitsByAssistant: "Visits by assistant",
    visitsEmpty: "No assistant sent a visitor this week.",
    visitsLine: (ai: number, views: number, beforeAi: number, beforeViews: number) =>
      `${ai} of ${views} page views came from an assistant; ${beforeAi} of ${beforeViews} the week before.`,
    landingTitle: "Where the assistants sent people",
    landingEmpty: "No landing pages yet.",
    landingNote: "The pages an assistant links are the pages it quotes.",
    crawlers: "AI crawlers",
    crawlersEmpty: "No AI crawler fetched the site this week.",
    crawlersLine: (hits: number, before: number) =>
      `${hits} fetches this week, ${before} the week before. An assistant can only quote pages its crawler has read.`,
    aiVisits: "Visits from AI assistants",
    weekBefore: (n: number) => `${n} the week before`,
    trafficFromAi: "Traffic from AI",
    crawlerFetches: "AI crawler fetches",
    monthVisits: (days: number) => `Visits from AI assistants · ${days} days`,
    monthSub: (pct: number, views: number) => `${pct}% of ${views} page views`,
    findingsTitle: "What changed, and what it means",
    findingsSub:
      "Findings worked out by rules from the stored answers and the site's traffic, most important first. A movement is only called a rise or a fall when it is more than chance.",
    findingsHint:
      "Each comparison is tested before it is worded: two measurements of an unchanged venue differ by chance, and a difference inside that range is reported as noise, not as news.",
    moreFindings: (n: number) => `${n} more finding${n === 1 ? "" : "s"}`,
    sideTitle: "The assistants, side by side",
    sideSub: "The same questions asked on each. Answers naming you out of answers asked, per question type.",
    sideAction: "Question by question, who each recommends, what each reads",
    websiteTitle: "The website that week",
    websiteSub: (range: string, views: number, visitors: number, beforeViews: number, beforeVisitors: number, conversions: number) =>
      `${range}: ${views} page views by ${visitors} visitors (${beforeViews} by ${beforeVisitors} the week before), ${conversions} ${conversions === 1 ? "conversion" : "conversions"}.`,
    websiteModule: "Website module",
    noSiteSub: "No website is linked to this workspace yet, so the report has no traffic to read.",
    installTracker: "Install the tracker",
    installRest: " and the next report shows the visits assistants send and the pages their crawlers read.",
    whatFirstSub: (assistant: string) => `The moves with the most answers at stake, from the ${assistant} answers.`,
    wholePlan: "The whole plan",
    howToRead:
      "How to read this: every question is asked {reps} times on each assistant, with web search on, and the answers are stored. Numbers from different assistants are shown side by side and never added up. The range next to a score is where the true value plausibly lies given the sample. {link}.",
    fullMethod: "The full method",
  },

  reports: {
    status: {
      pending: "Scheduled",
      running: "In progress",
      done: "Done",
      failed: "Failed",
    } satisfies Record<ReportStatus, string>,
    notStarted: "not started",
    everyMonday: "every Monday",
    everyMonth: "on the 1st of every month",
    description: (every: string, assistants: string) =>
      `Reports run on their own, ${every}, on ${assistants}. The same questions every time, so each report can be compared with the last.`,
    noneTitle: "No reports yet",
    firstRuns: (date: string) => `The first report runs on ${date}. It appears here and under Report once it finishes.`,
    notPart: "Scheduled reports are part of the Visibility plan. Upgrade and the first one runs at the start of next month.",
    beingMeasured: "Being measured now",
    nextReport: "Next report",
    running: (done: number, planned: number, failed: number) =>
      `${done} of ${planned} answers${failed > 0 ? `; ${failed} did not count and are being asked again` : ""}. The panel keeps showing the last finished report until this one is complete.`,
    queued: "Queued. It starts on its own and usually finishes within the hour.",
    startsOwn: "starts on its own, results land under Report",
    notPartHistory: "Scheduled reports are part of the Visibility plan. The history below stays available.",
    pastTitle: "Past reports",
    pastSub: "One row per report. Answers shows how many of the planned questions were answered.",
    noFinished: "No finished reports yet. The first one is above.",
    colReport: "Report",
    colCadence: "Cadence",
    colStatus: "Status",
    colAnswers: "Answers",
    colFinished: "Finished",
    cadence: { weekly: "weekly", monthly: "monthly" } satisfies Record<"weekly" | "monthly", string>,
    failedTitle: "Attempts that did not count (a provider error, or an answer given without a search) and were asked again.",
    askedAgain: (n: number) => `${n} asked again`,
    notFinished: "not finished",
    openReport: "Open report",
    footer: "Measurements made by hand or imported from elsewhere are not reports; they appear under AI Visibility, on the Assistants tab.",
  },

  /** Messages the server actions return to the user. Raw database errors stay as they are. */
  serverActions: {
    gscAdminOnly: "Only an admin can connect Search Console.",
    gscFormat: "Use the property exactly as Search Console names it: sc-domain:example.com or https://example.com/.",
    gscMissing: "Search Console tables are missing: apply supabase/migrations/20261109120000_analyst_and_gsc.sql.",
    gscSavedNoAccount: "Property saved. The daily sync starts once the server has a Search Console service account.",
    gscConnected: (rows: number, from: string, to: string) => `Connected. ${rows} rows loaded for ${from} to ${to}.`,
    gscSyncFailed: (error: string) =>
      `Property saved, but the first sync failed: ${error}. Check that the service account was added as a user of the property; the daily sync retries.`,
    noteAdminOnly: "Only an admin can write the note.",
    noteRate: "Six notes an hour is the limit for one workspace. Try later.",
    noteWritten: "Note written.",
    noteFailed: "Could not write the note.",
    logInvalid: "Pick what changed and where, give it a date and a short description.",
    logFailed: "Could not save the change.",
    logged: "Logged. The next measurement will show the score before and after it.",
    batteryAdminOnly: "Only admins can configure the battery.",
    promptsInvalid: "Check the prompts, one of them is invalid.",
    promptsSaved: (n: number) => `${n} prompts saved.`,
    generateInvalid: "Check the website address and the number of questions.",
    generatePlan: "The question battery is part of the Visibility plan. Upgrade on the Billing page.",
    generateRate: "That is enough generations for this hour. Edit the list you have, or try again later.",
    templates: "No AI key answered, so these are the standard templates.",
    regroupAdminOnly: "Only admins can regroup the battery.",
    regroupNoKey: "OPENROUTER_API_KEY is not set on the server.",
    regroupRate: "That is enough regrouping for this hour.",
    regroupNone: "No active questions to group.",
    regrouped: (questions: number, intents: number) => `${questions} questions grouped into ${intents} intents.`,
  },

  panel: panelEn,
  planItems: planItemsEn,
  insights: insightsEn,
  measure: measureEn,
  logChange: logChangeEn,
  writeNote: writeNoteEn,
  gsc: gscEn,
};

export type VisibilityContent = typeof en;

/* ------------------------------------------------------------------ */
/* Polski                                                              */
/* ------------------------------------------------------------------ */

const answersPl = (n: number) => plural(n, ANSWERS_PL);

const pl: VisibilityContent = {
  meta: {
    summary: "Widoczność w AI",
    questions: "Pytania · Widoczność w AI",
    share: "Konkurenci · Widoczność w AI",
    sources: "Źródła · Widoczność w AI",
    actions: "Co robić · Widoczność w AI",
    answers: "Odpowiedzi · Widoczność w AI",
    assistants: "Asystenci · Widoczność w AI",
    setup: "Pomiar · Widoczność w AI",
    report: "Raport",
    reports: "Historia raportów",
  },

  common: {
    none: "–",
    noData: "Brak danych.",
    seePlans: "Zobacz plany",
    reportHistory: "Historia raportów",
    setUpQuestions: "Ustaw pytania",
    namedInAnswers: "Wymieniany w odpowiedziach",
    shareOfVoice: "Udział głosu",
    sinceLastMeasurement: "Od ostatniego pomiaru",
    noLongerCited: "Już niecytowane:",
    never: "nigdy",
    you: "Ty",
    statusIntent: { none: "Brak", flicker: "Czasem", present: "Obecny" },
    statusQuestion: { reliable: "Zawsze", flicker: "Czasem", absent: "Nigdy", single: "Zadane raz" },
    answersPlausibly: (n: number) => `{k} z {n} ${answersPl(n)} · prawdopodobnie {range}`,
    namedInPlausibly: (n: number) => `wymieniany w {k} z {n} ${answersPl(n)} · prawdopodobnie {range}`,
    previousScore: (score: string, period: string, label: string) => `poprzednio ${score} (${periodName("pl", period, label)})`,
    setAside: "{n} z pamięci, niewliczone",
  },

  frame: {
    answersPerQuestion: (n: number) => `{n} ${answersPl(n)}, ×{reps} na pytanie`,
    categoryIn: (category: string, place: string) => `${category}${place ? `, ${place}` : ""}`,
    setAsideTitle:
      "Odpowiedzi, których asystent udzielił z pamięci, bez wyszukiwania. Są zapisane jako dowody, nie wchodzą do żadnej liczby, a pytania zadano ponownie z wyszukiwaniem.",
    progressHead: (label: string) => `Trwa pomiar raportu za ${label}:`,
    progressCount: "{done} z {planned} odpowiedzi.",
    progressNote: "Liczby poniżej pochodzą z ostatniego zakończonego raportu; niepełny pomiar nigdy nie jest pokazywany jako wynik.",
    loadErrorTitle: "Nie udało się wczytać pomiarów.",
    loadErrorBody:
      "To błąd odczytu, a nie pusty panel: Twoje dane są na miejscu. Odśwież stronę; jeśli błąd się powtarza, napisz do pomocy technicznej i podaj ten komunikat:",
    noMeasurements: "Nie ma jeszcze pomiarów. Ten widok wypełni się po pierwszym raporcie.",
    noMeasurementsLink: "Ustaw pytania i uruchom pierwszy pomiar",
  },

  summary: {
    steps: [
      {
        title: "Zapisz zestaw pytań",
        body: "Proponowana lista pytań, które Twoi klienci zadają asystentom AI. Przejrzyj ją, popraw, dodaj własne pytania i zapisz.",
      },
      {
        title: "Uruchom pierwszy pomiar",
        body: "Każde pytanie zadajemy dwa razy, z włączonym wyszukiwaniem w sieci, a odpowiedzi zapisujemy jako dowody. Trwa to kilka minut.",
      },
      {
        title: "Przeczytaj kolejny raport",
        body: "Jeden pomiar to migawka, dwa pokazują kierunek. Popraw to, co wskazują wyniki, a kolejny raport pokaże, czy zadziałało.",
      },
    ],
    gettingStarted: "Pierwsze kroki",
    gettingStartedCan: "Trzy kroki do pierwszego wyniku widoczności.",
    gettingStartedCannot: "Jak panel dochodzi do pierwszego wyniku widoczności.",
    namedHint:
      "Odsetek odpowiedzi w tym pomiarze, które wymieniają Twój lokal. Pytania, które same zawierają Twoją nazwę, są pominięte. Pasek pod liczbą to zakres, w którym prawdopodobnie leży prawdziwy wynik: zapytany ponownie, asystent odpowiada trochę inaczej.",
    sovHint:
      "Twoje wzmianki jako część wszystkich wzmianek o lokalach w odpowiedziach. Zmienia się także wtedy, gdy zyskują lub tracą konkurenci, nie tylko Ty.",
    sovSub: (total: number, brands: number) =>
      `z {total} ${plural(total, ["wzmianki", "wzmianek", "wzmianek"])} o lokalach, łącznie {brands} ${plural(brands, ["lokal", "lokale", "lokali"])}`,
    rank: "Pozycja",
    rankOf: " z {n}",
    rankHint:
      "Twoje miejsce wśród wszystkich lokali, które asystent wymienia przy tych samych pytaniach, według liczby odpowiedzi z każdym z nich.",
    rankNext: (name: string, share: string) => `Następny: ${name}, ${share} odpowiedzi`,
    rankLeader: (name: string, share: string) => `Lider: ${name}, ${share} odpowiedzi`,
    rankNone: "Nie wymieniono innego lokalu",
    cited: "Cytowanie własnej strony",
    citedHint:
      "Odsetek odpowiedzi, które podają Twoją stronę lub profile jako źródło. Asystenci polecają na podstawie stron, które mogą zacytować.",
    citedInstead: (list: string) => `Cytowane zamiast niej: ${list}`,
    citedMemory: "Wymieniany z pamięci, bez źródła do zacytowania",
    saysWeek: "Co mówi pomiar z tego tygodnia",
    says: "Co mówi ten pomiar",
    saysSub: (n: number, assistant: string) =>
      `Wyliczone według stałych reguł z ${n} ${answersPl(n)} asystenta ${assistant}: każde porównanie najpierw sprawdzamy, czy nie jest dziełem przypadku.`,
    fullReport: "Pełny raport: wszyscy asystenci i ruch na stronie",
    moving: "Czy coś się zmienia?",
    movingSub:
      "Jeden punkt to jeden pomiar. Pasek to zakres, w którym prawdopodobnie leży prawdziwa wartość; zmiana w obrębie paska jest w granicach przypadku.",
    movingHint:
      "Pomiary wykonane inaczej (inny asystent, inny model, import) są rysowane cienką przerywaną linią i nigdy nie są porównywane z pomiarem na tej stronie.",
    namedOverTime: "Wymieniany w odpowiedziach w czasie",
    baseline: (rate: string, label: string) =>
      `To pierwszy pomiar: wynik ${rate} (${label}) to Twój punkt wyjścia. Kolejny raport pokaże tu porównanie.`,
    whatFirst: "Od czego zacząć",
    whatFirstSub: "Działania, od których zależy najwięcej odpowiedzi, według tego pomiaru.",
    wholePlan: "Cały plan i dziennik zmian",
  },

  changes: {
    otherMethod: (prevLabel: string, prevMethod: string, method: string) =>
      `Poprzedni pomiar (${prevLabel}) wykonano metodą ${prevMethod}, ten metodą ${method}. Liczb z różnych metod nie porównujemy. Porównanie pojawi się tu po kolejnym pomiarze wykonanym tak samo.`,
    noEarlier: "Nie ma jeszcze wcześniejszego pomiaru wykonanego tak samo. Porównanie pojawi się tu po następnym.",
    more: (n: number) => `i jeszcze ${n}`,
    since: (label: string) => `Od poprzedniego pomiaru (${label})`,
    methodLine: (method: string, reps: number, before: number, after: number, now: string) =>
      `${method}, ×${reps} na pytanie · ${before} → ${after} ${answersPl(after)} · teraz ${now}`,
    pointsSuffix: " pkt",
    quiet: "Brak zmian poza granicami przypadku: te same typy pytań, konkurenci i źródła co ostatnio.",
    intentsTitle: "Typy pytań, które się zmieniły",
    intentsEmpty: "Każdy typ pytania zachował swój status.",
    rivalsTitle: "Zmiany u konkurentów",
    rivalsEmpty: "Żaden konkurent nie zmienił się o więcej niż jedną dziesiątą odpowiedzi.",
    questionsTitle: "Pytania zyskane i stracone",
    questionsEmpty: "Żadne pytanie nie przeszło między obecnością a brakiem.",
    won: "zyskane",
    lost: "stracone",
    behind: "Źródła za Twoimi wzmiankami:",
    nothingCited: "brak źródeł przy wpisach z Twoją nazwą",
    behindNote: "(przypisy przy wpisach z Twoją nazwą, wtedy i teraz)",
    newSources: "Nowe źródła czytane przez asystentów:",
  },

  plan: {
    kinds: {
      flicker: "Łatwa wygrana",
      lost: "Do odzyskania",
      guide: "Wpis w przewodniku",
      intent: "Typ pytania do zdobycia",
      rival_site: "Dorównaj konkurentowi",
      citation: "Twoja strona",
    },
    title: "Plan",
    fromLatest: (n: number) => `z ostatnich ${n} ${answersPl(n)}, od najważniejszych`,
    empty:
      "Nie ma czego gonić: każdy typ pytania stabilnie wymienia Twój lokal, a Twoja strona jest cytowana. Utrzymaj to i przeczytaj kolejny raport.",
    atStake: (n: number) => `${n} ${answersPl(n)} do ugrania`,
    evidence: "Dowody",
    footer: "Zrobione? Zapisz to niżej, a kolejny raport pokaże wynik przed zmianą i po niej.",
  },

  analyst: {
    eyebrow: "Podsumowanie słowami",
    noneCanWrite: (label: string) =>
      `Nie ma jeszcze pisanego podsumowania za ${label}. Powstaje z faktów na tej stronie; żadna liczba w nim nie jest wymyślona.`,
    noneRead: (label: string) => `Nie ma jeszcze pisanego podsumowania za ${label}. Powstanie po zakończeniu raportu.`,
    byRules: (date: string, n: number) =>
      `Napisane według reguł panelu ${date} na podstawie ${n} ${plural(n, ["faktu", "faktów", "faktów"])} wyliczonych przez panel.`,
    byModel: (date: string, n: number) =>
      `Zredagowane przez DeepSeek ${date} na podstawie ${n} ${plural(n, ["faktu", "faktów", "faktów"])} wyliczonych przez panel. Model nie widział surowych odpowiedzi i niczego nie liczył; zdanie z liczbą spoza faktów jest usuwane.`,
    hover: "Najedź na oznaczenie faktu, aby je przeczytać.",
  },

  says: {
    inWords: "Słowami asystentów",
    noQuote: (venue: string) => `Żadna odpowiedź w tym pomiarze nie wymienia lokalu ${venue}, więc nie ma jeszcze czego cytować.`,
    asked: "pytanie: ",
    wordsYou: "Słowa przy Twojej nazwie",
    nothingRepeats: "Nic się jeszcze nie powtarza.",
    wordsRival: (name: string) => `Słowa przy nazwie ${name}`,
    rivalOnly:
      "Mówią tak o nich, nigdy o Tobie: {words}. Jeśli coś z tego dotyczy także Ciebie, napisz o tym na swojej stronie i w profilach.",
  },

  intents: {
    branded: "z nazwą",
    counts: (questions: number, runs: number) =>
      `${questions} ${plural(questions, QUESTIONS_PL)} · ${runs} ${answersPl(runs)}`,
    aria: (own: string, leader: string) => `Ty ${own}, lider ${leader}`,
    you: "Ty",
    leader: "lider",
    noRival: "brak",
    leads: "prowadzi: ",
    noDominates: "żaden konkurent nie dominuje",
    mobileYou: (own: number, runs: number) => ` · Ty ${own}/${runs}`,
    questionsTitle: "Pytania i Twój wynik",
    whoOwns: "Kto prowadzi",
    noVenue: "Nie wymieniono żadnego lokalu.",
    readWhen: (name: string) => `Źródła, gdy asystent wymienia ${name}`,
    noSource: "Przy tym wpisie nie ma źródła: wymieniony z pamięci.",
  },

  questions: {
    presentLabel: "Typy pytań z Twoją obecnością",
    ofN: " z {n}",
    presentHint:
      "Typ pytania grupuje pytania o to samo. Obecny = wymieniany w co najmniej jednej czwartej odpowiedzi danego typu.",
    presentSub: (flicker: number, absent: number) => `${flicker} z obecnością czasem, ${absent} bez obecności`,
    reliableLabel: "Pytania, w których jesteś zawsze",
    reliableHint: "Pytania, w których każde powtórzenie wymieniło Twój lokal.",
    reliableSub: (n: number) => `z ${n} ${plural(n, ["zadanego pytania", "zadanych pytań", "zadanych pytań"])}`,
    flickerLabel: "Pytania, w których jesteś czasem",
    flickerHint:
      "W części powtórzeń Twój lokal pada, w innych nie. Asystent już Cię tam bierze pod uwagę: te odpowiedzi najłatwiej zdobyć.",
    flickerSub: "wymieniany tylko czasami",
    absentLabel: "Pytania, w których Cię nie ma",
    absentHint: "Zadane więcej niż raz i ani razu nie wymieniły Twojego lokalu.",
    absentSub: "nigdy nie wymieniony",
    movedTitle: (label: string) => `Co się zmieniło od poprzedniego pomiaru (${label})`,
    movedSub: "Pytania, które przeszły między obecnością a brakiem, i typy pytań, które zmieniły status.",
    won: (n: number) => `Zyskane · ${n}`,
    lost: (n: number) => `Stracone · ${n}`,
    noWon: "Żadne pytanie nie zaczęło wymieniać Twojego lokalu.",
    noLost: "Żadne pytanie nie przestało wymieniać Twojego lokalu.",
    beforeAfter: (before: number, after: number, runs: number) => `${before} → ${after} z ${runs}`,
    flipNote: (reps: number) =>
      `Jedno pytanie zadajemy tylko ${reps} razy, więc pojedyncza zmiana może być przypadkiem. Pytanie, które w kolejnym raporcie nadal jest zyskane lub stracone, to już wniosek.`,
    standTitle: "Jak wypadasz w poszczególnych typach pytań?",
    standSubDemand:
      "Najpierw to, co najbardziej warto zdobyć, z wagą według tego, jak często ludzie pytają o to samo w Google. Otwórz wiersz, aby zobaczyć prawdziwe pytania klientów, kto prowadzi w danym typie i co czyta asystent, gdy wymienia lidera.",
    standSub:
      "Najpierw to, co najbardziej warto zdobyć. Otwórz wiersz, aby zobaczyć prawdziwe pytania klientów, kto prowadzi w danym typie i co czyta asystent, gdy wymienia lidera.",
    standHint:
      "Brak = nigdy nie wymieniony w tym typie. Czasem = wymieniony w mniej niż jednej czwartej odpowiedzi. Obecny = w co najmniej jednej czwartej. Paski porównują Twój udział z udziałem lidera.",
    everyTitle: "Wszystkie pytania i Twój wynik",
    everySub: "Od pytań, które wymieniają Twój lokal najpewniej, do tych, które nie wymieniają go nigdy.",
    brandedTitle: "Pytania z Twoją nazwą",
    brandedSub:
      "Zadawane, żeby zobaczyć, co asystent mówi o Tobie z nazwy. Nie wchodzą do żadnego wyniku: to, że asystent wymienia lokal, o który go zapytano, nie mówi nic o polecaniu.",
  },

  share: {
    answers: (n: number) => answersPl(n),
    comparable: (n: number) =>
      `${n} ${plural(n, ["porównywalny pomiar", "porównywalne pomiary", "porównywalnych pomiarów"])}`,
    omitted: (n: number) => `, pominięte wykonane inaczej: ${n}`,
    namedHint: "Odsetek odpowiedzi w ostatnim pomiarze, które wymieniają Twój lokal. Ta sama liczba co w zakładce Podsumowanie.",
    sovHint:
      "Twoje wzmianki jako część wszystkich wzmianek o lokalach w ostatnim pomiarze. Ta sama liczba co w zakładce Podsumowanie.",
    yourRank: "Twoja pozycja",
    rankHint: (n: number, avg: string | number) =>
      `Wśród ${n} ${plural(n, ["lokalu", "lokali", "lokali"])}, które asystenci wymieniają przy tych samych pytaniach. Średnie miejsce w odpowiedzi, gdy pada Twoja nazwa: ${avg}.`,
    reliableLabel: "Pytania, w których jesteś zawsze (ostatni pomiar)",
    reliableHint: "Pytania, w których każde powtórzenie w ostatnim pomiarze wymieniło Twój lokal.",
    q1: "Jak zmienia się udział?",
    q1Sub: "Odsetek odpowiedzi wymieniających każdy lokal, jeden punkt na każdy pomiar wykonany tak samo.",
    q1Hint:
      "Odpowiedzi wymieniające lokal / wszystkie odpowiedzi na pytania kategorii w tym pomiarze. Raport miesięczny to jeden punkt. Pięciu największych konkurentów z ostatniego pomiaru i Ty. Pomiary wykonane innym modelem są pominięte, więc każdy punkt da się porównać.",
    oneMeasurement: "Na razie jeden pomiar tą metodą. Drugi pokaże kierunek.",
    q2: "Kto jest wymieniany?",
    q2Sub: "Udział we wszystkich wzmiankach o lokalach w ostatnim pomiarze. Twoja część jest wyróżniona.",
    q2Hint:
      "Pierścień dzieli wszystkie wzmianki między lokale, więc części sumują się do 100%. Liczba przy nazwie to udział głosu danego lokalu.",
    sovCenter: "udział głosu",
    q3: "Gdzie wygrywam, a gdzie mnie brakuje?",
    q3Sub: "Udział w każdym typie pytań klientów. Posortowane według Twojego udziału.",
    q3Hint: "Każdy wiersz to jeden typ pytania z baterii. Lider = konkurent wymieniany najczęściej w tym typie.",
    colType: "Typ pytania",
    colLang: "Język",
    colAnswers: "Odpowiedzi",
    colShare: "Twój udział",
    colRank: "Pozycja",
    colLeader: "Lider",
    q4: "Czy wynik różni się między asystentami i językami?",
    q4Sub: "Te same pytania w podziale na asystenta i na język, w którym je zadano.",
    byPlatform: "Według asystenta",
    byLanguage: "Według języka",
    q5: "Gdy pada moja nazwa, w którym miejscu odpowiedzi?",
    q5Sub: (n: number) => `Ostatni pomiar: ${n} ${answersPl(n)}.`,
    q5Hint: "Pierwsze miejsce w odpowiedzi jest warte więcej niż piąte. Brak = odpowiedź w ogóle nie wymieniła Twojego lokalu.",
    positions: {
      first: "Wymieniony pierwszy",
      second: "Wymieniony drugi",
      third: "Wymieniony trzeci",
      later: "Wymieniony dalej",
      absent: "Brak",
    },
    q6: "W których pytaniach jesteś zawsze, a w których czasem?",
    q6Sub: "Dla każdego pytania, we wszystkich powtórzeniach ostatniego pomiaru.",
    q6Hint:
      "Zawsze = wymieniony za każdym razem. Czasem = tylko w części powtórzeń. Nigdy = ani razu. Pytania z oceną „czasem” najłatwiej wygrać: asystent już Cię bierze pod uwagę.",
    q7: "Porównanie z konkurentem",
    q7Sub: "Wybierz konkurenta. We wszystkich pomiarach wykonanych tak samo: pytania, które wygrywa, i źródła, które za tym stoją.",
    vsYou: " kontra Ty ",
    h2hAnswers: " odpowiedzi",
    h2hHint: "Odpowiedzi wymieniające każdy z lokali, ze wszystkich dni pomiaru.",
    rivalOnly: "Oni są wymieniani, Ty nie",
    rivalOnlyEmpty: "Brak. W każdym pytaniu, które wygrywają, jesteś także Ty.",
    both: "Oba lokale wymienione",
    bothEmpty: "Brak wspólnych pytań.",
    ownOnly: "Ty jesteś wymieniany, oni nie",
    ownOnlyEmpty: "Na razie brak.",
    sourcesBehind: (rival: string) => `Źródła za lokalem ${rival}`,
    sourcesBehindHint:
      "Domeny cytowane w odpowiedziach, które wymieniają konkurenta. To współwystępowanie w odpowiedzi, a nie dowód, że strona o nim pisała.",
    noCitations: "Brak zapisanych cytowań.",
    sourcesYou: "Źródła za Twoim lokalem",
    sourcesYouEmpty: "Żadna odpowiedź z Twoim lokalem nie ma jeszcze cytowań.",
  },

  sources: {
    gapActions: {
      Google: "Uzupełnij Profil Firmy w Google: atrybuty, zdjęcia, pytania i odpowiedzi, odpowiedzi na opinie.",
      Social: "Opublikuj o tym post na Instagramie lub Facebooku; asystenci czytają publiczne profile.",
      "Guides & blogs": "Zaproponuj temu przewodnikowi wpis lub wzmiankę o lokalu; ten serwis już pojawia się w odpowiedziach.",
      "Travel aggregators": "Przejmij i uzupełnij wizytówkę lokalu w tym serwisie.",
      Reddit: "Dołącz do wątku otwarcie jako właściciel albo poproś stałych gości, żeby Cię tam polecili.",
      "Other & venue sites": "Sprawdź, czy ta strona publikuje listy lokali; strona o Tobie zostanie przeczytana przy kolejnym pytaniu.",
    },
    categoryShort: {
      Google: "Google",
      Social: "Social media",
      "Guides & blogs": "Przewodniki",
      "Travel aggregators": "Podróże",
      Reddit: "Reddit",
      "Other & venue sites": "Strony lokali",
    },
    categoryFull: {
      Google: "Google",
      Social: "Social media",
      "Guides & blogs": "Przewodniki i blogi",
      "Travel aggregators": "Serwisy podróżnicze",
      Reddit: "Reddit",
      "Other & venue sites": "Inne strony i strony lokali",
    },
    rivalSiteAction: (rival: string) =>
      `To własna strona lokalu ${rival}, czytana, gdy asystent go poleca. Na Twojej stronie potrzebne są te same informacje: menu z cenami, godziny otwarcia, dzielnica, FAQ.`,
    citedHint: "Odsetek odpowiedzi, które podają jako źródło Twoją stronę lub Twoje profile społecznościowe.",
    citedNone: "Żadna odpowiedź nie cytuje Twojej strony ani profili",
    behindLabel: "Źródła za Twoimi wzmiankami",
    behindHint:
      "Różne źródła cytowane dokładnie przy wpisach z Twoją nazwą: to, z czego asystent skorzystał, pisząc o Tobie, a nie strona, która tylko pojawia się w tej samej odpowiedzi.",
    behindMemory: "Wymieniany z pamięci, bez źródła do zacytowania",
    behindNotStored: "Dla tego pomiaru nie zapisano treści odpowiedzi",
    gapLabel: "Źródła wspierające tylko konkurentów",
    gapHint: "Cytowane przy wpisie konkurenta w co najmniej dwóch odpowiedziach i nigdy przy Twoim.",
    gapNone: "Każde powtarzające się źródło wspiera też Ciebie",
    newSince: (label: string) => `Nowe od poprzedniego pomiaru (${label}):`,
    readingTitle: "Co czyta asystent?",
    readingSub: "Źródła odpowiedzi i to, które z nich wspierają Twoje wzmianki.",
    readingHintAttributed:
      "Tylko pytania kategorii. Cytowana = odpowiedzi, które gdziekolwiek cytują domenę. Wspiera Ciebie = odpowiedzi, w których domena jest przypisem dokładnie przy wpisie z Twoją nazwą.",
    readingHintCo:
      "Tylko pytania kategorii. Cytowana = odpowiedzi, które gdziekolwiek cytują domenę. Obok Ciebie = odpowiedzi cytujące domenę, które wymieniają też Twój lokal: to tylko współwystępowanie, bo treści odpowiedzi z tego pomiaru nie zostały zapisane.",
    citationsCenter: "cytowania",
    colDomain: "Domena",
    colType: "Rodzaj",
    colCited: "Cytowana",
    colBacks: "Wspiera Ciebie",
    colAlongside: "Obok Ciebie",
    backsYouBadge: "wspiera Ciebie",
    gapsTitle: "Źródła konkurentów, które nigdy nie wspierają Ciebie",
    gapsSubAttributed:
      "Cytowane przy wpisie konkurenta w co najmniej dwóch odpowiedziach i nigdy przy Twoim. Przewodnik na tej liście to strona, której asystent już ufa; własna strona konkurenta pokazuje, co jest cytowane.",
    gapsSubCo: "Cytowane w co najmniej dwóch odpowiedziach polecających kogoś innego i w żadnej odpowiedzi z Twoim lokalem.",
    gapsEmpty: "Każde źródło cytowane więcej niż raz wspiera też odpowiedź z Twoim lokalem. Nie ma tu czego gonić.",
    colSource: "Źródło",
    colAnswers: "Odpowiedzi",
    colBacksRivals: "Wspiera",
    colWhat: "Co zrobić",
    rivalSite: "Strona konkurenta",
  },

  actionsPage: {
    kinds: {
      record_update: "Profil w Google",
      review_reply: "Odpowiedź na opinię",
      site_change: "Strona www",
      guide_entry: "Wpis w przewodniku",
      social_post: "Social media",
      other: "Inne",
    },
    title: "Co robić: najpierw to, od czego zależy najwięcej odpowiedzi",
    sub: "Każdy punkt wynika z pomiaru: obok są liczby, z których powstał, a dowody są o jedno kliknięcie dalej.",
    hint: "Kolejność według liczby odpowiedzi, na które wpłynie działanie, z wagą według szansy na sukces: pytanie, w którym Twój lokal już czasem pada, łatwiej wygrać niż typ, w którym Cię nie ma.",
    changesTitle: "Co zostało zmienione i czy to zadziałało?",
    changesSub: "Zapisuj każdą poprawkę z datą. Kolejny raport zestawi wynik przed nią i po niej, zmierzony tak samo.",
    changesHint:
      "Przed = ostatni pomiar zakończony przed zmianą. Po = pierwszy pomiar rozpoczęty po niej. Liczą się tylko pomiary asystenta z tej strony, więc obie liczby da się porównać.",
    empty: "Nic jeszcze nie zapisano. Pierwsza zapisana zmiana rozpoczyna historię.",
    before: "przed",
    noBefore: "brak porównywalnego pomiaru przed",
    after: "po",
    notSince: "od tej pory bez pomiaru",
    footer: "Wynik po zmianie to jeden pomiar. Czy różnica wykracza poza przypadek, pokazuje zakładka Podsumowanie, obok wykresu w czasie.",
  },

  answers: {
    saysTitle: "Co asystent mówi o Tobie?",
    saysSub:
      "Zdania z Twoją nazwą oraz słowa, które pojawiają się przy Twojej nazwie, obok słów przy nazwie najsilniejszego konkurenta.",
    saysHint:
      "Cytaty pochodzą z odpowiedzi z tego pomiaru i zawierają wyłącznie słowa samego asystenta. Słowa liczymy na odpowiedź, we wszystkich zdaniach z nazwą lokalu; tylko słowa od pięciu liter, bez najpospolitszych.",
    listTitle: "Same odpowiedzi",
    listSub: (shown: number, total: number, named: number) =>
      `${shown} z ${total} ${answersPl(total)} z tego pomiaru, najpierw te z Twoim lokalem (${named}). Otwórz dowolną, aby przeczytać ją tak, jak zobaczy ją klient.`,
    listHint:
      "Każda liczba w panelu jest policzona z tych zapisanych odpowiedzi. Szare etykiety w odpowiedzi to źródła, które asystent zacytował w tym miejscu.",
    empty: "Dla tego pomiaru nie zapisano odpowiedzi.",
    namesYou: "z Twoim lokalem",
    absent: "bez Ciebie",
    names: (list: string, more: number) => ` · wymienia: ${list}${more > 0 ? ` i jeszcze ${more}` : ""}`,
    noText: "Dla tej odpowiedzi nie zapisano treści.",
    cited: "Cytowane źródła:",
    everyTitle: "Wszystkie zadane pytania",
    everySub: "Cała bateria pytań i to, jak często każde pytanie wymieniło Twój lokal w tym pomiarze.",
    brandedNote: "z nazwą, poza wszystkimi wynikami",
    namedCount: (own: number, runs: number) => `wymieniony ${own}/${runs}`,
  },

  assistants: {
    reads: {
      google_aio: "Buduje odpowiedź na wyszukiwarce Google: strony wysoko w wynikach, Profil Firmy w Google, opinie.",
      perplexity: "Czyta Instagram, Facebooka, blogi i strony lokali.",
      chatgpt: "Czyta przewodniki, zestawienia i uporządkowane strony lokali znalezione w wyszukiwarce.",
      other: "",
    },
    cmpHead: (n: number) =>
      ` · te same ${n} ${plural(n, QUESTIONS_PL)} zadane każdemu asystentowi · pomijamy pytania z Twoją nazwą`,
    openDetail: (assistant: string) => `Szczegóły: ${assistant}`,
    differently: "Czy widzą Cię inaczej?",
    differentlySub: "Porównane odpowiedź po odpowiedzi, po sprawdzeniu, czy różnica nie jest dziełem przypadku.",
    whereTitle: "Gdzie każdy z nich wymienia Twój lokal?",
    whereSub:
      "Odpowiedzi z Twoim lokalem na tle wszystkich odpowiedzi, w każdym typie pytania. Flaga oznacza typ, w którym wymienia Cię tylko jeden asystent.",
    whereHint:
      "Każde pytanie zadajemy każdemu asystentowi więcej niż raz, więc komórka 3/6 oznacza, że trzy z sześciu odpowiedzi wymieniły Twój lokal. Flaga pojawia się, gdy typ zadano każdemu asystentowi co najmniej trzy razy, a wyniki różnią się o połowę lub więcej.",
    rowType: "Typ pytania",
    rowQuestion: "Pytanie",
    byQuestion: (n: number) => `Pytanie po pytaniu (${n})`,
    recommendTitle: "Kogo poleca każdy z nich?",
    recommendSub: "Odsetek odpowiedzi wymieniających każdy lokal. Najpierw Ty, potem lokale wymieniane najczęściej przez asystentów.",
    colVenue: "Lokal",
    readTitle: "Co czyta każdy z nich?",
    readSub:
      "Odpowiedzi cytujące każde źródło. Źródło czytane przez obu działa podwójnie; takie, które czyta tylko jeden asystent, trzeba zdobyć właśnie u niego.",
    colSource: "Źródło",
    insideHead: (n: number) => ` · jeden pomiar, liczba asystentów: ${n}`,
    namedInOf: (own: number, runs: number) => `wymieniany w ${own} z ${runs} ${answersPl(runs)}`,
    noCitations: "Brak cytowań.",
    onlyOne:
      "W okresie {period} pytaliśmy tylko asystenta {assistant}, więc nie ma czego zestawić. Raport tygodniowy zadaje ChatGPT i Google AI te same pytania w tym samym tygodniu; od pierwszego takiego raportu porównanie pojawi się tutaj, typ po typie i pytanie po pytaniu.",
    onlyOnePeriod: (period: string, label: string) => periodName("pl", period, label),
    seriesTitle: "Wszystkie sposoby, w jakie mierzono ten lokal",
    seriesSub:
      "Jeden wiersz to jedna seria: jeden asystent pytany jednym modelem. Liczby porównujemy w obrębie wiersza, nigdy między wierszami.",
    seriesHint:
      "Seria to wszystkie pomiary wykonane tak samo. Zmiana asystenta lub modelu zaczyna nową serię, bo dwa modele odpowiadają inaczej, nawet gdy w lokalu nic się nie zmieniło.",
    colAssistant: "Asystent",
    colMethod: "Metoda pomiaru",
    colLatest: "Ostatni pomiar",
    colMeasurements: "Pomiary",
    open: "Otwórz",
  },

  setup: {
    scheduleTitle: "Harmonogram raportów",
    scheduleSub:
      "Raporty uruchamiają się same. Za każdym razem zadajemy te same pytania, więc każdy raport można porównać z poprzednim.",
    cadence: "Częstotliwość",
    everyMonday: "W każdy poniedziałek",
    everyMonth: "Co miesiąc",
    nextReport: (date: string, weekly: boolean) =>
      `Kolejny raport: ${date}. ${weekly ? "Czytany razem z ruchem na stronie z poprzedniego tygodnia." : "Zaczyna się 1. dnia miesiąca i zwykle kończy tego samego dnia."}`,
    scheduledPart: "Raporty według harmonogramu są częścią planu Visibility.",
    assistantsAsked: "Pytani asystenci",
    googleDesc: "Gemini odpowiadający z użyciem wyszukiwarki Google, na której opierają się odpowiedzi AI samego Google.",
    chatgptDesc: "Model GPT odpowiadający z wyszukiwaniem w sieci na żywo, tak jak ChatGPT odpowiada klientowi.",
    questions: "Pytania",
    inBattery: "{n} w baterii pytań",
    eachTwice:
      "Każde zadajemy dwa razy każdemu asystentowi, bo asystent zapytany dwa razy o to samo nie zawsze odpowiada tak samo.",
    brandedOut: (n: number) => ` Pytania z Twoją nazwą (${n}) nie wchodzą do żadnego wyniku.`,
    manualTitle: "Pytania i pomiary ręczne",
    manualSub:
      "Edytuj baterię pytań albo zadaj ją teraz, bez czekania na kolejny raport. Pomiar ręczny dołącza do liczb bieżącego okresu.",
    readsOnly: "Ten plan daje tylko wgląd w wyniki.",
    readsOnlyRest: " Uruchamianie pomiarów jest częścią planu Visibility.",
    howTitle: "Jak mierzymy",
    howSub: "Zasady, według których powstaje każda liczba w panelu.",
    latest: "Ostatni pomiar",
    latestLine: (label: string, method: string, questions: number, reps: number, runs: number) =>
      `${label}, ${method}: ${questions} ${plural(questions, QUESTIONS_PL)} × ${reps} ${plural(reps, ["powtórzenie", "powtórzenia", "powtórzeń"])} = ${runs} ${answersPl(runs)}`,
    rules: [
      {
        term: "Wzmianka to",
        text: "Twoja nazwa w słowach samego asystenta. Link do Twojej strony lub przypis to źródło, liczone osobno, nigdy jako wzmianka.",
      },
      {
        term: "Źródło wspiera lokal, gdy",
        text: "Jego przypis stoi przy wpisie z nazwą tego lokalu. Strona cytowana w innym miejscu tej samej odpowiedzi nie liczy się na Twoją korzyść.",
      },
      {
        term: "Odpowiedź się liczy, gdy",
        text: "Powstała na podstawie wyszukiwania. Asystent Google czasem odpowiada z pamięci; taka odpowiedź zostaje zapisana jako dowód, nie wchodzi do żadnej liczby, a pytanie zadajemy ponownie, aż każde ma swoje odpowiedzi.",
      },
      {
        term: "Porównania",
        text: "Tylko w obrębie jednej serii: ten sam asystent pytany tym samym modelem. ChatGPT i Google AI pokazujemy obok siebie i nigdy ich nie sumujemy, a zmiana modelu zaczyna nową serię.",
      },
      {
        term: "Prawdziwa zmiana czy przypadek",
        text: "Każdą zmianę sprawdzamy pod kątem przypadku, zanim nazwiemy ją wzrostem lub spadkiem. Przy około 70 odpowiedziach na asystenta zmiana liczy się od mniej więcej 15 punktów procentowych; mniejsza jest w granicach przypadku.",
      },
      {
        term: "Google AI",
        text: "Gemini z wyszukiwarką Google jako narzędziem wyszukiwania. To najbliższy powtarzalny pomiar tego, co odpowiada AI Google; nie jest to zrzut ramki AI Overviews ze strony wyników.",
      },
      {
        term: "Co robi tu model",
        text: "Odczytuje nazwy lokali z odpowiedzi i redaguje pisane podsumowanie. Każde zliczenie, porównanie i ocenę wylicza panel według własnych reguł.",
      },
    ],
    dataSources: "Źródła danych (tylko platforma)",
    gscConnected: (siteUrl: string, syncedTo: string | null, failed: boolean) =>
      `Search Console: ${siteUrl}${syncedTo ? `, zsynchronizowano do ${syncedTo}` : ", czeka na pierwszą synchronizację"}${failed ? ", ostatnia synchronizacja nie powiodła się" : ""}`,
    gscNotConnected: "Search Console: niepołączone",
    gscNote:
      "Dane z Search Console nigdy nie są pokazywane w panelu. Trafiają do pisanego podsumowania i do kolejności typów pytań tylko obok pomiaru Google AI, gdzie popyt w wyszukiwarce Google i odpowiedzi Google opisują to samo środowisko.",
    gscError: (error: string) => ` Odczyt nie powiódł się: ${error}.`,
  },

  report: {
    locale: "pl-PL",
    title: "Raport",
    lockedTitle: "Część planu Visibility",
    lockedDesc:
      "Raport o tym, czy ChatGPT i Google AI polecają ten lokal, co się zmieniło od poprzedniego raportu i co z tym zrobić.",
    intro: (name: string) => `Co asystenci mówią o lokalu ${name}, co się zmieniło i co z tym zrobić.`,
    noReport: "Nie ma jeszcze raportu",
    noReportBody:
      "Pierwszy raport pojawi się tutaj zaraz po zakończeniu pierwszego pomiaru. Potrzebny jest do niego zestaw pytań, które Twoi klienci zadają asystentom AI.",
    range: (from: string, to: string) => `od ${from} do ${to}`,
    weekly: "Raport tygodniowy",
    monthly: "Raport miesięczny",
    measurement: "Pomiar",
    otherReports: "Inne raporty",
    headerLine: (name: string, assistants: string, measured: string, traffic: string | null) =>
      `${name} · ${assistants}: pytania zadane ${measured}${traffic ? ` · ruch na stronie ${traffic}` : ""}`,
    inTwo: "Raport w dwóch zdaniach",
    rankLine: (rank: number, brands: number) => `Pozycja #${rank} z ${brands} ${plural(brands, ["lokalu", "lokali", "lokali"])}`,
    notRanked: "Jeszcze bez pozycji",
    citedIn: " · cytowanie własnej strony: ",
    setAsideTitle:
      "Odpowiedzi z pamięci, bez wyszukiwania. Zapisane jako dowody, poza wszystkimi liczbami, a pytania zadano ponownie z wyszukiwaniem.",
    setAside: (n: number) => ` · ${n} z pamięci, niewliczone`,
    openInVisibility: "Otwórz w Widoczności w AI",
    visitsByAssistant: "Wejścia według asystenta",
    visitsEmpty: "W tym tygodniu żaden asystent nie przysłał odwiedzających.",
    visitsLine: (ai: number, views: number, beforeAi: number, beforeViews: number) =>
      `${ai} z ${views} ${plural(views, ["odsłony", "odsłon", "odsłon"])} pochodziło od asystenta; tydzień wcześniej ${beforeAi} z ${beforeViews}.`,
    landingTitle: "Dokąd asystenci kierowali ludzi",
    landingEmpty: "Na razie brak stron wejścia.",
    landingNote: "Strony, do których asystent linkuje, to strony, które cytuje.",
    crawlers: "Roboty AI",
    crawlersEmpty: "W tym tygodniu żaden robot AI nie pobrał strony.",
    crawlersLine: (hits: number, before: number) =>
      `Pobrania w tym tygodniu: ${hits}, tydzień wcześniej: ${before}. Asystent może cytować tylko strony, które przeczytał jego robot.`,
    aiVisits: "Wejścia od asystentów AI",
    weekBefore: (n: number) => `tydzień wcześniej ${n}`,
    trafficFromAi: "Ruch z AI",
    crawlerFetches: "Pobrania przez roboty AI",
    monthVisits: (days: number) => `Wejścia od asystentów AI · ${days} ${plural(days, ["dzień", "dni", "dni"])}`,
    monthSub: (pct: number, views: number) => `${pct}% z ${views} ${plural(views, ["odsłony", "odsłon", "odsłon"])}`,
    findingsTitle: "Co się zmieniło i co to znaczy",
    findingsSub:
      "Wnioski wyliczone według reguł z zapisanych odpowiedzi i ruchu na stronie, od najważniejszych. Zmianę nazywamy wzrostem lub spadkiem tylko wtedy, gdy wykracza poza przypadek.",
    findingsHint:
      "Każde porównanie sprawdzamy, zanim je opiszemy: dwa pomiary lokalu, w którym nic się nie zmieniło, różnią się przypadkowo, a różnica w tym zakresie jest w granicach przypadku, a nie nowiną.",
    moreFindings: (n: number) => `Jeszcze ${n} ${plural(n, ["wniosek", "wnioski", "wniosków"])}`,
    sideTitle: "Asystenci obok siebie",
    sideSub: "Te same pytania zadane każdemu. Odpowiedzi z Twoim lokalem na tle wszystkich, w każdym typie pytania.",
    sideAction: "Pytanie po pytaniu, kogo poleca każdy z nich i co czyta",
    websiteTitle: "Strona www w tym tygodniu",
    websiteSub: (range: string, views: number, visitors: number, beforeViews: number, beforeVisitors: number, conversions: number) =>
      `${range}: ${views} ${plural(views, ["odsłona", "odsłony", "odsłon"])}, ${visitors} ${plural(visitors, ["odwiedzający", "odwiedzających", "odwiedzających"])} (tydzień wcześniej ${beforeViews} i ${beforeVisitors}), ${conversions} ${plural(conversions, ["konwersja", "konwersje", "konwersji"])}.`,
    websiteModule: "Moduł Strona www",
    noSiteSub: "Do tego panelu nie jest jeszcze podpięta strona, więc raport nie ma ruchu do odczytania.",
    installTracker: "Zainstaluj skrypt pomiarowy",
    installRest: ", a kolejny raport pokaże wejścia od asystentów i strony czytane przez ich roboty.",
    whatFirstSub: (assistant: string) => `Działania, od których zależy najwięcej odpowiedzi, według odpowiedzi ${assistant}.`,
    wholePlan: "Cały plan",
    howToRead:
      "Jak to czytać: każde pytanie zadajemy {reps} razy każdemu asystentowi, z włączonym wyszukiwaniem w sieci, a odpowiedzi zapisujemy. Liczby od różnych asystentów pokazujemy obok siebie i nigdy ich nie sumujemy. Zakres przy wyniku to przedział, w którym przy tej liczbie odpowiedzi prawdopodobnie leży prawdziwa wartość. {link}.",
    fullMethod: "Pełna metoda",
  },

  reports: {
    status: {
      pending: "Zaplanowany",
      running: "W trakcie",
      done: "Gotowy",
      failed: "Nieudany",
    },
    notStarted: "nie rozpoczęto",
    everyMonday: "w każdy poniedziałek",
    everyMonth: "1. dnia każdego miesiąca",
    description: (every: string, assistants: string) =>
      `Raporty uruchamiają się same, ${every}, dla asystentów: ${assistants}. Za każdym razem te same pytania, więc każdy raport można porównać z poprzednim.`,
    noneTitle: "Nie ma jeszcze raportów",
    firstRuns: (date: string) => `Pierwszy raport ruszy ${date}. Po zakończeniu pojawi się tutaj i w zakładce Raport.`,
    notPart:
      "Raporty według harmonogramu są częścią planu Visibility. Po zmianie planu pierwszy raport ruszy na początku kolejnego miesiąca.",
    beingMeasured: "Trwa pomiar",
    nextReport: "Kolejny raport",
    running: (done: number, planned: number, failed: number) =>
      `${done} z ${planned} ${answersPl(planned)}${failed > 0 ? `; niezaliczone i zadawane ponownie: ${failed}` : ""}. Do czasu zakończenia panel pokazuje ostatni gotowy raport.`,
    queued: "W kolejce. Ruszy sam i zwykle kończy się w ciągu godziny.",
    startsOwn: "rusza sam, wyniki trafią do zakładki Raport",
    notPartHistory: "Raporty według harmonogramu są częścią planu Visibility. Historia poniżej pozostaje dostępna.",
    pastTitle: "Poprzednie raporty",
    pastSub: "Jeden wiersz to jeden raport. Kolumna Odpowiedzi pokazuje, na ile zaplanowanych pytań padła odpowiedź.",
    noFinished: "Nie ma jeszcze zakończonych raportów. Pierwszy jest powyżej.",
    colReport: "Raport",
    colCadence: "Częstotliwość",
    colStatus: "Status",
    colAnswers: "Odpowiedzi",
    colFinished: "Zakończony",
    cadence: { weekly: "tygodniowy", monthly: "miesięczny" },
    failedTitle: "Próby, które się nie liczyły (błąd dostawcy albo odpowiedź bez wyszukiwania) i zostały zadane ponownie.",
    askedAgain: (n: number) => `ponownie: ${n}`,
    notFinished: "niezakończony",
    openReport: "Otwórz raport",
    footer:
      "Pomiary ręczne i zaimportowane z innych źródeł nie są raportami; znajdziesz je w Widoczności w AI, w widoku Asystenci.",
  },

  serverActions: {
    gscAdminOnly: "Tylko administrator może połączyć Search Console.",
    gscFormat: "Wpisz usługę dokładnie tak, jak nazywa ją Search Console: sc-domain:example.com lub https://example.com/.",
    gscMissing: "Brakuje tabel Search Console: zastosuj supabase/migrations/20261109120000_analyst_and_gsc.sql.",
    gscSavedNoAccount: "Usługa zapisana. Codzienna synchronizacja ruszy, gdy serwer będzie miał konto serwisowe Search Console.",
    gscConnected: (rows: number, from: string, to: string) => `Połączono. Wczytane wiersze: ${rows}, za okres od ${from} do ${to}.`,
    gscSyncFailed: (error: string) =>
      `Usługa zapisana, ale pierwsza synchronizacja nie powiodła się: ${error}. Sprawdź, czy konto serwisowe dodano jako użytkownika usługi; codzienna synchronizacja spróbuje ponownie.`,
    noteAdminOnly: "Tylko administrator może napisać podsumowanie.",
    noteRate: "Limit to sześć podsumowań na godzinę dla jednego panelu. Spróbuj później.",
    noteWritten: "Podsumowanie napisane.",
    noteFailed: "Nie udało się napisać podsumowania.",
    logInvalid: "Wybierz, co się zmieniło i gdzie, podaj datę i krótki opis.",
    logFailed: "Nie udało się zapisać zmiany.",
    logged: "Zapisano. Kolejny pomiar pokaże wynik przed zmianą i po niej.",
    batteryAdminOnly: "Tylko administratorzy mogą ustawiać baterię pytań.",
    promptsInvalid: "Sprawdź pytania, jedno z nich jest niepoprawne.",
    promptsSaved: (n: number) => `Zapisano: ${n} ${plural(n, QUESTIONS_PL)}.`,
    generateInvalid: "Sprawdź adres strony i liczbę pytań.",
    generatePlan: "Bateria pytań jest częścią planu Visibility. Zmień plan na stronie Rozliczenia.",
    generateRate: "Limit generowania na tę godzinę został wyczerpany. Popraw obecną listę albo spróbuj później.",
    templates: "Żaden klucz AI nie odpowiedział, więc to standardowe szablony.",
    regroupAdminOnly: "Tylko administratorzy mogą grupować baterię pytań.",
    regroupNoKey: "Na serwerze nie ustawiono OPENROUTER_API_KEY.",
    regroupRate: "Limit grupowania na tę godzinę został wyczerpany.",
    regroupNone: "Brak aktywnych pytań do pogrupowania.",
    regrouped: (questions: number, intents: number) =>
      `Pogrupowano ${questions} ${plural(questions, QUESTIONS_PL)}, liczba typów pytań: ${intents}.`,
  },

  panel: panelPl,
  planItems: planItemsPl,
  insights: insightsPl,
  measure: measurePl,
  logChange: logChangePl,
  writeNote: writeNotePl,
  gsc: gscPl,
};

export const VISIBILITY_CONTENT: Record<PanelLang, VisibilityContent> = { en, pl };
