import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const lookupSchema = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  referenceCode: z.string().trim().toUpperCase().regex(new RegExp(`^[${alphabet}]{8}$`)),
}).strict();
const statusLabels = { NEW: "Received", REVIEWED: "Under review", SHORTLISTED: "Shortlisted", REJECTED: "Not selected" } as const;

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`status-lookup:${ip}`, 5, 60_000)) {
    return NextResponse.json({ error: "Too many status checks. Please wait a minute and try again." }, { status: 429 });
  }
  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ errors: { form: "Enter your email and 8-character reference code." } }, { status: 400 }); }
  const parsed = lookupSchema.safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    const errors: Record<string, string> = {};
    if (fieldErrors.email) errors.email = "Error: Enter a valid email address.";
    if (fieldErrors.referenceCode) errors.referenceCode = "Error: Enter the 8-character reference code.";
    return NextResponse.json({ errors }, { status: 400 });
  }
  try {
    const applicant = await db.applicant.findFirst({
      where: { email: parsed.data.email, referenceCode: parsed.data.referenceCode },
      select: { name: true, chosenTrack: true, recommendedTrack: true, createdAt: true, status: true },
    });
    if (!applicant) return NextResponse.json({ error: "No application found for those details" }, { status: 404 });
    const tracks = { FULLSTACK: "Full-Stack Web", UIUX: "UI/UX Design", PYTHON_AI: "Python & AI" };
    return NextResponse.json({
      firstName: applicant.name.trim().split(/\s+/)[0], chosenTrack: tracks[applicant.chosenTrack],
      recommendedTrack: tracks[applicant.recommendedTrack], appliedAt: applicant.createdAt.toISOString(), status: statusLabels[applicant.status],
    });
  } catch (error) {
    console.error("Application status lookup failed", error);
    return NextResponse.json({ error: "Status lookup is unavailable right now. Please try again." }, { status: 500 });
  }
}
