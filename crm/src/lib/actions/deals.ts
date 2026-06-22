"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/session";
import { DealStage } from "@/generated/prisma/enums";

const STAGES = Object.values(DealStage);

export async function createDealAction(_prevState: string | undefined, formData: FormData) {
  const user = await requireUser();
  const title = String(formData.get("title") ?? "").trim();
  if (!title) return "Deal title is required.";

  const value = Number(formData.get("value") ?? 0) || 0;
  const companyId = String(formData.get("companyId") ?? "") || null;
  const contactId = String(formData.get("contactId") ?? "") || null;
  const expectedCloseDateRaw = String(formData.get("expectedCloseDate") ?? "");

  const deal = await db.deal.create({
    data: {
      title,
      value,
      companyId,
      contactId,
      expectedCloseDate: expectedCloseDateRaw ? new Date(expectedCloseDateRaw) : null,
      ownerId: user.id,
    },
  });

  revalidatePath("/deals");
  redirect(`/deals/${deal.id}`);
}

export async function updateDealAction(_prevState: string | undefined, formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  if (!id || !title) return "Deal title is required.";

  const value = Number(formData.get("value") ?? 0) || 0;
  const companyId = String(formData.get("companyId") ?? "") || null;
  const contactId = String(formData.get("contactId") ?? "") || null;
  const expectedCloseDateRaw = String(formData.get("expectedCloseDate") ?? "");
  const stage = String(formData.get("stage") ?? "") as (typeof STAGES)[number];

  await db.deal.update({
    where: { id },
    data: {
      title,
      value,
      companyId,
      contactId,
      stage: STAGES.includes(stage) ? stage : undefined,
      expectedCloseDate: expectedCloseDateRaw ? new Date(expectedCloseDateRaw) : null,
    },
  });

  revalidatePath("/deals");
  revalidatePath(`/deals/${id}`);
}

export async function updateDealStageAction(dealId: string, stage: string) {
  await requireUser();
  if (!STAGES.includes(stage as (typeof STAGES)[number])) return;

  await db.deal.update({
    where: { id: dealId },
    data: { stage: stage as (typeof STAGES)[number] },
  });

  revalidatePath("/deals");
}

export async function deleteDealAction(formData: FormData) {
  await requireUser();
  const id = String(formData.get("id") ?? "");
  await db.deal.delete({ where: { id } });
  revalidatePath("/deals");
  redirect("/deals");
}
