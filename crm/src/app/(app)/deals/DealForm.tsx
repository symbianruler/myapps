"use client";

import { useActionState } from "react";
import { Field, TextInput, Select } from "@/components/Field";
import { DealStage } from "@/generated/prisma/enums";

type Deal = {
  id?: string;
  title: string;
  value: number;
  stage?: string;
  companyId: string | null;
  contactId: string | null;
  expectedCloseDate: Date | null;
};

export function DealForm({
  action,
  companies,
  contacts,
  deal,
  submitLabel,
  showStage,
}: {
  action: (prevState: string | undefined, formData: FormData) => Promise<string | undefined>;
  companies: { id: string; name: string }[];
  contacts: { id: string; firstName: string; lastName: string }[];
  deal?: Deal;
  submitLabel: string;
  showStage?: boolean;
}) {
  const [error, formAction, pending] = useActionState(action, undefined);
  const expectedCloseDate = deal?.expectedCloseDate
    ? new Date(deal.expectedCloseDate).toISOString().slice(0, 10)
    : "";

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
      {deal?.id && <input type="hidden" name="id" value={deal.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Title">
          <TextInput name="title" defaultValue={deal?.title} required />
        </Field>
        <Field label="Value ($)">
          <TextInput name="value" type="number" min={0} step="0.01" defaultValue={deal?.value ?? 0} />
        </Field>
        <Field label="Company">
          <Select name="companyId" defaultValue={deal?.companyId ?? ""}>
            <option value="">No company</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Contact">
          <Select name="contactId" defaultValue={deal?.contactId ?? ""}>
            <option value="">No contact</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.firstName} {contact.lastName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Expected close date">
          <TextInput name="expectedCloseDate" type="date" defaultValue={expectedCloseDate} />
        </Field>
        {showStage && (
          <Field label="Stage">
            <Select name="stage" defaultValue={deal?.stage}>
              {Object.values(DealStage).map((stage) => (
                <option key={stage} value={stage}>
                  {stage}
                </option>
              ))}
            </Select>
          </Field>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
      >
        {pending ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
