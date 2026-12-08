/**
 * The panel's workspace pages (Website, Install, Billing, Team, Account,
 * onboarding), Polish and English. Same idea as lib/panel-i18n.ts: one typed
 * shape, two dictionaries, so a missing Polish line is a type error.
 *
 * Server components pick a dictionary with getPanelLang(); client components
 * never import this file, they receive their slice through props. Values with
 * {placeholders} are filled with fill() on the server; the few templates a
 * client component needs are filled in that component with a plain replace.
 *
 * Data stays as it is: site names, domains, plan names and blurbs from
 * lib/billing.ts, Stripe statuses, numbers.
 */

import { parseISO } from "date-fns";

import { formatDate } from "@/lib/format";
import type { PanelLang } from "@/lib/panel-i18n";
import type { BusinessCategory, EmojiPolicy, MemberRole, ToneKey } from "@/types/domain";

/** Replaces {name} in a template with vars.name. Unknown names stay as they are. */
export function fill(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

/** "8 Dec 2026" in English (unchanged), "8 gru 2026" in Polish. */
export function formatPanelDate(iso: string, lang: PanelLang): string {
  if (lang === "en") return formatDate(iso);
  return parseISO(iso).toLocaleDateString("pl-PL", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export interface TrendChartCopy {
  /** {n} days, {total} views, {ai} from AI. */
  ariaLabel: string;
  views: string;
  fromAi: string;
  rest: string;
  tapHint: string;
}

export interface LinkSiteFormCopy {
  placeholder: string;
  pending: string;
  submit: string;
}

export interface CopyBlockCopy {
  copy: string;
  copied: string;
}

export interface PlanActionsCopy {
  currentPlan: string;
  notConnected: string;
  openingCheckout: string;
  choosePlan: string;
  opening: string;
  manage: string;
}

export interface AccountFormsCopy {
  name: {
    title: string;
    description: string;
    label: string;
    saving: string;
    save: string;
  };
  password: {
    title: string;
    description: string;
    newLabel: string;
    repeatLabel: string;
    note: string;
    changing: string;
    change: string;
  };
}

export interface UserMenuCopy {
  account: string;
  workspace: string;
  /** {name}: the workspace switched to. */
  nowWorkingIn: string;
  signOut: string;
  roles: Record<MemberRole, string>;
}

export interface OnboardingWizardCopy {
  steps: Array<{ title: string; hint: string }>;
  savedToast: string;
  fields: {
    name: string;
    category: string;
    city: string;
    district: string;
    address: string;
    description: string;
    descriptionNote: string;
    tone: string;
    emoji: string;
    signOff: string;
    toneDescriptors: string;
    preferredWords: string;
    bannedPhrases: string;
    doNotMention: string;
    negativePolicy: string;
    negativePolicyNote: string;
    escalationEmail: string;
    escalationPhone: string;
    escalationNote: string;
    autoApprove: string;
    /** Options for 5, 4 and 3 stars, in that order. */
    starOptions: [string, string, string];
    drafts: string;
    primaryLanguage: string;
    polish: string;
    english: string;
    riskFlagged: string;
    beforePublish: string;
  };
  categories: Record<BusinessCategory, string>;
  tones: Record<ToneKey, string>;
  toneHints: Record<ToneKey, string>;
  emojiPolicies: Record<EmojiPolicy, string>;
  emojiPolicyHints: Record<EmojiPolicy, string>;
  back: string;
  continue: string;
  saving: string;
  finish: string;
}

export interface WorkspaceContent {
  common: {
    /** {days} */
    lastDays: string;
    /** {days} */
    comparedWith: string;
    /** Unit after a change in a rate. */
    pts: string;
    hintLabel: string;
    noPrevious: string;
    error: { title: string; retry: string };
    noSite: string;
    /** "{n} of {total} visitors" */
    ofVisitors: string;
    conversionRate: string;
    /** "Conversions · {days} days" */
    conversionsDays: string;
    /** Polish names for the fixed channel labels services/stats.ts returns. */
    channelLabels: Record<string, string>;
    /** Polish names for the fixed conversion and section labels. */
    eventLabels: Record<string, string>;
    roles: Record<MemberRole, string>;
  };
  websiteTabs: {
    label: string;
    /** Keyed by route, as in lib/nav.ts WEBSITE_TABS. */
    tabs: Record<string, string>;
  };
  trendChart: TrendChartCopy;
  overview: {
    metaTitle: string;
    title: string;
    /** {site} */
    descriptionSite: string;
    descriptionNoSite: string;
    pageviewsLabel: string;
    pageviewsHint: string;
    uniquesLabel: string;
    uniquesHint: string;
    fromAiLabel: string;
    fromAiHint: string;
    conversionsHint: string;
    rateHint: string;
    truncated: string;
    q1Title: string;
    q1Sub: string;
    q1Hint: string;
    q2Title: string;
    q2Sub: string;
    q2Empty: string;
  };
  traffic: {
    metaTitle: string;
    description: string;
    verdictAll: string;
    /** {sending} {verb} {silent} {verb2} */
    verdictSome: string;
    sendOne: string;
    sendMany: string;
    notOne: string;
    notMany: string;
    and: string;
    q1Title: string;
    q1Sub: string;
    q1Hint: string;
    q1Empty: string;
    /** {name} {days} */
    sparkLabel: string;
    q2Title: string;
    q2Sub: string;
    q2Hint: string;
    q2Empty: string;
    q3Title: string;
    q3Sub: string;
    q3Hint: string;
    q3Empty: string;
  };
  conversions: {
    metaTitle: string;
    description: string;
    tooFew: string;
    more: string;
    less: string;
    equal: string;
    rateHint: string;
    aiActLabel: string;
    aiActSub: string;
    aiActHint: string;
    restActLabel: string;
    restActSub: string;
    restActHint: string;
    conversionsHint: string;
    q1Title: string;
    q1Sub: string;
    q1Hint: string;
    legend: [string, string];
    q1Empty: string;
    q2Title: string;
    q2Sub: string;
    q2Hint: string;
    q2Empty: string;
  };
  bots: {
    metaTitle: string;
    description: string;
    lastSeen: string;
    missing: string;
    q1Title: string;
    q1Sub: string;
    q1Hint: string;
    noneBefore: string;
    installLink: string;
    colCrawler: string;
    colFetches: string;
    miniLabel: string;
    lastFetch: string;
    lastUnknown: string;
    reads: string;
    q2Title: string;
    q2Sub: string;
    allGood: string;
    footBefore: string;
  };
  install: {
    metaTitle: string;
    title: string;
    description: string;
    linkTitle: string;
    linkSub: string;
    linkForm: LinkSiteFormCopy;
    copyBlock: CopyBlockCopy;
    trackerTitle: string;
    trackerSub: string;
    trackerHint: string;
    eventsTitle: string;
    eventsSub: string;
    eventsExampleLink: string;
    eventsNoteBefore: string;
    eventsNoteAfter: string;
    botsTitle: string;
    botsSub: string;
    botsHint: string;
    botsP1a: string;
    botsPayload: string;
    botsP1b: string;
    botsP1c: string;
    botsP2a: string;
    botsP2b: string;
  };
  billing: {
    metaTitle: string;
    title: string;
    descriptionAgency: string;
    description: string;
    /** {plan} */
    confirmed: string;
    confirmedUnlocked: string;
    confirmedEnd: string;
    planLabel: string;
    /** {status} {plan} */
    runningAs: string;
    /** {date} */
    renews: string;
    noSubscription: string;
    usageLabel: string;
    notIncluded: string;
    included: string;
    usageHint: string;
    usageHintLocked: string;
    reportLabel: string;
    reportHint: string;
    reportHintLocked: string;
    plansTitle: string;
    plansDescription: string;
    plansDescriptionOff: string;
    perMonth: string;
    currentPlan: string;
    invoicesTitle: string;
    invoicesDescription: string;
    actions: PlanActionsCopy;
  };
  team: {
    metaTitle: string;
    title: string;
    /** {tenant} */
    description: string;
    membersTitle: string;
    membersDescription: string;
    colName: string;
    colRole: string;
    colJobTitle: string;
    colJoined: string;
    you: string;
    notSet: string;
    permissionsTitle: string;
    permissionsDescription: string;
    colCapability: string;
    yes: string;
    no: string;
    capabilities: {
      see: string;
      run: string;
      profile: string;
      billing: string;
      allClients: string;
    };
    workspaceTitle: string;
    fieldName: string;
    fieldSlug: string;
    fieldPlan: string;
    fieldCreated: string;
  };
  account: {
    metaTitle: string;
    title: string;
    description: string;
    signedInAs: string;
    email: string;
    role: string;
    workspace: string;
    forms: AccountFormsCopy;
  };
  userMenu: UserMenuCopy;
  appShell: {
    setupNotFinished: string;
    platformConsole: string;
    platformConsoleHint: string;
    setupHint: string;
    workingIn: string;
    switch: string;
  };
  onboarding: {
    metaTitle: string;
    /** {name} */
    title: string;
    intro: string;
    skipBefore: string;
    skipLink: string;
    skipAfter: string;
    wizard: OnboardingWizardCopy;
  };
  /** Messages server actions send back as toasts. */
  actions: {
    billing: {
      ownerPlan: string;
      notConnectedKeys: string;
      /** {plan} */
      notPurchasable: string;
      noCheckoutUrl: string;
      redirectingCheckout: string;
      ownerBilling: string;
      notConnected: string;
      noCustomer: string;
      redirecting: string;
    };
    account: {
      checkForm: string;
      passwordTooShort: string;
      passwordMismatch: string;
      passwordChanged: string;
      nameMissing: string;
      nameUpdated: string;
    };
    stats: {
      adminOnly: string;
      enterAddress: string;
      notAnAddress: string;
      tableNotReady: string;
      alreadyLinked: string;
      linkedExisting: string;
      added: string;
    };
  };
}

const roles = {
  en: {
    platform_admin: "Platform admin",
    tenant_admin: "Workspace admin",
    tenant_member: "Member",
  },
  pl: {
    platform_admin: "Administrator platformy",
    tenant_admin: "Administrator",
    tenant_member: "Członek zespołu",
  },
} satisfies Record<PanelLang, Record<MemberRole, string>>;

const en: WorkspaceContent = {
  common: {
    lastDays: "Last {days} days",
    comparedWith: "compared with the {days} days before",
    pts: " pts",
    hintLabel: "What does this mean?",
    noPrevious: "No previous period to compare with",
    error: {
      title: "The latest numbers did not load",
      retry: "Reload the page in a moment. If it keeps happening, write to us.",
    },
    noSite:
      "No website is linked to this workspace yet. Add its address under Install, paste the tracker, and data appears with the first visits.",
    ofVisitors: "{n} of {total} visitors",
    conversionRate: "Conversion rate",
    conversionsDays: "Conversions · {days} days",
    channelLabels: {},
    eventLabels: {},
    roles: roles.en,
  },
  websiteTabs: {
    label: "Website views",
    tabs: {
      "/overview": "Traffic",
      "/traffic": "From AI",
      "/conversions": "Conversions",
      "/bots": "AI crawlers",
    },
  },
  trendChart: {
    ariaLabel:
      "Page views per day, last {n} days: {total} in total, {ai} from AI assistants. Focus the chart and use the arrow keys to read each day.",
    views: "Views",
    fromAi: "from AI",
    rest: "rest",
    tapHint: "Tap or hover a day for the numbers",
  },
  overview: {
    metaTitle: "Website traffic",
    title: "Website",
    descriptionSite: "Traffic on {site}: how many people, from where, and what they open.",
    descriptionNoSite: "Traffic, sources and conversions of your website.",
    pageviewsLabel: "Page views · {days} days",
    pageviewsHint:
      "Every page opened on the site in the last {days} days, including moves between pages. The small number is the change against the {days} days before.",
    uniquesLabel: "Unique visitors · {days} days",
    uniquesHint:
      "Distinct people in the last {days} days. Cookieless: a random id kept in the browser, no personal data, separate per site.",
    fromAiLabel: "From AI",
    fromAiHint:
      "Page views in the last {days} days that came from AI assistants (ChatGPT, Perplexity, Gemini, Claude and others), recognised by the referrer.",
    conversionsHint:
      "Clicks that mean something: phone, directions, Instagram, Facebook, reservation, CTA buttons. Section reaches are counted separately as engagement.",
    rateHint:
      "Visitors who made at least one of those clicks, out of all unique visitors in the last {days} days. The change is in percentage points.",
    truncated:
      "A busy site: the oldest days of the comparison period were cut off, so the changes shown are approximate.",
    q1Title: "How many people, and from where?",
    q1Sub: "Page views day by day. Blue = from AI, grey = everything else.",
    q1Hint:
      "The same {days} days as the numbers above. Hover or tap a day, or focus the chart and use the arrow keys.",
    q2Title: "Which pages get the traffic?",
    q2Sub: "Most opened pages.",
    q2Empty: "No data yet. Paste the tracker and open the site.",
  },
  traffic: {
    metaTitle: "Traffic from AI",
    description: "Which assistants actually send people to your site, and where they land.",
    verdictAll: "Every assistant we recognise has sent at least one visitor.",
    verdictSome: "{sending} {verb} visitors; {silent} {verb2} not yet.",
    sendOne: "sends",
    sendMany: "send",
    notOne: "does",
    notMany: "do",
    and: " and ",
    q1Title: "Which assistant refers me?",
    q1Sub: "Visits from AI, by assistant, with the day-by-day line.",
    q1Hint:
      "A visit counts for an assistant when the visitor arrived from it (ChatGPT, Perplexity, Gemini, Claude, Copilot and a few smaller ones). The line is that assistant's visits per day.",
    q1Empty: "Zero so far. When ChatGPT, Perplexity or Gemini start referring, they show up here.",
    sparkLabel: "{name}: visits per day, last {days} days",
    q2Title: "Which pages do assistants send people to?",
    q2Sub: "The page a visitor from AI landed on, by visits.",
    q2Hint:
      "An assistant links to one page and the visitor arrives there. If the page with your menu or hours is not on this list, the assistants are not pointing people to it.",
    q2Empty: "No visits from AI yet, so no landing pages.",
    q3Title: "Where does traffic come from at all?",
    q3Sub: "All page views by channel.",
    q3Hint:
      "AI, search engines, social, direct and other, recognised by the referrer. Direct = typed in or opened from a bookmark. Other = a link from a site we do not classify.",
    q3Empty: "No data.",
  },
  conversions: {
    metaTitle: "Conversions",
    description:
      "What traffic does on the site: phone, directions, reservation, and whether visitors from AI act more often.",
    tooFew: "Too few visitors from AI ({n}) to compare the two groups fairly yet.",
    more: "Visitors from AI act more often than the rest: {ai}% against {rest}%.",
    less: "Visitors from AI act less often than the rest so far: {ai}% against {rest}%.",
    equal: "Visitors from AI and the rest act equally often: {ai}%.",
    rateHint:
      "Visitors who clicked phone, directions, Instagram, Facebook, a reservation or a CTA button at least once, out of all unique visitors in the last {days} days. The change is in percentage points.",
    aiActLabel: "Visitors from AI who act",
    aiActSub: "{n} of {total} visitors from AI",
    aiActHint:
      "People who arrived from an AI assistant at least once in the last {days} days, and the share of them who made one of those clicks.",
    restActLabel: "Other visitors who act",
    restActSub: "{n} of {total} other visitors",
    restActHint: "Everyone who did not come from an AI assistant: search, social, direct and other links.",
    conversionsHint: "Every counted click, including repeat clicks by the same visitor.",
    q1Title: "What does traffic do on the site?",
    q1Sub: "Clicks that lead to a visit or a contact, split by who clicked.",
    q1Hint:
      "Counted automatically from links: phone numbers, maps, Instagram, Facebook. Extra buttons can be counted too; set up in Install.",
    legend: ["from AI", "others"],
    q1Empty: "No conversions yet. We count clicks on phone, maps, Instagram and Facebook.",
    q2Title: "How far do people get on the page?",
    q2Sub: "Sections the traffic scrolls to. Not counted as conversions.",
    q2Hint: "One count per section per page view. Shows interest, not a contact.",
    q2Empty: "The site does not report sections yet. It can; set up in Install.",
  },
  bots: {
    metaTitle: "AI crawlers",
    description:
      "Whether the assistants' crawlers fetch your site: an assistant can only quote pages its crawler has read.",
    lastSeen: "{bot} was last here on {date}: {assistant} is working from an older copy of your site.",
    missing: "{bot} has not visited in {days} days: {assistant} cannot read your menu or hours.",
    q1Title: "Does AI read my site at all?",
    q1Sub:
      "The assistants' crawlers that fetched your pages, week by week for {weeks} weeks, and what they read.",
    q1Hint:
      "Each assistant has its own crawler: GPTBot feeds ChatGPT, PerplexityBot feeds Perplexity, ClaudeBot feeds Claude, Google-Extended feeds Gemini. A crawler that never comes means that assistant has nothing fresh of yours to work with.",
    noneBefore:
      "No AI crawler has fetched the site in the last {weeks} weeks. Crawler visits are counted on your server, not in the browser; the setup is under",
    installLink: "Install",
    colCrawler: "Crawler, with fetches per week",
    colFetches: "Fetches in {days} days",
    miniLabel: "{bot}: fetches per week, last {weeks} weeks",
    lastFetch: "Last fetch {date}",
    lastUnknown: "Last fetch unknown",
    reads: " · reads {paths}",
    q2Title: "What does that mean for me?",
    q2Sub: "One line per assistant whose crawler is missing.",
    allGood:
      "Every main crawler has fetched the site in the last {days} days. The assistants have a fresh copy to work with.",
    footBefore: "Crawlers only show up here once your server reports them. The setup is under",
  },
  install: {
    metaTitle: "Install",
    title: "Install",
    description: "The code to paste into the website.",
    linkTitle: "Which website are we measuring?",
    linkSub: "Enter the address. If the site already existed in stats, its data is linked.",
    linkForm: {
      placeholder: "e.g. brukcafe.pl",
      pending: "Linking…",
      submit: "Link website",
    },
    copyBlock: { copy: "Copy", copied: "Copied" },
    trackerTitle: "Tracker",
    trackerSub: "Paste right before </head>.",
    trackerHint: "Counts people and conversions. AI crawlers are counted on the server, see step 3.",
    eventsTitle: "Custom events (optional)",
    eventsSub: "A button with the data-toodip attribute, or a call from code.",
    eventsExampleLink: "Book a table",
    eventsNoteBefore: "Names starting with",
    eventsNoteAfter: "count as engagement (section reached), not as conversions.",
    botsTitle: "AI crawlers (optional)",
    botsSub: "A small server-side hook, added by whoever maintains the site. It feeds the AI Bots page.",
    botsHint:
      "GPTBot, ClaudeBot, PerplexityBot and the others do not run page scripts, so the tracker in step 1 never sees them. The server has to report them.",
    botsP1a: "When a request's User-Agent matches an AI crawler, the server sends one POST with JSON",
    botsPayload: `{"id":"<site id>","bot":"<matched name>","path":"<request path>"}`,
    botsP1b: "to",
    botsP1c:
      ". The endpoint answers 204 and needs no key; a failed report can be ignored. On Vercel with Next.js, this file does it:",
    botsP2a:
      "Other stacks: do the same in whatever runs before the page is served (an Express or Fastify middleware, a PHP or WordPress hook, an Nginx or Cloudflare Worker rule). Match the User-Agent header against the bot names above and send the same JSON from the server, one request per matched hit. The id for this site is",
    botsP2b: ". This is the whole payload:",
  },
  billing: {
    metaTitle: "Billing",
    title: "Billing",
    descriptionAgency:
      "This workspace is managed by the NotASlop team. Billing happens under the service agreement, not here.",
    description:
      "One subscription, cancel any time. The plan decides how many measurements run a month and whether the monthly report is included.",
    confirmed: "Payment confirmed. The {plan} plan is active",
    confirmedUnlocked: " and measurements are unlocked.",
    confirmedEnd: ".",
    planLabel: "Plan",
    runningAs: "Subscription {status}, running as {plan}",
    renews: "Renews {date}",
    noSubscription: "No active subscription",
    usageLabel: "Measurements this month",
    notIncluded: "Not included",
    included: "Included",
    usageHint: "One question asked once is one measurement. Failed executions are not counted.",
    usageHintLocked: "Measurements are part of the Visibility and Unlimited plans.",
    reportLabel: "Monthly report",
    reportHint: "Runs automatically at the start of each month. History under Reports.",
    reportHintLocked: "Upgrade and the first report runs at the start of next month.",
    plansTitle: "Plans",
    plansDescription: "Payments run through Stripe. Change or cancel whenever you like.",
    plansDescriptionOff:
      "Payments are not connected on this deployment yet, so the buttons are disabled.",
    perMonth: "/ mo",
    currentPlan: "Current plan",
    invoicesTitle: "Invoices and payment method",
    invoicesDescription: "Both live in the Stripe customer portal, along with cancelling.",
    actions: {
      currentPlan: "Current plan",
      notConnected: "Payments are not connected yet",
      openingCheckout: "Opening checkout...",
      choosePlan: "Choose this plan",
      opening: "Opening...",
      manage: "Invoices and payment method",
    },
  },
  team: {
    metaTitle: "Team",
    title: "Team",
    description:
      "Who can do what inside {tenant}. Roles map one to one onto the row level security policies in the database schema.",
    membersTitle: "Members",
    membersDescription: "Everyone with access to this workspace and their role.",
    colName: "Name",
    colRole: "Role",
    colJobTitle: "Job title",
    colJoined: "Joined",
    you: "you",
    notSet: "not set",
    permissionsTitle: "Permissions",
    permissionsDescription:
      "What each role can do. Enforced in the services layer and by row level security in the database.",
    colCapability: "Capability",
    yes: "Yes",
    no: "No",
    capabilities: {
      see: "See measurements, reports and website stats",
      run: "Run measurements and edit the question set",
      profile: "Change the business profile and workspace settings",
      billing: "Change the plan and manage billing",
      allClients: "Open every client workspace",
    },
    workspaceTitle: "Workspace",
    fieldName: "Name",
    fieldSlug: "Slug",
    fieldPlan: "Plan",
    fieldCreated: "Created",
  },
  account: {
    metaTitle: "Account",
    title: "Account",
    description: "Your details and the password to this workspace.",
    signedInAs: "Signed in as",
    email: "Email",
    role: "Role",
    workspace: "Workspace",
    forms: {
      name: {
        title: "Your name",
        description: "Shown on every action you take in the audit trail.",
        label: "Full name",
        saving: "Saving...",
        save: "Save name",
      },
      password: {
        title: "Password",
        description:
          "Change the password you were given. Nobody else can read it, including the platform team.",
        newLabel: "New password",
        repeatLabel: "Repeat it",
        note: "At least ten characters. This is the only lock on the workspace.",
        changing: "Changing...",
        change: "Change password",
      },
    },
  },
  userMenu: {
    account: "Account and password",
    workspace: "Workspace",
    nowWorkingIn: "Now working in {name}",
    signOut: "Sign out",
    roles: roles.en,
  },
  appShell: {
    setupNotFinished: "Setup not finished",
    platformConsole: "Platform console",
    platformConsoleHint:
      "This workspace is not a venue, so the measurement modules are hidden. Open a client workspace.",
    setupHint: "Finish the setup and the measurement modules appear.",
    workingIn: "Working in",
    switch: "switch",
  },
  onboarding: {
    metaTitle: "Setup",
    title: "Set up {name}",
    intro:
      "Four steps. Everything here becomes the brand layer of the prompt, so a reply can only ever say things you have written down.",
    skipBefore: "Prefer to do this later?",
    skipLink: "Skip to the dashboard",
    skipAfter: ". The same fields live in brand settings.",
    wizard: {
      steps: [
        { title: "The venue", hint: "Facts a reply is allowed to use." },
        { title: "Voice", hint: "How it should sound, and what it must never say." },
        { title: "Bad reviews", hint: "What happens when someone is angry." },
        { title: "Approval", hint: "Where the line between automatic and human sits." },
      ],
      savedToast: "Setup saved. The workspace is ready.",
      fields: {
        name: "Business name",
        category: "Category",
        city: "City",
        district: "District",
        address: "Address",
        description: "What is this place",
        descriptionNote: "Two sentences. This is the only place a reply can get facts from.",
        tone: "Tone",
        emoji: "Emoji",
        signOff: "Sign off",
        toneDescriptors: "Tone descriptors, one per line",
        preferredWords: "Phrases to prefer, one per line",
        bannedPhrases: "Banned phrases, one per line",
        doNotMention: "Never mention, one per line",
        negativePolicy: "How a negative review gets handled",
        negativePolicyNote: "Written as a rule, not as a wish. This text goes straight into the prompt.",
        escalationEmail: "Escalation email",
        escalationPhone: "Escalation phone",
        escalationNote:
          "Complaints get moved to this contact in the second sentence of the reply. Leave it empty and the reply has nowhere to send anyone.",
        autoApprove: "Auto approve from",
        starOptions: ["5 stars and above", "4 stars and above", "3 stars and above"],
        drafts: "Drafts per generation",
        primaryLanguage: "Primary language",
        polish: "Polish",
        english: "English",
        riskFlagged: "Any risk flag sends the review to a human",
        beforePublish: "Nothing publishes without an approval record",
      },
      categories: {
        cafe: "Cafe",
        restaurant: "Restaurant",
        bakery: "Bakery",
        bar: "Bar",
        hotel: "Hotel",
        beauty: "Beauty and wellness",
        clinic: "Clinic",
        trades: "Trades and services",
        other: "Other",
      },
      tones: {
        warm_professional: "Warm and professional",
        concise_professional: "Concise and professional",
        friendly_casual: "Friendly and casual",
        formal: "Formal",
      },
      toneHints: {
        warm_professional: "Human and welcoming, but never gushing. The default for hospitality.",
        concise_professional: "Short, factual, respectful. Works well for high review volume.",
        friendly_casual: "Relaxed and personal. Fits neighbourhood venues with a young crowd.",
        formal: "Reserved and precise. Fits clinics, legal and premium services.",
      },
      emojiPolicies: {
        never: "Never",
        sparing: "Sparingly",
        match_reviewer: "Only if the reviewer used one",
      },
      emojiPolicyHints: {
        never: "Cleanest option for clinics, legal and premium venues.",
        sparing: "At most one, and only in a genuinely warm reply. Never in a complaint.",
        match_reviewer: "Mirrors the reviewer. Sounds human without ever looking unserious.",
      },
      back: "Back",
      continue: "Continue",
      saving: "Saving...",
      finish: "Finish setup",
    },
  },
  actions: {
    billing: {
      ownerPlan: "Only the workspace owner can change the plan.",
      notConnectedKeys: "Payments are not connected yet. Stripe keys are missing on the server.",
      notPurchasable: "The {plan} plan is not purchasable.",
      noCheckoutUrl: "Stripe did not return a checkout URL.",
      redirectingCheckout: "Redirecting to checkout.",
      ownerBilling: "Only the workspace owner can manage billing.",
      notConnected: "Payments are not connected yet.",
      noCustomer: "No Stripe customer yet. Pick a plan first.",
      redirecting: "Redirecting.",
    },
    account: {
      checkForm: "Check the form.",
      passwordTooShort: "Use at least ten characters. This is the only lock on the account.",
      passwordMismatch: "The two passwords do not match.",
      passwordChanged: "Password changed. It applies from now on.",
      nameMissing: "Enter your name.",
      nameUpdated: "Name updated.",
    },
    stats: {
      adminOnly: "Only an admin can link a website.",
      enterAddress: "Enter the website address, e.g. brukcafe.pl.",
      notAnAddress: "That does not look like a website address.",
      tableNotReady: "The sites table is not ready yet (stats_link migration).",
      alreadyLinked: "This workspace already has a linked website.",
      linkedExisting: "Website linked. Its existing data is visible now.",
      added: "Website added. Paste the tracker and open the site.",
    },
  },
};

const pl: WorkspaceContent = {
  common: {
    lastDays: "Ostatnie {days} dni",
    comparedWith: "w porównaniu z poprzednimi {days} dniami",
    pts: " pkt proc.",
    hintLabel: "Co to znaczy?",
    noPrevious: "Brak poprzedniego okresu do porównania",
    error: {
      title: "Najnowsze liczby się nie wczytały",
      retry: "Odśwież stronę za chwilę. Jeśli to się powtarza, napisz do nas.",
    },
    noSite:
      "Do tej przestrzeni roboczej nie jest jeszcze podpięta żadna strona. Dodaj jej adres w zakładce Instalacja, wklej kod śledzący, a dane pojawią się z pierwszymi wejściami.",
    ofVisitors: "{n} z {total} odwiedzających",
    conversionRate: "Współczynnik konwersji",
    conversionsDays: "Konwersje · {days} dni",
    channelLabels: {
      AI: "AI",
      "Search engines": "Wyszukiwarki",
      Social: "Media społecznościowe",
      Direct: "Bezpośrednio",
      Other: "Inne",
    },
    eventLabels: {
      Phone: "Telefon",
      "Maps / directions": "Mapy / dojazd",
      "Maps / directions (Google)": "Mapy / dojazd (Google)",
      "Maps / directions (Apple)": "Mapy / dojazd (Apple)",
      "Directions (button)": "Dojazd (przycisk)",
      "Language switch": "Zmiana języka",
      "Google review": "Opinia w Google",
      Email: "E-mail",
      Reservation: "Rezerwacja",
      section: "sekcja",
    },
    roles: roles.pl,
  },
  websiteTabs: {
    label: "Widoki strony www",
    tabs: {
      "/overview": "Ruch",
      "/traffic": "Wejścia z AI",
      "/conversions": "Konwersje",
      "/bots": "Roboty AI",
    },
  },
  trendChart: {
    ariaLabel:
      "Wyświetlenia stron dziennie, ostatnie {n} dni: łącznie {total}, z asystentów AI {ai}. Zaznacz wykres i użyj strzałek, żeby odczytać każdy dzień.",
    views: "Wyświetlenia",
    fromAi: "z AI",
    rest: "reszta",
    tapHint: "Dotknij dnia lub najedź na niego, żeby zobaczyć liczby",
  },
  overview: {
    metaTitle: "Ruch na stronie",
    title: "Strona www",
    descriptionSite: "Ruch na {site}: ile osób, skąd przychodzą i co otwierają.",
    descriptionNoSite: "Ruch, źródła i konwersje Twojej strony.",
    pageviewsLabel: "Wyświetlenia · {days} dni",
    pageviewsHint:
      "Każda podstrona otwarta w ostatnich {days} dniach, łącznie z przejściami między podstronami. Mała liczba to zmiana względem poprzednich {days} dni.",
    uniquesLabel: "Unikalni odwiedzający · {days} dni",
    uniquesHint:
      "Różne osoby w ostatnich {days} dniach. Bez plików cookie: losowy identyfikator zapisany w przeglądarce, bez danych osobowych, osobny dla każdej strony.",
    fromAiLabel: "Z AI",
    fromAiHint:
      "Wyświetlenia z ostatnich {days} dni, które przyszły od asystentów AI (ChatGPT, Perplexity, Gemini, Claude i inni), rozpoznane po stronie, z której przyszedł odwiedzający.",
    conversionsHint:
      "Kliknięcia, które coś znaczą: telefon, dojazd, Instagram, Facebook, rezerwacja, przyciski CTA. Dotarcie do sekcji liczymy osobno jako zaangażowanie.",
    rateHint:
      "Odwiedzający, którzy wykonali co najmniej jedno z tych kliknięć, spośród wszystkich unikalnych odwiedzających w ostatnich {days} dniach. Zmiana jest podana w punktach procentowych.",
    truncated:
      "Strona ma duży ruch: najstarsze dni okresu porównawczego zostały ucięte, więc pokazane zmiany są przybliżone.",
    q1Title: "Ile osób i skąd?",
    q1Sub: "Wyświetlenia dzień po dniu. Niebieski = z AI, szary = cała reszta.",
    q1Hint:
      "Te same {days} dni co liczby powyżej. Najedź na dzień lub go dotknij albo zaznacz wykres i użyj strzałek.",
    q2Title: "Które podstrony mają ruch?",
    q2Sub: "Najczęściej otwierane podstrony.",
    q2Empty: "Na razie brak danych. Wklej kod śledzący i otwórz stronę.",
  },
  traffic: {
    metaTitle: "Wejścia z AI",
    description: "Którzy asystenci faktycznie przysyłają ludzi na Twoją stronę i gdzie oni trafiają.",
    verdictAll: "Każdy asystent, którego rozpoznajemy, przysłał co najmniej jednego odwiedzającego.",
    verdictSome: "{sending} {verb} odwiedzających; {silent} jeszcze nie.",
    sendOne: "przysyła",
    sendMany: "przysyłają",
    notOne: "",
    notMany: "",
    and: " i ",
    q1Title: "Który asystent przysyła mi ludzi?",
    q1Sub: "Wejścia z AI według asystenta, z linią dzień po dniu.",
    q1Hint:
      "Wejście liczymy dla asystenta, gdy odwiedzający przyszedł od niego (ChatGPT, Perplexity, Gemini, Claude, Copilot i kilka mniejszych). Linia to wejścia od tego asystenta dzień po dniu.",
    q1Empty: "Na razie zero. Gdy ChatGPT, Perplexity albo Gemini zaczną przysyłać ludzi, pojawią się tutaj.",
    sparkLabel: "{name}: wejścia dziennie, ostatnie {days} dni",
    q2Title: "Na które podstrony asystenci kierują ludzi?",
    q2Sub: "Podstrona, na którą trafił odwiedzający z AI, według liczby wejść.",
    q2Hint:
      "Asystent linkuje do jednej podstrony i tam trafia odwiedzający. Jeśli podstrony z Twoim menu lub godzinami otwarcia nie ma na tej liście, asystenci do niej nie kierują.",
    q2Empty: "Nie ma jeszcze wejść z AI, więc nie ma też podstron wejścia.",
    q3Title: "Skąd w ogóle przychodzi ruch?",
    q3Sub: "Wszystkie wyświetlenia według kanału.",
    q3Hint:
      "AI, wyszukiwarki, media społecznościowe, wejścia bezpośrednie i inne, rozpoznane po stronie, z której przyszedł odwiedzający. Bezpośrednio = adres wpisany ręcznie lub otwarty z zakładki. Inne = link ze strony, której nie klasyfikujemy.",
    q3Empty: "Brak danych.",
  },
  conversions: {
    metaTitle: "Konwersje",
    description:
      "Co ruch robi na stronie: telefon, dojazd, rezerwacja, i czy odwiedzający z AI działają częściej.",
    tooFew: "Za mało odwiedzających z AI ({n}), żeby już rzetelnie porównać obie grupy.",
    more: "Odwiedzający z AI działają częściej niż reszta: {ai}% wobec {rest}%.",
    less: "Na razie odwiedzający z AI działają rzadziej niż reszta: {ai}% wobec {rest}%.",
    equal: "Odwiedzający z AI i reszta działają równie często: {ai}%.",
    rateHint:
      "Odwiedzający, którzy co najmniej raz kliknęli telefon, dojazd, Instagram, Facebook, rezerwację lub przycisk CTA, spośród wszystkich unikalnych odwiedzających w ostatnich {days} dniach. Zmiana jest podana w punktach procentowych.",
    aiActLabel: "Odwiedzający z AI, którzy działają",
    aiActSub: "{n} z {total} odwiedzających z AI",
    aiActHint:
      "Osoby, które w ostatnich {days} dniach co najmniej raz przyszły od asystenta AI, i odsetek tych, które wykonały jedno z tych kliknięć.",
    restActLabel: "Pozostali, którzy działają",
    restActSub: "{n} z {total} pozostałych odwiedzających",
    restActHint:
      "Wszyscy, którzy nie przyszli od asystenta AI: wyszukiwarki, media społecznościowe, wejścia bezpośrednie i inne linki.",
    conversionsHint: "Każde policzone kliknięcie, łącznie z powtórnymi kliknięciami tej samej osoby.",
    q1Title: "Co ruch robi na stronie?",
    q1Sub: "Kliknięcia, które prowadzą do wizyty lub kontaktu, z podziałem na to, kto kliknął.",
    q1Hint:
      "Liczone automatycznie z linków: numery telefonów, mapy, Instagram, Facebook. Można też liczyć dodatkowe przyciski; ustawisz to w zakładce Instalacja.",
    legend: ["z AI", "pozostali"],
    q1Empty: "Na razie brak konwersji. Liczymy kliknięcia w telefon, mapy, Instagram i Facebook.",
    q2Title: "Jak daleko ludzie docierają na stronie?",
    q2Sub: "Sekcje, do których ludzie przewijają stronę. Nie liczą się jako konwersje.",
    q2Hint: "Jedno zliczenie na sekcję w jednym wyświetleniu. Pokazuje zainteresowanie, nie kontakt.",
    q2Empty: "Strona jeszcze nie zgłasza sekcji. Może to robić; ustawisz to w zakładce Instalacja.",
  },
  bots: {
    metaTitle: "Roboty AI",
    description:
      "Czy roboty asystentów pobierają Twoją stronę: asystent może cytować tylko podstrony, które przeczytał jego robot.",
    lastSeen: "{bot} był tu ostatnio {date}: {assistant} korzysta ze starszej kopii Twojej strony.",
    missing: "{bot} nie zaglądał od {days} dni: {assistant} nie może przeczytać Twojego menu ani godzin otwarcia.",
    q1Title: "Czy AI w ogóle czyta moją stronę?",
    q1Sub:
      "Roboty asystentów, które pobrały Twoje podstrony, tydzień po tygodniu przez {weeks} tygodni, i co przeczytały.",
    q1Hint:
      "Każdy asystent ma własnego robota: GPTBot zasila ChatGPT, PerplexityBot zasila Perplexity, ClaudeBot zasila Claude, Google-Extended zasila Gemini. Jeśli robot nie przychodzi, ten asystent nie ma od Ciebie nic świeżego.",
    noneBefore:
      "Żaden robot AI nie pobrał strony w ostatnich {weeks} tygodniach. Wizyty robotów liczymy na Twoim serwerze, nie w przeglądarce; konfiguracja jest w zakładce",
    installLink: "Instalacja",
    colCrawler: "Robot i pobrania w kolejnych tygodniach",
    colFetches: "Pobrania z {days} dni",
    miniLabel: "{bot}: pobrania tygodniowo, ostatnie {weeks} tygodni",
    lastFetch: "Ostatnie pobranie {date}",
    lastUnknown: "Ostatnie pobranie nieznane",
    reads: " · czyta {paths}",
    q2Title: "Co to dla mnie znaczy?",
    q2Sub: "Jedna linijka na każdego asystenta, którego robot się nie pojawia.",
    allGood:
      "Każdy główny robot pobrał stronę w ostatnich {days} dniach. Asystenci mają świeżą kopię.",
    footBefore: "Roboty pojawiają się tutaj dopiero wtedy, gdy zgłasza je Twój serwer. Konfiguracja jest w zakładce",
  },
  install: {
    metaTitle: "Instalacja",
    title: "Instalacja",
    description: "Kod do wklejenia na stronę.",
    linkTitle: "Którą stronę mierzymy?",
    linkSub: "Wpisz adres. Jeśli strona była już w statystykach, jej dane zostaną podpięte.",
    linkForm: {
      placeholder: "np. brukcafe.pl",
      pending: "Podpinanie…",
      submit: "Podepnij stronę",
    },
    copyBlock: { copy: "Kopiuj", copied: "Skopiowano" },
    trackerTitle: "Kod śledzący",
    trackerSub: "Wklej tuż przed </head>.",
    trackerHint: "Liczy osoby i konwersje. Roboty AI liczymy na serwerze, zobacz krok 3.",
    eventsTitle: "Własne zdarzenia (opcjonalnie)",
    eventsSub: "Przycisk z atrybutem data-toodip albo wywołanie z kodu.",
    eventsExampleLink: "Zarezerwuj stolik",
    eventsNoteBefore: "Nazwy zaczynające się od",
    eventsNoteAfter: "liczą się jako zaangażowanie (dotarcie do sekcji), nie jako konwersje.",
    botsTitle: "Roboty AI (opcjonalnie)",
    botsSub:
      "Mały fragment kodu po stronie serwera, dodaje go osoba, która opiekuje się stroną. Zasila widok Roboty AI.",
    botsHint:
      "GPTBot, ClaudeBot, PerplexityBot i pozostałe nie uruchamiają skryptów strony, więc kod śledzący z kroku 1 ich nie widzi. Musi je zgłaszać serwer.",
    botsP1a:
      "Gdy nagłówek User-Agent zapytania pasuje do robota AI, serwer wysyła jedno żądanie POST z danymi JSON",
    botsPayload: `{"id":"<id strony>","bot":"<dopasowana nazwa>","path":"<ścieżka zapytania>"}`,
    botsP1b: "na adres",
    botsP1c:
      ". Adres odpowiada kodem 204 i nie wymaga klucza; nieudane zgłoszenie można pominąć. Na Vercelu z Next.js robi to ten plik:",
    botsP2a:
      "Inne technologie: zrób to samo w tym, co działa przed wysłaniem strony (middleware w Express lub Fastify, hook w PHP lub WordPressie, reguła w Nginx lub Cloudflare Worker). Porównaj nagłówek User-Agent z nazwami robotów powyżej i wyślij ten sam JSON z serwera, jedno żądanie na każde trafienie. Identyfikator tej strony to",
    botsP2b: ". Tak wygląda całe zgłoszenie:",
  },
  billing: {
    metaTitle: "Rozliczenia",
    title: "Rozliczenia",
    descriptionAgency:
      "Tę przestrzeń roboczą prowadzi zespół NotASlop. Rozliczenia odbywają się w ramach umowy, nie tutaj.",
    description:
      "Jedna subskrypcja, którą możesz anulować w każdej chwili. Plan decyduje, ile pomiarów wykonujemy w miesiącu i czy obejmuje raport miesięczny.",
    confirmed: "Płatność potwierdzona. Plan {plan} jest aktywny",
    confirmedUnlocked: ", a pomiary są odblokowane.",
    confirmedEnd: ".",
    planLabel: "Plan",
    runningAs: "Subskrypcja: {status}, działa jako {plan}",
    renews: "Odnawia się {date}",
    noSubscription: "Brak aktywnej subskrypcji",
    usageLabel: "Pomiary w tym miesiącu",
    notIncluded: "Poza planem",
    included: "W planie",
    usageHint: "Jedno pytanie zadane raz to jeden pomiar. Nieudanych prób nie liczymy.",
    usageHintLocked: "Pomiary są częścią planów Visibility i Unlimited.",
    reportLabel: "Raport miesięczny",
    reportHint: "Powstaje automatycznie na początku każdego miesiąca. Wcześniejsze są w Historii raportów.",
    reportHintLocked: "Zmień plan, a pierwszy raport powstanie na początku następnego miesiąca.",
    plansTitle: "Plany",
    plansDescription: "Płatności obsługuje Stripe. Plan zmienisz lub anulujesz, kiedy chcesz.",
    plansDescriptionOff:
      "Płatności nie są jeszcze podłączone w tej instalacji, więc przyciski są nieaktywne.",
    perMonth: "/ mies.",
    currentPlan: "Obecny plan",
    invoicesTitle: "Faktury i metoda płatności",
    invoicesDescription: "Jedno i drugie znajdziesz w portalu klienta Stripe, tam też anulujesz subskrypcję.",
    actions: {
      currentPlan: "Obecny plan",
      notConnected: "Płatności nie są jeszcze podłączone",
      openingCheckout: "Otwieranie płatności...",
      choosePlan: "Wybierz ten plan",
      opening: "Otwieranie...",
      manage: "Faktury i metoda płatności",
    },
  },
  team: {
    metaTitle: "Zespół",
    title: "Zespół",
    description:
      "Kto i co może zrobić w przestrzeni roboczej {tenant}. Role odpowiadają jeden do jednego zasadom zabezpieczeń na poziomie wierszy w bazie danych.",
    membersTitle: "Członkowie",
    membersDescription: "Wszyscy, którzy mają dostęp do tej przestrzeni roboczej, i ich role.",
    colName: "Imię i nazwisko",
    colRole: "Rola",
    colJobTitle: "Stanowisko",
    colJoined: "Dołączenie",
    you: "Ty",
    notSet: "nie podano",
    permissionsTitle: "Uprawnienia",
    permissionsDescription:
      "Co może każda rola. Pilnuje tego warstwa usług oraz zabezpieczenia na poziomie wierszy w bazie danych.",
    colCapability: "Uprawnienie",
    yes: "Tak",
    no: "Nie",
    capabilities: {
      see: "Podgląd pomiarów, raportów i statystyk strony",
      run: "Uruchamianie pomiarów i edycja zestawu pytań",
      profile: "Zmiana profilu firmy i ustawień przestrzeni roboczej",
      billing: "Zmiana planu i zarządzanie rozliczeniami",
      allClients: "Dostęp do przestrzeni roboczych wszystkich klientów",
    },
    workspaceTitle: "Przestrzeń robocza",
    fieldName: "Nazwa",
    fieldSlug: "Identyfikator",
    fieldPlan: "Plan",
    fieldCreated: "Utworzono",
  },
  account: {
    metaTitle: "Konto",
    title: "Konto",
    description: "Twoje dane i hasło do tej przestrzeni roboczej.",
    signedInAs: "Zalogowano jako",
    email: "E-mail",
    role: "Rola",
    workspace: "Przestrzeń robocza",
    forms: {
      name: {
        title: "Imię i nazwisko",
        description: "Widoczne przy każdej Twojej czynności w historii zmian.",
        label: "Imię i nazwisko",
        saving: "Zapisywanie...",
        save: "Zapisz",
      },
      password: {
        title: "Hasło",
        description:
          "Zmień otrzymane hasło. Nikt poza Tobą nie może go odczytać, także zespół platformy.",
        newLabel: "Nowe hasło",
        repeatLabel: "Powtórz hasło",
        note: "Co najmniej dziesięć znaków. To jedyne zabezpieczenie przestrzeni roboczej.",
        changing: "Zmienianie...",
        change: "Zmień hasło",
      },
    },
  },
  userMenu: {
    account: "Konto i hasło",
    workspace: "Przestrzeń robocza",
    nowWorkingIn: "Pracujesz teraz w: {name}",
    signOut: "Wyloguj się",
    roles: roles.pl,
  },
  appShell: {
    setupNotFinished: "Konfiguracja nieukończona",
    platformConsole: "Konsola platformy",
    platformConsoleHint:
      "Ta przestrzeń robocza nie jest lokalem, więc moduły pomiarowe są ukryte. Otwórz przestrzeń klienta.",
    setupHint: "Dokończ konfigurację, a moduły pomiarowe się pojawią.",
    workingIn: "Pracujesz w",
    switch: "zmień",
  },
  onboarding: {
    metaTitle: "Konfiguracja",
    title: "Skonfiguruj {name}",
    intro:
      "Cztery kroki. Wszystko, co tu wpiszesz, trafia do opisu marki w poleceniu dla AI, więc odpowiedź powie tylko to, co zostało tu zapisane.",
    skipBefore: "Wolisz zrobić to później?",
    skipLink: "Przejdź do panelu",
    skipAfter: ". Te same pola znajdziesz w ustawieniach marki.",
    wizard: {
      steps: [
        { title: "Lokal", hint: "Fakty, których odpowiedź może użyć." },
        { title: "Styl", hint: "Jak ma brzmieć i czego nigdy nie może powiedzieć." },
        { title: "Złe opinie", hint: "Co się dzieje, gdy ktoś jest niezadowolony." },
        { title: "Akceptacja", hint: "Gdzie kończy się automat, a zaczyna człowiek." },
      ],
      savedToast: "Konfiguracja zapisana. Przestrzeń robocza jest gotowa.",
      fields: {
        name: "Nazwa lokalu",
        category: "Kategoria",
        city: "Miasto",
        district: "Dzielnica",
        address: "Adres",
        description: "Czym jest to miejsce",
        descriptionNote: "Dwa zdania. Tylko stąd odpowiedź może brać fakty.",
        tone: "Ton",
        emoji: "Emoji",
        signOff: "Podpis",
        toneDescriptors: "Cechy tonu, jedna na linię",
        preferredWords: "Preferowane zwroty, jeden na linię",
        bannedPhrases: "Zakazane zwroty, jeden na linię",
        doNotMention: "Tematy do pominięcia, jeden na linię",
        negativePolicy: "Jak odpowiadamy na negatywną opinię",
        negativePolicyNote:
          "Zapisz to jako zasadę, nie jako życzenie. Ten tekst trafia prosto do polecenia dla AI.",
        escalationEmail: "E-mail do zgłoszeń",
        escalationPhone: "Telefon do zgłoszeń",
        escalationNote:
          "W drugim zdaniu odpowiedzi kierujemy skargi na ten kontakt. Jeśli zostawisz te pola puste, odpowiedź nie będzie miała dokąd nikogo odesłać.",
        autoApprove: "Akceptuj automatycznie od",
        starOptions: ["5 gwiazdek i więcej", "4 gwiazdki i więcej", "3 gwiazdki i więcej"],
        drafts: "Liczba propozycji odpowiedzi",
        primaryLanguage: "Główny język",
        polish: "Polski",
        english: "Angielski",
        riskFlagged: "Każde oznaczenie ryzyka przekazuje opinię do człowieka",
        beforePublish: "Nic nie zostaje opublikowane bez zapisanej akceptacji",
      },
      categories: {
        cafe: "Kawiarnia",
        restaurant: "Restauracja",
        bakery: "Piekarnia",
        bar: "Bar",
        hotel: "Hotel",
        beauty: "Uroda i odnowa",
        clinic: "Klinika",
        trades: "Usługi i rzemiosło",
        other: "Inne",
      },
      tones: {
        warm_professional: "Ciepły i profesjonalny",
        concise_professional: "Zwięzły i profesjonalny",
        friendly_casual: "Przyjazny i swobodny",
        formal: "Formalny",
      },
      toneHints: {
        warm_professional: "Serdeczny, ale bez przesady. Domyślny dla gastronomii i hoteli.",
        concise_professional: "Krótki, rzeczowy, z szacunkiem. Sprawdza się przy dużej liczbie opinii.",
        friendly_casual: "Swobodny i osobisty. Pasuje do lokali osiedlowych z młodymi gośćmi.",
        formal: "Powściągliwy i precyzyjny. Pasuje do klinik, kancelarii i usług premium.",
      },
      emojiPolicies: {
        never: "Nigdy",
        sparing: "Oszczędnie",
        match_reviewer: "Tylko jeśli autor opinii ich użył",
      },
      emojiPolicyHints: {
        never: "Najbezpieczniejsza opcja dla klinik, kancelarii i lokali premium.",
        sparing: "Najwyżej jedno i tylko w naprawdę ciepłej odpowiedzi. Nigdy przy skardze.",
        match_reviewer: "Dopasowuje się do autora opinii. Brzmi po ludzku, a nie niepoważnie.",
      },
      back: "Wstecz",
      continue: "Dalej",
      saving: "Zapisywanie...",
      finish: "Zakończ konfigurację",
    },
  },
  actions: {
    billing: {
      ownerPlan: "Plan może zmienić tylko właściciel przestrzeni roboczej.",
      notConnectedKeys: "Płatności nie są jeszcze podłączone. Na serwerze brakuje kluczy Stripe.",
      notPurchasable: "Planu {plan} nie można kupić.",
      noCheckoutUrl: "Stripe nie zwrócił adresu płatności.",
      redirectingCheckout: "Przekierowanie do płatności.",
      ownerBilling: "Rozliczeniami może zarządzać tylko właściciel przestrzeni roboczej.",
      notConnected: "Płatności nie są jeszcze podłączone.",
      noCustomer: "Nie ma jeszcze klienta w Stripe. Najpierw wybierz plan.",
      redirecting: "Przekierowanie.",
    },
    account: {
      checkForm: "Sprawdź formularz.",
      passwordTooShort: "Użyj co najmniej dziesięciu znaków. To jedyne zabezpieczenie konta.",
      passwordMismatch: "Hasła nie są takie same.",
      passwordChanged: "Hasło zmienione. Obowiązuje od teraz.",
      nameMissing: "Wpisz imię i nazwisko.",
      nameUpdated: "Zapisano imię i nazwisko.",
    },
    stats: {
      adminOnly: "Tylko administrator może podpiąć stronę.",
      enterAddress: "Wpisz adres strony, np. brukcafe.pl.",
      notAnAddress: "To nie wygląda na adres strony.",
      tableNotReady: "Tabela stron nie jest jeszcze gotowa (migracja stats_link).",
      alreadyLinked: "Ta przestrzeń robocza ma już podpiętą stronę.",
      linkedExisting: "Strona podpięta. Jej dotychczasowe dane są już widoczne.",
      added: "Strona dodana. Wklej kod śledzący i otwórz stronę.",
    },
  },
};

export const WORKSPACE_CONTENT: Record<PanelLang, WorkspaceContent> = { en, pl };

/** Relabels fixed bar labels (channels, conversion kinds) for the panel language. */
export function relabel<T extends { label: string }>(items: T[], map: Record<string, string>): T[] {
  return items.map((item) => (map[item.label] ? { ...item, label: map[item.label] } : item));
}
