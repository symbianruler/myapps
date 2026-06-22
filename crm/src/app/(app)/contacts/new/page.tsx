import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { ContactForm } from "../ContactForm";
import { createContactAction } from "@/lib/actions/contacts";

export default async function NewContactPage() {
  await requireUser();
  const companies = await db.company.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } });

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold text-zinc-900">New contact</h1>
      <ContactForm action={createContactAction} companies={companies} submitLabel="Create contact" />
    </div>
  );
}
