import type { Metadata } from "next";

import { PageHeader } from "@/components/common/surfaces";
import { Card, QHead } from "@/components/stats/blocks";
import { CopyBlock } from "@/components/stats/copy-block";
import { LinkSiteForm } from "@/components/stats/link-site-form";
import { WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getStatsSite } from "@/services/stats";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].install.metaTitle };
}

const BOT_ENDPOINT = "https://stats.toodip.com/api/bot";

/**
 * Crawlers do not run page scripts, so the tracker never sees them. The site's
 * server reports each AI crawler hit instead: POST {id, bot, path} to the bot
 * endpoint (toodip-stats/api/bot.js). This is the Vercel/Next.js version.
 */
function botMiddleware(siteId: string): string {
  return `// middleware.ts at the project root (Next.js 16: name it proxy.ts and export "proxy")
import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";

const AI_BOTS =
  /GPTBot|OAI-SearchBot|ChatGPT-User|PerplexityBot|ClaudeBot|anthropic-ai|CCBot|Google-Extended|Applebot-Extended|Bytespider/i;

export function middleware(request: NextRequest, event: NextFetchEvent) {
  const bot = request.headers.get("user-agent")?.match(AI_BOTS)?.[0];
  if (bot) {
    event.waitUntil(
      fetch("${BOT_ENDPOINT}", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: "${siteId}", bot, path: request.nextUrl.pathname }),
      }).catch(() => {}),
    );
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/|.*\\\\..*).*)"] };`;
}

function botCurl(siteId: string): string {
  return `curl -X POST ${BOT_ENDPOINT} \\
  -H "Content-Type: application/json" \\
  -d '{"id":"${siteId}","bot":"GPTBot","path":"/"}'`;
}

export default async function InstallPage() {
  const [site, lang] = await Promise.all([getStatsSite(), getPanelLang()]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.install;
  const hintLabel = t.common.hintLabel;
  const snippet = site
    ? `<script defer src="https://stats.toodip.com/s.js" data-id="${site.id}"></script>`
    : "";
  return (
    <>
      <PageHeader title={c.title} description={c.description} />
      {!site ? (
        <>
          <QHead step={1} title={c.linkTitle} sub={c.linkSub} />
          <Card>
            <LinkSiteForm labels={c.linkForm} />
          </Card>
        </>
      ) : (
        <>
          <QHead step={1} title={c.trackerTitle} sub={c.trackerSub} hint={c.trackerHint} hintLabel={hintLabel} />
          <Card>
            <CopyBlock text={snippet} labels={c.copyBlock} />
          </Card>
          <QHead step={2} title={c.eventsTitle} sub={c.eventsSub} />
          <Card>
            <CopyBlock
              text={`<a href="/book" data-toodip="reservation">${c.eventsExampleLink}</a>\n\n<script>window.toodip && window.toodip('reservation');</script>`}
              labels={c.copyBlock}
            />
            <p className="mt-3 text-[13px] text-muted-foreground">
              {c.eventsNoteBefore} <code>see_</code> {c.eventsNoteAfter}
            </p>
          </Card>
          <QHead
            step={3}
            title={c.botsTitle}
            sub={c.botsSub}
            hint={c.botsHint}
            hintLabel={hintLabel}
          />
          <Card>
            <p className="text-[13px] text-muted-foreground">
              {c.botsP1a} <code>{c.botsPayload}</code> {c.botsP1b} <code>{BOT_ENDPOINT}</code>
              {c.botsP1c}
            </p>
            <div className="mt-3">
              <CopyBlock text={botMiddleware(site.id)} labels={c.copyBlock} />
            </div>
            <p className="mt-4 text-[13px] text-muted-foreground">
              {c.botsP2a} <code>{site.id}</code>
              {c.botsP2b}
            </p>
            <div className="mt-3">
              <CopyBlock text={botCurl(site.id)} labels={c.copyBlock} />
            </div>
          </Card>
        </>
      )}
    </>
  );
}
