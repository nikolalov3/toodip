import type { Metadata } from "next";

import {
  PasswordForm,
  ProfileNameForm,
} from "@/components/account/account-forms";
import { Field, PageHeader, Panel, PanelHeader } from "@/components/common/surfaces";
import { requireSession } from "@/lib/auth/session";
import { WORKSPACE_CONTENT } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].account.metaTitle };
}

export default async function AccountPage() {
  const [session, lang] = await Promise.all([requireSession(), getPanelLang()]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.account;

  return (
    <>
      <PageHeader title={c.title} description={c.description} />

      <div className="flex max-w-3xl flex-col gap-4">
        <Panel>
          <PanelHeader title={c.signedInAs} />
          <dl className="grid gap-4 p-4 sm:grid-cols-3">
            <Field label={c.email}>{session.email}</Field>
            <Field label={c.role}>{t.common.roles[session.role]}</Field>
            <Field label={c.workspace}>{session.tenantName}</Field>
          </dl>
        </Panel>

        <ProfileNameForm fullName={session.fullName} labels={c.forms.name} />
        <PasswordForm labels={c.forms.password} />
      </div>
    </>
  );
}
