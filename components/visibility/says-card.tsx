import { Card } from "@/components/stats/blocks";
import { VISIBILITY_CONTENT } from "@/lib/i18n/visibility-content";
import { rich } from "@/lib/i18n/visibility-format";
import type { PanelLang } from "@/lib/panel-i18n";
import type { Descriptor, Quote } from "@/services/visibility";

/**
 * What the assistants say about the venue: the sentences that name it, as
 * evidence the owner can read, and the words that sit next to its name
 * against the words next to the strongest rival. The difference between the
 * two lists is usually the reason the venue is missing from a question type.
 */
export function SaysCard({
  venueName,
  quotes,
  descriptors,
  rival,
  lang,
}: {
  venueName: string;
  quotes: Quote[];
  descriptors: Descriptor[];
  rival: { name: string; words: Descriptor[] } | null;
  lang: PanelLang;
}) {
  const t = VISIBILITY_CONTENT[lang].says;
  const ownWords = new Set(descriptors.map((d) => d.word));
  const rivalOnly = rival ? rival.words.filter((d) => !ownWords.has(d.word)).slice(0, 5) : [];

  return (
    <Card className="p-0">
      <div className="grid gap-0 md:grid-cols-[1.3fr_1fr] md:divide-x md:divide-border">
        <div className="px-4 py-3">
          <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{t.inWords}</p>
          {quotes.length === 0 ? (
            <p className="mt-2 text-[13px] text-muted-foreground">{t.noQuote(venueName)}</p>
          ) : (
            <ul className="mt-2 flex flex-col gap-3">
              {quotes.map((q) => (
                <li key={q.prompt}>
                  <blockquote className="glass-chip rounded-xl px-3.5 py-2.5 text-[13.5px] leading-relaxed">“{q.text}”</blockquote>
                  <p className="mt-1 px-3.5 text-[12px] text-muted-foreground">{t.asked}{q.prompt}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col gap-4 border-t border-border px-4 py-3 md:border-t-0">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{t.wordsYou}</p>
            {descriptors.length === 0 ? (
              <p className="mt-1.5 text-[12.5px] text-muted-foreground">{t.nothingRepeats}</p>
            ) : (
              <p className="mt-1.5 flex flex-wrap gap-1.5">
                {descriptors.map((d) => (
                  <span key={d.word} className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[12px] text-brand">
                    {d.word} <span className="text-numeric opacity-70">{d.count}</span>
                  </span>
                ))}
              </p>
            )}
          </div>
          {rival && (
            <div>
              <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{t.wordsRival(rival.name)}</p>
              <p className="mt-1.5 flex flex-wrap gap-1.5">
                {rival.words.map((d) => (
                  <span key={d.word} className="rounded-md bg-muted px-1.5 py-0.5 text-[12px] text-muted-foreground">
                    {d.word} <span className="text-numeric opacity-70">{d.count}</span>
                  </span>
                ))}
              </p>
              {rivalOnly.length > 0 && (
                <p className="mt-2 text-[12.5px] text-muted-foreground">
                  {rich(t.rivalOnly, { words: <span className="text-foreground">{rivalOnly.map((d) => d.word).join(", ")}</span> })}
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}
