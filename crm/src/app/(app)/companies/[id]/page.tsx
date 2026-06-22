import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { updateCompanyAction, deleteCompanyAction } from "@/lib/actions/companies";
import { CompanyEditForm } from "./CompanyEditForm";

export default async function CompanyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const company = await db.company.findUnique({
    where: { id },
    include: {
      contacts: true,
      deals: { orderBy: { updatedAt: "desc" } },
    },
  });

  if (!company) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">{company.name}</h1>
        <form action={deleteCompanyAction}>
          <input type="hidden" name="id" value={company.id} />
          <button type="submit" className="text-sm font-medium text-red-600 hover:text-red-700">
            Delete
          </button>
        </form>
      </div>

      <CompanyEditForm
        action={updateCompanyAction}
        company={{
          id: company.id,
          name: company.name,
          website: company.website,
          phone: company.phone,
          address: company.address,
        }}
      />

      <div className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-medium text-zinc-900">Contacts</h2>
        {company.contacts.length === 0 && <p className="text-sm text-zinc-500">No contacts yet.</p>}
        <ul className="space-y-1">
          {company.contacts.map((contact) => (
            <li key={contact.id}>
              <Link href={`/contacts/${contact.id}`} className="text-sm font-medium text-zinc-900 hover:underline">
                {contact.firstName} {contact.lastName}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-medium text-zinc-900">Deals</h2>
        {company.deals.length === 0 && <p className="text-sm text-zinc-500">No deals yet.</p>}
        <ul className="space-y-1">
          {company.deals.map((deal) => (
            <li key={deal.id} className="flex justify-between text-sm">
              <Link href={`/deals/${deal.id}`} className="font-medium text-zinc-900 hover:underline">
                {deal.title}
              </Link>
              <span className="text-zinc-500">
                {deal.stage} · ${deal.value.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
