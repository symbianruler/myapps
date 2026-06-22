import Link from "next/link";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export default async function CompaniesPage() {
  await requireUser();
  const companies = await db.company.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { contacts: true, deals: true } } },
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-zinc-900">Companies</h1>
        <Link
          href="/companies/new"
          className="rounded-md bg-zinc-900 px-3 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          New company
        </Link>
      </div>

      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-zinc-500">
            <tr>
              <th className="px-4 py-2">Name</th>
              <th className="px-4 py-2">Website</th>
              <th className="px-4 py-2">Phone</th>
              <th className="px-4 py-2">Contacts</th>
              <th className="px-4 py-2">Deals</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((company) => (
              <tr key={company.id} className="border-t border-zinc-100 hover:bg-zinc-50">
                <td className="px-4 py-2">
                  <Link href={`/companies/${company.id}`} className="font-medium text-zinc-900">
                    {company.name}
                  </Link>
                </td>
                <td className="px-4 py-2 text-zinc-600">{company.website ?? "—"}</td>
                <td className="px-4 py-2 text-zinc-600">{company.phone ?? "—"}</td>
                <td className="px-4 py-2 text-zinc-600">{company._count.contacts}</td>
                <td className="px-4 py-2 text-zinc-600">{company._count.deals}</td>
              </tr>
            ))}
            {companies.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-6 text-center text-zinc-500">
                  No companies yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
