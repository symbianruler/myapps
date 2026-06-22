"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function createNoteAction(formData: FormData) {
  const user = await requireUser();
  const body = String(formData.get("body") ?? "").trim();
  if (!body) return;

  const contactId = String(formData.get("contactId") ?? "") || null;
  const dealId = String(formData.get("dealId") ?? "") || null;
  const returnTo = String(formData.get("returnTo") ?? "/dashboard");

  await db.note.create({
    data: { body, contactId, dealId, authorId: user.id },
  });

  revalidatePath(returnTo);
}
