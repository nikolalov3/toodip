"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import {
  changePasswordAction,
  updateOwnProfileAction,
  type AuthResult,
} from "@/app/actions/session";
import { Panel, PanelHeader } from "@/components/common/surfaces";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AccountFormsCopy } from "@/lib/i18n/workspace-content";

function useToastOnResult(state: AuthResult | null) {
  useEffect(() => {
    if (!state) return;
    if (state.ok) toast.success(state.message);
    else toast.error(state.message);
  }, [state]);
}

export function ProfileNameForm({
  fullName,
  labels,
}: {
  fullName: string;
  labels: AccountFormsCopy["name"];
}) {
  const [state, formAction, pending] = useActionState<
    AuthResult | null,
    FormData
  >(updateOwnProfileAction, null);
  useToastOnResult(state);

  return (
    <Panel>
      <PanelHeader
        title={labels.title}
        description={labels.description}
      />
      <form action={formAction} className="flex flex-col gap-3 p-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fullName" className="text-xs">
            {labels.label}
          </Label>
          <Input
            id="fullName"
            name="fullName"
            defaultValue={fullName}
            required
            className="max-w-sm"
          />
        </div>
        <div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? labels.saving : labels.save}
          </Button>
        </div>
      </form>
    </Panel>
  );
}

export function PasswordForm({ labels }: { labels: AccountFormsCopy["password"] }) {
  const [state, formAction, pending] = useActionState<
    AuthResult | null,
    FormData
  >(changePasswordAction, null);
  useToastOnResult(state);

  return (
    <Panel>
      <PanelHeader
        title={labels.title}
        description={labels.description}
      />
      <form action={formAction} className="flex flex-col gap-3 p-4">
        <div className="flex max-w-sm flex-col gap-1.5">
          <Label htmlFor="password" className="text-xs">
            {labels.newLabel}
          </Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
          />
        </div>
        <div className="flex max-w-sm flex-col gap-1.5">
          <Label htmlFor="confirm" className="text-xs">
            {labels.repeatLabel}
          </Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            autoComplete="new-password"
            required
            minLength={10}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          {labels.note}
        </p>
        <div>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? labels.changing : labels.change}
          </Button>
        </div>
      </form>
    </Panel>
  );
}
