"use client";

import { useActionState } from "react";
import { Field, TextInput, Select } from "@/components/Field";

type Contact = {
  id?: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
  title: string | null;
  companyId: string | null;
};

export function ContactForm({
  action,
  companies,
  contact,
  submitLabel,
}: {
  action: (prevState: string | undefined, formData: FormData) => Promise<string | undefined>;
  companies: { id: string; name: string }[];
  contact?: Contact;
  submitLabel: string;
}) {
  const [error, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
      {contact?.id && <input type="hidden" name="id" value={contact.id} />}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="First name">
          <TextInput name="firstName" defaultValue={contact?.firstName} required />
        </Field>
        <Field label="Last name">
          <TextInput name="lastName" defaultValue={contact?.lastName} required />
        </Field>
        <Field label="Email">
          <TextInput name="email" type="email" defaultValue={contact?.email ?? ""} />
        </Field>
        <Field label="Phone">
          <TextInput name="phone" type="tel" defaultValue={contact?.phone ?? ""} />
        </Field>
        <Field label="Title">
          <TextInput name="title" defaultValue={contact?.title ?? ""} />
        </Field>
        <Field label="Company">
          <Select name="companyId" defaultValue={contact?.companyId ?? ""}>
            <option value="">No company</option>
            {companies.map((company) => (
              <option key={company.id} value={company.id}>
                {company.name}
              </option>
            ))}
          </Select>
        </Field>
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
