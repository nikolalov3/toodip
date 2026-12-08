/**
 * The panel's own dictionary, Polish and English. Separate from the marketing
 * dictionary on purpose: the panel ships sections gradually (navigation and
 * the Visibility frame first), so this file only holds what is translated,
 * and every entry exists in both languages by construction of the type.
 *
 * No server imports here: client components (sidebar, tabs) read the same
 * dictionaries. The chosen language travels as a cookie, read server-side in
 * lib/panel-lang.ts.
 */

export type PanelLang = "en" | "pl";

export const PANEL_LANG_COOKIE = "panel-lang";

export function isPanelLang(value: unknown): value is PanelLang {
  return value === "en" || value === "pl";
}

export interface PanelDict {
  languageName: string;
  nav: {
    groups: { measure: string; setup: string; account: string };
    /** Keyed by route, so lib/nav.ts stays the single source of structure. */
    items: Record<string, { label: string; description?: string }>;
  };
  visibility: {
    title: string;
    description: string;
    tabs: {
      summary: string;
      questions: string;
      competitors: string;
      sources: string;
      actions: string;
    };
    /** One plain sentence per view: what it shows, then what to do with it. */
    intros: Record<string, { what: string; takeaway: string }>;
    locked: {
      title: string;
      description: string;
      cta: string;
    };
    measuring: string;
  };
  languageSwitch: {
    label: string;
  };
}

const en: PanelDict = {
  languageName: "English",
  nav: {
    groups: { measure: "Measure", setup: "Setup", account: "Account" },
    items: {
      "/report": {
        label: "Report",
        description: "The latest report: what changed, what it means, what to do.",
      },
      "/visibility": {
        label: "AI Visibility",
        description: "Whether AI assistants recommend your venue when customers ask.",
      },
      "/overview": {
        label: "Website",
        description: "Traffic, visits from AI, conversions and AI crawlers.",
      },
      "/survey": { label: "Survey" },
      "/reports": {
        label: "Report history",
        description: "Every report, past and scheduled.",
      },
      "/visibility/setup": {
        label: "Measurement",
        description: "The question battery, the schedule, and manual runs.",
      },
      "/install": { label: "Install" },
      "/team": { label: "Team" },
      "/account": { label: "Account" },
      "/billing": { label: "Billing" },
      "/clients": { label: "Clients" },
    },
  },
  visibility: {
    title: "AI Visibility",
    description:
      "Whether AI assistants recommend your venue when customers ask, who they name instead, and what to fix so they name you.",
    tabs: {
      summary: "Summary",
      questions: "Questions",
      competitors: "Competitors",
      sources: "Sources",
      actions: "What to do",
    },
    intros: {
      "/visibility": {
        what: "How often AI assistants name your venue, and whether that is changing.",
        takeaway: "Start here. Everything below links to its evidence.",
      },
      "/visibility/questions": {
        what: "The exact customer questions we ask, and which ones name you.",
        takeaway: "A question you lose is a lead: something to win next month.",
      },
      "/visibility/share": {
        what: "Who the assistants recommend instead of you, and how often.",
        takeaway: "Watch the venues above you, not the whole list.",
      },
      "/visibility/sources": {
        what: "The websites assistants read before answering, and whether yours is one of them.",
        takeaway: "Being readable on these sites is how you get named.",
      },
      "/visibility/actions": {
        what: "Everything worth doing, sorted by how many answers are at stake.",
        takeaway: "Mark what you do; the next report shows whether it worked.",
      },
      "/visibility/answers": {
        what: "The assistants' full answers, stored word for word as evidence.",
        takeaway: "Every number in this panel can be traced to one of these.",
      },
      "/visibility/assistants": {
        what: "Each assistant measured side by side: ChatGPT and Google AI.",
        takeaway: "They read different sources, so they answer differently.",
      },
      "/visibility/setup": {
        what: "The question battery, the report schedule, and manual measurements.",
        takeaway: "Set once. Reports then repeat the same questions every month.",
      },
    },
    locked: {
      title: "Part of the Visibility plan",
      description:
        "Measure whether ChatGPT and Google AI recommend this venue, see which sources they cite, and track the score as you fix things.",
      cta: "See plans",
    },
    measuring: "A measurement is running. Numbers update as answers come in.",
  },
  languageSwitch: { label: "Panel language" },
};

