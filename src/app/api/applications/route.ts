import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { scoreQuiz, type QuizAnswer } from "@/lib/scoring";
import { tracks } from "@/lib/quiz-config";
import { rateLimit } from "@/lib/rate-limit";
import { generateReferenceCode } from "@/lib/reference-code";

const answerSchema = z.array(z.object({ questionId: z.string().min(1).max(40), optionId: z.string().min(1).max(40) }).strict()).length(5);
const fieldMessages: Record<string, string> = {
  name: "Error: Enter your name (at least 2 characters).", email: "Error: Enter a valid email address.",
  phone: "Error: Enter a phone number with at most 40 characters.", college: "Error: Enter your college or university (at least 2 characters).",
  gradYear: "Error: Enter a graduation year from 2000 to 2100.", hoursPerWeek: "Error: Enter 1 to 80 available hours per week.",
  githubUrl: "Error: Enter a valid portfolio URL.", chosenTrack: "Error: Choose an internship track.", motivation: "Error: Keep your response to 2,000 characters or fewer.",
};
const applicationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  phone: z.string().trim().max(40).optional().transform((value) => value || undefined),
  college: z.string().trim().min(2).max(160),
  gradYear: z.coerce.number().int().min(2000).max(2100),
  githubUrl: z.union([z.string().trim().url().max(300), z.literal("")]).optional().transform((value) => value || undefined),
  hoursPerWeek: z.coerce.number().int().min(1).max(80),
  motivation: z.string().trim().max(2000).optional().transform((value) => value || undefined),
  chosenTrack: z.enum(tracks),
  answers: answerSchema,
  website: z.string().max(300).optional(),
}).strict();

const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(`applications:${ip}`, MAX_REQUESTS, WINDOW_MS)) return NextResponse.json({ error: "Too many applications. Please try again in a few minutes." }, { status: 429 });

  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "Please send a valid application." }, { status: 400 }); }
  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) {
    const fields = parsed.error.flatten().fieldErrors;
    const errors = Object.fromEntries(Object.keys(fields).filter((key) => key in fieldMessages).map((key) => [key, fieldMessages[key]]));
    return NextResponse.json({ error: "Check the application fields and try again.", errors }, { status: 400 });
  }
  if (parsed.data.website) return NextResponse.json({ ok: true });

  let result;
  try { result = scoreQuiz(parsed.data.answers as QuizAnswer[]); }
  catch { return NextResponse.json({ error: "Your quiz answers are invalid. Please retake the quiz." }, { status: 400 }); }

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const referenceCode = generateReferenceCode();
    try {
      const applicant = await db.applicant.create({ data: {
        name: parsed.data.name, email: parsed.data.email, referenceCode, phone: parsed.data.phone, college: parsed.data.college,
        gradYear: parsed.data.gradYear, githubUrl: parsed.data.githubUrl, hoursPerWeek: parsed.data.hoursPerWeek,
        motivation: parsed.data.motivation, recommendedTrack: result.recommended, chosenTrack: parsed.data.chosenTrack,
        matchScore: result.matchPercent, quizAnswers: parsed.data.answers,
      }, select: { id: true } });
      return NextResponse.json({ ok: true, id: applicant.id, referenceCode }, { status: 201 });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        const target = String(error.meta?.target ?? "");
        if (target.includes("referenceCode")) continue;
        if (target.includes("email")) return NextResponse.json({ error: "An application with this email already exists." }, { status: 409 });
        const existingEmail = await db.applicant.findUnique({ where: { email: parsed.data.email }, select: { id: true } });
        if (existingEmail) return NextResponse.json({ error: "An application with this email already exists." }, { status: 409 });
        continue;
      }
      console.error("Application could not be saved", error);
      return NextResponse.json({ error: "We could not save your application right now. Please try again." }, { status: 500 });
    }
  }
  console.error("Could not allocate a unique application reference code");
  return NextResponse.json({ error: "We could not save your application right now. Please try again." }, { status: 500 });
}
