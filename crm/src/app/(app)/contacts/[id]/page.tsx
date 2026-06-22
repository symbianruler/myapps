import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { updateContactAction, deleteContactAction } from "@/lib/actions/contacts";
import { ContactForm } from "../ContactForm";
import { ActivityPanel } from "@/components/ActivityPanel";

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const [contact, companies, users] = await Promise.all([
    db.contact.findUnique({
      where: { id },
      include: {
        deals: { orderBy: { updatedAt: "desc" } },
        tasks: { orderBy: { dueDate: "asc" }, include: { assignee: true } },
        notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      },
    }),
    db.company.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!contact) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">
          {contact.firstName} {contact.lastName}
        </h1>
        <form action={deleteContactAction}>
          <input type="hidden" name="id" value={contact.id} />
          <button type="submit" className="text-sm font-medium text-red-600 hover:text-red-700">
            Delete
          </button>
        </form>
      </div>

      <ContactForm
        action={updateContactAction}
        companies={companies}
        contact={contact}
        submitLabel="Save changes"
      />

      <div className="rounded-lg border border-zinc-200 bg-white p-4">
        <h2 className="mb-3 font-medium text-zinc-900">Deals</h2>
        {contact.deals.length === 0 && <p className="text-sm text-zinc-500">No deals yet.</p>}
        <ul className="space-y-1">
          {contact.deals.map((deal) => (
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

      <ActivityPanel
        notes={contact.notes}
        tasks={contact.tasks}
        contactId={contact.id}
        returnTo={`/contacts/${contact.id}`}
        users={users}
      />
    </div>
  );
}
