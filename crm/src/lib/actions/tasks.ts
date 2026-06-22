"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";

export async function createTaskAction(formData: FormData) {
  const user = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return;

  const dueDateRaw = String(formData.get("dueDate") ?? "");
  const contactId = String(formData.get("contactId") ?? "") || null;
  const dealId = String(formData.get("dealId") ?? "") || null;
  const assigneeId = String(formData.get("assigneeId") ?? "") || user.id;
  const returnTo = String(formData.get("returnTo") ?? "/tasks");

  await db.task.create({
    data: {
      title,
      description: String(formData.get("description") ?? "").trim() || null,
      dueDate: dueDateRaw ? new Date(dueDateRaw) : null,
      contactId,
      dealId,
      assigneeId,
    },
  });

  revalidatePath("/tasks");
  revalidatePath(returnTo);
}

export async function toggleTaskAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const completed = String(formData.get("completed") ?? "") === "true";
  const returnTo = String(formData.get("returnTo") ?? "/tasks");

  await db.task.update({ where: { id }, data: { completed: !completed } });

  revalidatePath("/tasks");
  revalidatePath(returnTo);
}

export async function deleteTaskAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const returnTo = String(formData.get("returnTo") ?? "/tasks");

  await db.task.delete({ where: { id } });

  revalidatePath("/tasks");
  revalidatePath(returnTo);
}
