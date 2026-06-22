"use client";

import { useActionState } from "react";
import { createCompanyAction } from "@/lib/actions/companies";
import { Field, TextInput } from "@/components/Field";

export default function NewCompanyPage() {
  const [error, formAction, pending] = useActionState(createCompanyAction, undefined);

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold text-zinc-900">New company</h1>
      <form action={formAction} className="space-y-4 rounded-lg border border-zinc-200 bg-white p-6">
        <Field label="Name">
          <TextInput name="name" required />
        </Field>
        <Field label="Website">
          <TextInput name="website" type="url" placeholder="https://" />
        </Field>
        <Field label="Phone">
          <TextInput name="phone" type="tel" />
        </Field>
        <Field label="Address">
          <TextInput name="address" />
        </Field>

        {error && <p className="text-sm text-red-600">{error}</p>}

        <button
          type="submit"
          disabled={pending}
          className="rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
        >
          {pending ? "Saving..." : "Create company"}
        </button>
      </form>
    </div>
  );
}