const pl: PanelDict = {
  languageName: "Polski",
  nav: {
    groups: { measure: "Pomiary", setup: "Ustawienia", account: "Konto" },
    items: {
      "/report": {
        label: "Raport",
        description: "Najnowszy raport: co się zmieniło, co to znaczy, co robić.",
      },
      "/visibility": {
        label: "Widoczność w AI",
        description: "Czy asystenci AI polecają Twój lokal, gdy pytają klienci.",
      },
      "/overview": {
        label: "Strona www",
        description: "Ruch, wejścia z AI, konwersje i roboty AI.",
      },
      "/survey": { label: "Ankieta" },
      "/reports": {
        label: "Historia raportów",
        description: "Każdy raport, przeszły i zaplanowany.",
      },
      "/visibility/setup": {
        label: "Pomiar",
        description: "Bateria pytań, harmonogram i pomiary ręczne.",
      },
      "/install": { label: "Instalacja" },
      "/team": { label: "Zespół" },
      "/account": { label: "Konto" },
      "/billing": { label: "Rozliczenia" },
      "/clients": { label: "Klienci" },
    },
  },
  visibility: {
    title: "Widoczność w AI",
    description:
      "Czy asystenci AI polecają Twój lokal, gdy pytają klienci, kogo wymieniają zamiast Ciebie i co poprawić, żeby wymieniali Ciebie.",
    tabs: {
      summary: "Podsumowanie",
      questions: "Pytania",
      competitors: "Konkurenci",
      sources: "Źródła",
      actions: "Co robić",
    },
    intros: {
      "/visibility": {
        what: "Jak często asystenci AI wymieniają Twój lokal i czy to się zmienia.",
        takeaway: "Zacznij tutaj. Wszystko niżej prowadzi do swoich dowodów.",
      },
      "/visibility/questions": {
        what: "Dokładne pytania klientów, które zadajemy, i te, w których padasz z nazwy.",
        takeaway: "Przegrane pytanie to trop: coś do wygrania w przyszłym miesiącu.",
      },
      "/visibility/share": {
        what: "Kogo asystenci polecają zamiast Ciebie i jak często.",
        takeaway: "Patrz na lokale nad Tobą, nie na całą listę.",
      },
      "/visibility/sources": {
        what: "Strony, które asystenci czytają przed odpowiedzią, i czy Twoja jest wśród nich.",
        takeaway: "Obecność na tych stronach to droga do bycia wymienianym.",
      },
      "/visibility/actions": {
        what: "Wszystko, co warto zrobić, posortowane liczbą odpowiedzi do ugrania.",
        takeaway: "Odznaczaj, co zrobisz; następny raport pokaże, czy zadziałało.",
      },
      "/visibility/answers": {
        what: "Pełne odpowiedzi asystentów, zapisane słowo w słowo jako dowód.",
        takeaway: "Każdą liczbę w tym panelu można doprowadzić do jednej z nich.",
      },
      "/visibility/assistants": {
        what: "Każdy asystent zmierzony obok siebie: ChatGPT i Google AI.",
        takeaway: "Czytają inne źródła, więc odpowiadają inaczej.",
      },
      "/visibility/setup": {
        what: "Bateria pytań, harmonogram raportów i pomiary ręczne.",
        takeaway: "Ustawiasz raz. Raporty powtarzają te same pytania co miesiąc.",
      },
    },
    locked: {
      title: "Część planu Visibility",
      description:
        "Zmierz, czy ChatGPT i Google AI polecają ten lokal, zobacz, jakie źródła cytują, i śledź wynik w miarę poprawek.",
      cta: "Zobacz plany",
    },
    measuring: "Trwa pomiar. Liczby aktualizują się w miarę spływania odpowiedzi.",
  },
  languageSwitch: { label: "Język panelu" },
};

export const PANEL_DICTS: Record<PanelLang, PanelDict> = { en, pl };
