import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { updateDealAction, deleteDealAction } from "@/lib/actions/deals";
import { DealForm } from "../DealForm";
import { ActivityPanel } from "@/components/ActivityPanel";

export default async function DealDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireUser();
  const { id } = await params;

  const [deal, companies, contacts, users] = await Promise.all([
    db.deal.findUnique({
      where: { id },
      include: {
        tasks: { orderBy: { dueDate: "asc" }, include: { assignee: true } },
        notes: { orderBy: { createdAt: "desc" }, include: { author: true } },
      },
    }),
    db.company.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    db.contact.findMany({ orderBy: { firstName: "asc" }, select: { id: true, firstName: true, lastName: true } }),
    db.user.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!deal) notFound();

  return (
    <div className="max-w-2xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">{deal.title}</h1>
        <form action={deleteDealAction}>
          <input type="hidden" name="id" value={deal.id} />
          <button type="submit" className="text-sm font-medium text-red-600 hover:text-red-700">
            Delete
          </button>
        </form>
      </div>

      <DealForm
        action={updateDealAction}
        companies={companies}
        contacts={contacts}
        deal={deal}
        submitLabel="Save changes"
        showStage
      />

      <ActivityPanel
        notes={deal.notes}
        tasks={deal.tasks}
        dealId={deal.id}
        returnTo={`/deals/${deal.id}`}
        users={users}
      />
    </div>
  );
}
