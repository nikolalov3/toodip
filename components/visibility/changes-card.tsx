import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { Surface } from "@/components/panel/ui";
import { methodLabel, periodName, VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import type { PanelLang } from "@/lib/panel-i18n";
import { cn } from "@/lib/utils";
import type { ChangeSummary, IntentStatus, MethodMeta } from "@/services/visibility";

const STATUS_CLASS: Record<IntentStatus, string> = {
  none: "text-critical",
  flicker: "text-caution",
  present: "text-positive",
};

function pct(rate: number): string {
  return `${Math.round(rate * 100)}%`;
}

function Delta({ value, suffix = " pts" }: { value: number; suffix?: string }) {
  const Icon = value > 0 ? ArrowUpRight : value < 0 ? ArrowDownRight : Minus;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 text-[12px] font-medium",
        value > 0 ? "text-positive" : value < 0 ? "text-critical" : "text-muted-foreground",
      )}
    >
      <Icon className="size-3" aria-hidden="true" />
      {value > 0 ? "+" : ""}
      {value}
      {suffix}
    </span>
  );
}

function Column({ title, children, empty }: { title: string; children: React.ReactNode[]; empty: string }) {
  const items = children.filter(Boolean);
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
      {items.length === 0 ? (
        <p className="mt-1.5 text-[12.5px] text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-1.5 flex min-w-0 flex-col gap-1 text-[13px]">{items}</ul>
      )}
    </div>
  );
}

/**
 * What moved since the previous measurement made the same way. Everything on
 * the card compares like with like: when the previous measurement used another
 * model, the card says so and shows no delta at all.
 */
