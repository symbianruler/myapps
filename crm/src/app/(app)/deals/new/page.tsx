import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { DealForm } from "../DealForm";
import { createDealAction } from "@/lib/actions/deals";

export default async function NewDealPage() {
  await requireUser();
  const [companies, contacts] = await Promise.all([
    db.company.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.contact.findMany({ orderBy: { firstName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
  ]);

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold text-zinc-900">New deal</h1>
      <DealForm action={createDealAction} companies={companies} contacts={contacts} submitLabel="Create deal" />
    </div>
  );
}
