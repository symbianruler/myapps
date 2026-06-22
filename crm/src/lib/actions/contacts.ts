"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function createContactAction(_prevState: string | undefined, formData: FormData) {
  const user = await requireUser();
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  if (!firstName || !lastName) return "First and last name are required.";

  const companyId = String(formData.get("companyId") ?? "") || null;

  const contact = await db.contact.create({
    data: {
      firstName,
      lastName,
      email: String(formData.get("email") ?? "").trim() || null,
      phone: String(formData.get("phone") ?? "").trim() || null,
      title: String(formData.get("title") ?? "").trim() || null,
      companyId,
      ownerId: user.id,
    },
  });

  revalidatePath("/contacts");
  redirect(`/contacts/${contact.id}`);
}

export async function updateContactAction(_prevState: string | undefined, formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  if (!id || !firstName || !lastName) return "First and last name are required.";

  const companyId = String(formData.get("companyId") ?? "") || null;

  await db.contact.update({
    where: { id },
    data: {
      firstName,
      lastName,
      email: String(formData.get("email") ?? "").trim() || null,
      phone: String(formData.get("phone") ?? "").trim() || null,
      title: String(formData.get("title") ?? "").trim() || null,
      companyId,
    },
  });

  revalidatePath("/contacts");
  revalidatePath(`/contacts/${id}`);
}

export async function deleteContactAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  await db.contact.delete({ where: { id } });
  revalidatePath("/contacts");
  redirect("/contacts");
}