export function ChangesCard({
  changes,
  currentLabel,
  currentRuns,
  method,
  lang,
}: {
  changes: ChangeSummary;
  currentLabel: string;
  currentRuns: number;
  method: MethodMeta;
  lang: PanelLang;
}) {
  const t = VISIBILITY_CONTENT[lang].changes;
  const common = VISIBILITY_CONTENT[lang].common;
  const STATUS_LABEL: Record<IntentStatus, string> = common.statusIntent;
  const pts = t.pointsSuffix;
  if (!changes.comparable) {
    return (
      <Surface className="h-full p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">{common.sinceLastMeasurement}</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-muted-foreground">
          {changes.otherMethodPrevious
            ? t.otherMethod(
                periodName(lang, changes.otherMethodPrevious.period, changes.otherMethodPrevious.label),
                methodLabel(lang, changes.otherMethodPrevious.method),
                methodLabel(lang, method.label),
              )
            : t.noEarlier}
        </p>
      </Surface>
    );
  }

  const prev = changes.previous!;
  const more = (n: number, shown: number) =>
    n > shown ? (
      <li key="more" className="text-[12px] text-muted-foreground">
        {t.more(n - shown)}
      </li>
    ) : null;
  const SHOW = 4;

  const quiet =
    changes.intents.length === 0 &&
    changes.brands.filter((b) => !b.isOwn).length === 0 &&
    changes.questionsWon.length === 0 &&
    changes.questionsLost.length === 0 &&
    changes.newSources.length === 0 &&
    changes.goneSources.length === 0;

  return (
    <Surface className="h-full p-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          {t.since(periodName(lang, prev.period, prev.label))}
        </p>
        <p className="text-[12px] text-muted-foreground">
          {t.methodLine(methodLabel(lang, method.label), method.reps, prev.categoryRuns, currentRuns, currentLabel)}
        </p>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-border px-3 py-2.5">
          <p className="text-[12px] text-muted-foreground">{common.namedInAnswers}</p>
          <p className="text-numeric mt-0.5 text-[20px] font-semibold leading-none tracking-tight">
            {pct(changes.scoreBefore ?? 0)} <span className="text-muted-foreground">→</span>{" "}
            {pct((changes.scoreBefore ?? 0) + (changes.scoreDelta ?? 0) / 100)}
            <span className="ml-2 align-middle">
              <Delta value={changes.scoreDelta ?? 0} suffix={pts} />
            </span>
          </p>
        </div>
        <div className="rounded-lg border border-border px-3 py-2.5">
          <p className="text-[12px] text-muted-foreground">{common.shareOfVoice}</p>
          <p className="text-numeric mt-0.5 text-[20px] font-semibold leading-none tracking-tight">
            {pct(changes.sovBefore ?? 0)} <span className="text-muted-foreground">→</span>{" "}
            {pct((changes.sovBefore ?? 0) + (changes.sovDelta ?? 0) / 100)}
            <span className="ml-2 align-middle">
              <Delta value={changes.sovDelta ?? 0} suffix={pts} />
            </span>
          </p>
        </div>
      </div>

      {quiet ? (
        <p className="mt-4 text-[13px] text-muted-foreground">
          {t.quiet}
        </p>
      ) : (
        <div className="mt-4 grid gap-x-8 gap-y-5 md:grid-cols-3">
          <Column title={t.intentsTitle} empty={t.intentsEmpty}>
            {[
              ...changes.intents.slice(0, SHOW).map((row) => (
                <li key={row.name} className="flex min-w-0 items-baseline justify-between gap-2">
                  <span className="min-w-0 truncate" title={row.name}>
                    {row.name}
                  </span>
                  <span className="shrink-0 whitespace-nowrap text-[12px]">
                    <span className={STATUS_CLASS[row.before]}>{STATUS_LABEL[row.before]}</span>
                    <span className="text-muted-foreground"> → </span>
                    <span className={STATUS_CLASS[row.after]}>{STATUS_LABEL[row.after]}</span>
                  </span>
                </li>
              )),
              more(changes.intents.length, SHOW),
            ]}
          </Column>

          <Column title={t.rivalsTitle} empty={t.rivalsEmpty}>
            {[
              ...changes.brands
                .filter((b) => !b.isOwn)
                .slice(0, SHOW)
                .map((row) => (
                  <li key={row.name} className="flex min-w-0 items-baseline justify-between gap-2">
                    <span className="min-w-0 truncate" title={row.name}>
                      {row.name}
                    </span>
                    <span className="shrink-0 whitespace-nowrap text-numeric text-[12px] text-muted-foreground">
                      {pct(row.before)} → {pct(row.after)} <Delta value={Math.round(row.delta * 100)} suffix="" />
                    </span>
                  </li>
                )),
              more(changes.brands.filter((b) => !b.isOwn).length, SHOW),
            ]}
          </Column>

          <Column title={t.questionsTitle} empty={t.questionsEmpty}>
            {[
              ...changes.questionsWon.slice(0, SHOW).map((row) => (
                <li key={`w-${row.text}`} className="flex min-w-0 items-baseline gap-2">
                  <span className="shrink-0 text-[11px] font-medium uppercase text-positive">{t.won}</span>
                  <span className="min-w-0 truncate" title={row.text}>
                    {row.text}
                  </span>
                  <span className="ml-auto shrink-0 text-numeric text-[12px] text-muted-foreground">
                    {row.before}→{row.after}/{row.runs}
                  </span>
                </li>
              )),
              ...changes.questionsLost.slice(0, SHOW).map((row) => (
                <li key={`l-${row.text}`} className="flex min-w-0 items-baseline gap-2">
                  <span className="shrink-0 text-[11px] font-medium uppercase text-critical">{t.lost}</span>
                  <span className="min-w-0 truncate" title={row.text}>
                    {row.text}
                  </span>
                  <span className="ml-auto shrink-0 text-numeric text-[12px] text-muted-foreground">
                    {row.before}→{row.after}/{row.runs}
                  </span>
                </li>
              )),
              more(changes.questionsWon.length + changes.questionsLost.length, SHOW * 2),
            ]}
          </Column>
        </div>
      )}

      {(changes.backingBefore.length > 0 || changes.backingAfter.length > 0) && (
        <p className="mt-4 text-[13px]">
          <span className="font-medium">{t.behind}</span>{" "}
          <span className="text-muted-foreground">
            {changes.backingBefore.length > 0 ? changes.backingBefore.map((s) => `${s.domain} (${s.count})`).join(", ") : t.nothingCited}
          </span>{" "}
          <span className="text-muted-foreground">→</span>{" "}
          {changes.backingAfter.length > 0 ? changes.backingAfter.map((s) => `${s.domain} (${s.count})`).join(", ") : t.nothingCited}
          <span className="ml-1.5 text-[12px] text-muted-foreground">{t.behindNote}</span>
        </p>
      )}

      {(changes.newSources.length > 0 || changes.goneSources.length > 0) && (
        <p className="mt-3 text-[12.5px] text-muted-foreground">
          {changes.newSources.length > 0 && (
            <>
              <span className="font-medium text-foreground">{t.newSources}</span>{" "}
              {changes.newSources.map((s) => `${s.domain} (${s.count})`).join(", ")}.{" "}
            </>
          )}
          {changes.goneSources.length > 0 && (
            <>
              <span className="font-medium text-foreground">{common.noLongerCited}</span>{" "}
              {changes.goneSources.map((s) => `${s.domain} (${s.count})`).join(", ")}.
            </>
          )}
        </p>
      )}
    </Surface>
  );
}
