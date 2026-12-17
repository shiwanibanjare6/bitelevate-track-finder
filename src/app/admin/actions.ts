"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Status } from "@prisma/client";
import { db } from "@/lib/db";
import { hasAdminSession } from "@/lib/admin-auth";

const statusValues = Object.values(Status) as [Status, ...Status[]];
const trackValues = ["FULLSTACK", "UIUX", "PYTHON_AI"] as const;
const updateSchema = z.object({ id: z.string().uuid(), status: z.enum(statusValues), track: z.union([z.enum(trackValues), z.literal("")]), filterStatus: z.union([z.enum(statusValues), z.literal("")]) }).strict();

export async function updateApplicationStatus(formData: FormData) {
  if (!await hasAdminSession()) redirect("/admin/login");
  const parsed = updateSchema.safeParse({ id: formData.get("id"), status: formData.get("status"), track: formData.get("track"), filterStatus: formData.get("filterStatus") });
  if (!parsed.success) redirect("/admin?error=invalid");
  await db.applicant.update({ where: { id: parsed.data.id }, data: { status: parsed.data.status } });
  revalidatePath("/admin");
  const query = new URLSearchParams({ updated: "1" });
  if (parsed.data.track) query.set("track", parsed.data.track);
  if (parsed.data.filterStatus) query.set("status", parsed.data.filterStatus);
  redirect(`/admin?${query.toString()}`);
}
