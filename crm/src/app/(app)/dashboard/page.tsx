import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function DashboardPage() {
  await requireUser();

  const [contactCount, companyCount, openDeals, openTasks] = await Promise.all([
    db.contact.count(),
    db.company.count(),
    db.deal.findMany({
      where: { stage: { notIn: ["WON", "LOST"] } },
      orderBy: { updatedAt: "desc" },
      take: 5,
      include: { company: true, contact: true },
    }),
    db.task.findMany({
      where: { completed: false },
      orderBy: { dueDate: "asc" },
      take: 6,
      include: { contact: true, deal: true },
    }),
  ]);

  const pipelineValue = await db.deal.aggregate({
    _sum: { value: true },
    where: { stage: { notIn: ["WON", "LOST"] } },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-zinc-900">Dashboard</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Contacts" value={contactCount} href="/contacts" />
        <StatCard label="Companies" value={companyCount} href="/companies" />
        <StatCard label="Open deals" value={openDeals.length} href="/deals" />
        <StatCard
          label="Open pipeline value"
          value={`$${(pipelineValue._sum.value ?? 0).toLocaleString()}`}
          href="/deals"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border border-zinc-200 bg-white p-4">
          <h2 className="mb-3 font-medium text-zinc-900">Recent open deals</h2>
          {openDeals.length === 0 && <p className="text-sm text-zinc-500">No open deals.</p>}
          <ul className="space-y-2">
            {openDeals.map((deal) => (
              <li key={deal.id}>
                <Link href={`/deals/${deal.id}`} className="block rounded-md p-2 hover:bg-zinc-50">
                  <div className="flex justify-between text-sm font-medium text-zinc-900">
                    <span>{deal.title}</span>
                    <span>${deal.value.toLocaleString()}</span>
                  </div>
                  <div className="text-xs text-zinc-500">
                    {deal.stage} · {deal.company?.name ?? deal.contact?.firstName ?? "No contact"}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-4">
          <h2 className="mb-3 font-medium text-zinc-900">Upcoming tasks</h2>
          {openTasks.length === 0 && <p className="text-sm text-zinc-500">No open tasks.</p>}
          <ul className="space-y-2">
            {openTasks.map((task) => (
              <li key={task.id} className="rounded-md p-2">
                <div className="text-sm font-medium text-zinc-900">{task.title}</div>
                <div className="text-xs text-zinc-500">
                  {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : "No due date"}
                  {task.contact && ` · ${task.contact.firstName} ${task.contact.lastName}`}
                  {task.deal && ` · ${task.deal.title}`}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, href }: { label: string; value: string | number; href: string }) {
  return (
    <Link
      href={href}
      className="rounded-lg border border-zinc-200 bg-white p-4 hover:border-zinc-300"
    >
      <div className="text-sm text-zinc-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-zinc-900">{value}</div>
    </Link>
  );
}
