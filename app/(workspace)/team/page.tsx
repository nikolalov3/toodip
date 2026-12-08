import { Shield } from "lucide-react";
import type { Metadata } from "next";

import { Field, PageHeader, Panel, PanelHeader } from "@/components/common/surfaces";
import { requireSession } from "@/lib/auth/session";
import { fill, formatPanelDate, WORKSPACE_CONTENT, type WorkspaceContent } from "@/lib/i18n/workspace-content";
import { getPanelLang } from "@/lib/panel-lang";
import { getRepository } from "@/lib/repositories";
import type { MemberRole } from "@/types/domain";

export async function generateMetadata(): Promise<Metadata> {
  return { title: WORKSPACE_CONTENT[await getPanelLang()].team.metaTitle };
}

const PERMISSIONS: Array<{
  capability: keyof WorkspaceContent["team"]["capabilities"];
  roles: Record<MemberRole, boolean>;
}> = [
  {
    capability: "see",
    roles: { platform_admin: true, tenant_admin: true, tenant_member: true },
  },
  {
    capability: "run",
    roles: { platform_admin: true, tenant_admin: true, tenant_member: false },
  },
  {
    capability: "profile",
    roles: { platform_admin: true, tenant_admin: true, tenant_member: false },
  },
  {
    capability: "billing",
    roles: { platform_admin: true, tenant_admin: true, tenant_member: false },
  },
  {
    capability: "allClients",
    roles: { platform_admin: true, tenant_admin: false, tenant_member: false },
  },
];

export default async function TeamPage() {
  const session = await requireSession();
  const repo = await getRepository();
  const [members, tenant, lang] = await Promise.all([
    repo.listMembers(),
    repo.getTenant(),
    getPanelLang(),
  ]);
  const t = WORKSPACE_CONTENT[lang];
  const c = t.team;
  const roleLabels = t.common.roles;

  return (
    <>
      <PageHeader
        title={c.title}
        description={fill(c.description, { tenant: tenant.name })}
      />

      <div className="flex flex-col gap-4">
        <Panel className="overflow-hidden">
          <PanelHeader
            title={c.membersTitle}
            description={c.membersDescription}
          />
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-2 text-xs font-medium text-muted-foreground">
                  {c.colName}
                </th>
                <th className="px-3 py-2 text-xs font-medium text-muted-foreground">
                  {c.colRole}
                </th>
                <th className="px-3 py-2 text-xs font-medium text-muted-foreground">
                  {c.colJobTitle}
                </th>
                <th className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">
                  {c.colJoined}
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr
                  key={member.userId}
                  className="border-b border-border/70 last:border-b-0"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                        {member.initials}
                      </span>
                      <div>
                        <p className="font-medium">
                          {member.fullName}
                          {member.userId === session.userId && (
                            <span className="ml-2 text-xs text-muted-foreground">
                              {c.you}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {member.email}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-3 py-3">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-1.5 py-0.5 text-xs">
                      <Shield className="size-3 text-muted-foreground" />
                      {roleLabels[member.role]}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-muted-foreground">
                    {member.jobTitle ?? c.notSet}
                  </td>
                  <td className="px-4 py-3 text-right text-xs text-muted-foreground">
                    {formatPanelDate(member.joinedAt, lang)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel className="overflow-hidden">
          <PanelHeader
            title={c.permissionsTitle}
            description={c.permissionsDescription}
          />
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="px-4 py-2 text-xs font-medium text-muted-foreground">
                  {c.colCapability}
                </th>
                {(
                  ["tenant_member", "tenant_admin", "platform_admin"] as MemberRole[]
                ).map((role) => (
                  <th
                    key={role}
                    className="px-3 py-2 text-xs font-medium text-muted-foreground"
                  >
                    {roleLabels[role]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PERMISSIONS.map((permission) => (
                <tr
                  key={permission.capability}
                  className="border-b border-border/70 last:border-b-0"
                >
                  <td className="px-4 py-2.5">{c.capabilities[permission.capability]}</td>
                  {(
                    [
                      "tenant_member",
                      "tenant_admin",
                      "platform_admin",
                    ] as MemberRole[]
                  ).map((role) => (
                    <td key={role} className="px-3 py-2.5">
                      <span
                        className={
                          permission.roles[role]
                            ? "text-positive"
                            : "text-muted-foreground"
                        }
                      >
                        {permission.roles[role] ? c.yes : c.no}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <Panel>
          <PanelHeader title={c.workspaceTitle} />
          <dl className="grid gap-4 p-4 sm:grid-cols-4">
            <Field label={c.fieldName}>{tenant.name}</Field>
            <Field label={c.fieldSlug}>{tenant.slug}</Field>
            <Field label={c.fieldPlan}>{tenant.plan}</Field>
            <Field label={c.fieldCreated}>{formatPanelDate(tenant.createdAt, lang)}</Field>
          </dl>
        </Panel>
      </div>
    </>
  );
}
