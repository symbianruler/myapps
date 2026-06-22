import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { DealKanban } from "@/components/DealKanban";
import { DealStage } from "@/generated/prisma/enums";

export default async function DealsPage() {
  await requireUser();
  const deals = await db.deal.findMany({
    orderBy: { createdAt: "desc" },
    include: { company: true, contact: true },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">Deals</h1>
        <Link
          href="/deals/new"
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          New deal
        </Link>
      </div>

      <DealKanban
        stages={Object.values(DealStage)}
        deals={deals.map((deal) => ({
          id: deal.id,
          title: deal.title,
          value: deal.value,
          stage: deal.stage,
          company: deal.company ? { name: deal.company.name } : null,
          contact: deal.contact
            ? { firstName: deal.contact.firstName, lastName: deal.contact.lastName }
            : null,
        }))}
      />
    </div>
  );
}
