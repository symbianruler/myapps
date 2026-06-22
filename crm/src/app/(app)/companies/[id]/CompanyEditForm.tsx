"use client";

import { useActionState } from "react";
import { Field, TextInput } from "@/components/Field";

type Company = {
  id: string;
  name: string;
  website: string | null;
  phone: string | null;
  address: string | null;
};

export function CompanyEditForm({
  company,
  action,
}: {
  company: Company;
  action: (prevState: string | undefined, formData: FormData) => Promise<string | undefined>;
}) {
  const [error, formAction, pending] = useActionState(action, undefined);

  return (
    <form action={formAction} className="space-y-4 rounded-lg border border-zinc-200 bg-white p-4">
      <input type="hidden" name="id" value={company.id} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name">
          <TextInput name="name" defaultValue={company.name} required />
        </Field>
        <Field label="Website">
          <TextInput name="website" type="url" defaultValue={company.website ?? ""} />
        </Field>
        <Field label="Phone">
          <TextInput name="phone" type="tel" defaultValue={company.phone ?? ""} />
        </Field>
        <Field label="Address">
          <TextInput name="address" defaultValue={company.address ?? ""} />
        </Field>
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
      >
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}
