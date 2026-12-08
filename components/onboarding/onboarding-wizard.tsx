"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import {
  updateBusinessProfileAction,
  type SettingsResult,
} from "@/app/actions/settings";
import { Panel } from "@/components/common/surfaces";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { OnboardingWizardCopy } from "@/lib/i18n/workspace-content";
import { cn } from "@/lib/utils";
import type {
  BusinessCategory,
  BusinessProfile,
  EmojiPolicy,
  ToneKey,
} from "@/types/domain";

/** Step ids, in order; titles and hints come from the dictionary. */
const STEPS = ["business", "voice", "policy", "approval"] as const;

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-2.5 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";

export function OnboardingWizard({
  profile,
  labels,
}: {
  profile: BusinessProfile;
  labels: OnboardingWizardCopy;
}) {
  const f = labels.fields;
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [state, formAction, pending] = useActionState<
    SettingsResult | null,
    FormData
  >(updateBusinessProfileAction, null);

  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      toast.success(labels.savedToast);
      router.push("/overview");
    } else {
      toast.error(state.message);
    }
  }, [state, router, labels.savedToast]);

  const isLast = step === STEPS.length - 1;

  return (
    <form action={formAction}>
      <ol className="mb-6 flex flex-wrap gap-2">
        {STEPS.map((id, index) => {
          const done = index < step;
          const current = index === step;
          const item = labels.steps[index];
          return (
            <li key={id} className="flex-1 min-w-40">
              <button
                type="button"
                onClick={() => setStep(index)}
                className={cn(
                  "w-full rounded-md border px-3 py-2 text-left transition-colors",
                  current
                    ? "border-brand/40 bg-brand-soft"
                    : "border-border bg-card hover:bg-accent",
                )}
              >
                <span className="flex items-center gap-1.5 text-xs font-medium">
                  {done ? (
                    <Check className="size-3 text-positive" />
                  ) : (
                    <span className="text-muted-foreground">{index + 1}.</span>
                  )}
                  {item.title}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {item.hint}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      <Panel className="p-5">
        {/* Every field stays mounted so one submit carries the whole wizard. */}
        <div className={cn("flex flex-col gap-4", step !== 0 && "hidden")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name" className="text-xs">
                {f.name}
              </Label>
              <Input
                id="name"
                name="name"
                defaultValue={profile.name}
                className="mt-1.5"
                required
              />
            </div>
            <div>
              <Label htmlFor="category" className="text-xs">
                {f.category}
              </Label>
              <select
                id="category"
                name="category"
                defaultValue={profile.category}
                className={cn(selectClass, "mt-1.5")}
              >
                {(Object.keys(labels.categories) as BusinessCategory[]).map(
                  (category) => (
                    <option key={category} value={category}>
                      {labels.categories[category]}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <Label htmlFor="city" className="text-xs">
                {f.city}
              </Label>
              <Input
                id="city"
                name="city"
                defaultValue={profile.city}
                className="mt-1.5"
                required
              />
            </div>
            <div>
              <Label htmlFor="district" className="text-xs">
                {f.district}
              </Label>
              <Input
                id="district"
                name="district"
                defaultValue={profile.district ?? ""}
                className="mt-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="address" className="text-xs">
                {f.address}
              </Label>
              <Input
                id="address"
                name="address"
                defaultValue={profile.address ?? ""}
                className="mt-1.5"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="description" className="text-xs">
                {f.description}
              </Label>
              <Textarea
                id="description"
                name="description"
                rows={3}
                defaultValue={profile.description}
                className="mt-1.5"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">
                {f.descriptionNote}
              </p>
            </div>
          </div>
        </div>

        <div className={cn("flex flex-col gap-4", step !== 1 && "hidden")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="tone" className="text-xs">
                {f.tone}
              </Label>
              <select
                id="tone"
                name="tone"
                defaultValue={profile.tone}
                className={cn(selectClass, "mt-1.5")}
              >
                {(Object.keys(labels.tones) as ToneKey[]).map((tone) => (
                  <option key={tone} value={tone}>
                    {labels.tones[tone]}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted-foreground">
                {labels.toneHints[profile.tone]}
              </p>
            </div>
            <div>
              <Label htmlFor="emojiPolicy" className="text-xs">
                {f.emoji}
              </Label>
              <select
                id="emojiPolicy"
                name="emojiPolicy"
                defaultValue={profile.emojiPolicy}
                className={cn(selectClass, "mt-1.5")}
              >
                {(Object.keys(labels.emojiPolicies) as EmojiPolicy[]).map(
                  (policy) => (
                    <option key={policy} value={policy}>
                      {labels.emojiPolicies[policy]}
                    </option>
                  ),
                )}
              </select>
              <p className="mt-1 text-xs text-muted-foreground">
                {labels.emojiPolicyHints[profile.emojiPolicy]}
              </p>
            </div>
            <div>
              <Label htmlFor="signOff" className="text-xs">
                {f.signOff}
              </Label>
              <Input
                id="signOff"
                name="signOff"
                defaultValue={profile.signOff}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="toneDescriptors" className="text-xs">
                {f.toneDescriptors}
              </Label>
              <Textarea
                id="toneDescriptors"
                name="toneDescriptors"
                rows={4}
                defaultValue={profile.toneDescriptors.join("\n")}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="preferredWords" className="text-xs">
                {f.preferredWords}
              </Label>
              <Textarea
                id="preferredWords"
                name="preferredWords"
                rows={4}
                defaultValue={profile.preferredWords.join("\n")}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="bannedPhrases" className="text-xs">
                {f.bannedPhrases}
              </Label>
              <Textarea
                id="bannedPhrases"
                name="bannedPhrases"
                rows={4}
                defaultValue={profile.bannedPhrases.join("\n")}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="doNotMention" className="text-xs">
                {f.doNotMention}
              </Label>
              <Textarea
                id="doNotMention"
                name="doNotMention"
                rows={4}
                defaultValue={profile.doNotMention.join("\n")}
                className="mt-1.5"
              />
            </div>
          </div>
        </div>

        <div className={cn("flex flex-col gap-4", step !== 2 && "hidden")}>
          <div>
            <Label htmlFor="negativePolicy" className="text-xs">
              {f.negativePolicy}
            </Label>
            <Textarea
              id="negativePolicy"
              name="negativePolicy"
              rows={4}
              defaultValue={profile.negativePolicy}
              className="mt-1.5"
              required
            />
            <p className="mt-1 text-xs text-muted-foreground">
              {f.negativePolicyNote}
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="escalationEmail" className="text-xs">
                {f.escalationEmail}
              </Label>
              <Input
                id="escalationEmail"
                name="escalationEmail"
                type="email"
                defaultValue={profile.escalationEmail ?? ""}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="escalationPhone" className="text-xs">
                {f.escalationPhone}
              </Label>
              <Input
                id="escalationPhone"
                name="escalationPhone"
                defaultValue={profile.escalationPhone ?? ""}
                className="mt-1.5"
              />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            {f.escalationNote}
          </p>
        </div>

        <div className={cn("flex flex-col gap-4", step !== 3 && "hidden")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="autoApproveMinStars" className="text-xs">
                {f.autoApprove}
              </Label>
              <select
                id="autoApproveMinStars"
                name="autoApproveMinStars"
                defaultValue={String(profile.approvalSettings.autoApproveMinStars)}
                className={cn(selectClass, "mt-1.5")}
              >
                {[5, 4, 3].map((value, index) => (
                  <option key={value} value={value}>
                    {f.starOptions[index]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="draftsPerGeneration" className="text-xs">
                {f.drafts}
              </Label>
              <select
                id="draftsPerGeneration"
                name="draftsPerGeneration"
                defaultValue={String(profile.approvalSettings.draftsPerGeneration)}
                className={cn(selectClass, "mt-1.5")}
              >
                {[1, 2, 3].map((value) => (
                  <option key={value} value={value}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <Label htmlFor="primaryLanguage" className="text-xs">
                {f.primaryLanguage}
              </Label>
              <select
                id="primaryLanguage"
                name="primaryLanguage"
                defaultValue={profile.primaryLanguage}
                className={cn(selectClass, "mt-1.5")}
              >
                <option value="pl">{f.polish}</option>
                <option value="en">{f.english}</option>
              </select>
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="requireApprovalWhenRiskFlagged"
              defaultChecked={
                profile.approvalSettings.requireApprovalWhenRiskFlagged
              }
              className="size-4 rounded border-input"
            />
            {f.riskFlagged}
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              name="requireApprovalBeforePublish"
              defaultChecked={
                profile.approvalSettings.requireApprovalBeforePublish
              }
              className="size-4 rounded border-input"
            />
            {f.beforePublish}
          </label>
        </div>
      </Panel>

      <div className="mt-4 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={step === 0 || pending}
          onClick={() => setStep((current) => Math.max(0, current - 1))}
        >
          <ArrowLeft className="size-3.5" />
          {labels.back}
        </Button>

        {isLast ? (
          <Button type="submit" disabled={pending}>
            {pending ? labels.saving : labels.finish}
          </Button>
        ) : (
          <Button
            type="button"
            onClick={() =>
              setStep((current) => Math.min(STEPS.length - 1, current + 1))
            }
          >
            {labels.continue}
            <ArrowRight className="size-3.5" />
          </Button>
        )}
      </div>
    </form>
  );
}
