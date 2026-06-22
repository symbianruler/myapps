"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function createCompanyAction(_prevState: string | undefined, formData: FormData) {
  const user = await requireUser();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return "Company name is required.";

  const company = await db.company.create({
    data: {
      name,
      website: String(formData.get("website") ?? "").trim() || null,
      phone: String(formData.get("phone") ?? "").trim() || null,
      address: String(formData.get("address") ?? "").trim() || null,
      ownerId: user.id,
    },
  });

  revalidatePath("/companies");
  redirect(`/companies/${company.id}`);
}

export async function updateCompanyAction(_prevState: string | undefined, formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  if (!id || !name) return "Company name is required.";

  await db.company.update({
    where: { id },
    data: {
      name,
      website: String(formData.get("website") ?? "").trim() || null,
      phone: String(formData.get("phone") ?? "").trim() || null,
      address: String(formData.get("address") ?? "").trim() || null,
    },
  });

  revalidatePath("/companies");
  revalidatePath(`/companies/${id}`);
}

export async function deleteCompanyAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  await db.company.delete({ where: { id } });
  revalidatePath("/companies");
  redirect("/companies");
}
