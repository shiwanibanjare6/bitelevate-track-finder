import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { db } from "@/lib/db";
import { scoreQuiz, type QuizAnswer } from "@/lib/scoring";
import { tracks } from "@/lib/quiz-config";

const answerSchema = z.array(z.object({ questionId: z.string().min(1).max(40), optionId: z.string().min(1).max(40) }).strict()).length(5);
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
const attempts = new Map<string, { count: number; resetAt: number }>();

function rateLimit(key: string) {
  const now = Date.now();
  for (const [entryKey, entry] of attempts) if (entry.resetAt <= now) attempts.delete(entryKey);
  const current = attempts.get(key);
  if (!current || current.resetAt <= now) { attempts.set(key, { count: 1, resetAt: now + WINDOW_MS }); return true; }
  if (current.count >= MAX_REQUESTS) return false;
  current.count += 1;
  return true;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!rateLimit(ip)) return NextResponse.json({ error: "Too many applications. Please try again in a few minutes." }, { status: 429 });

  let raw: unknown;
  try { raw = await request.json(); } catch { return NextResponse.json({ error: "Please send a valid application." }, { status: 400 }); }
  const parsed = applicationSchema.safeParse(raw);
  if (!parsed.success) return NextResponse.json({ error: "Check the application fields and try again.", issues: parsed.error.flatten().fieldErrors }, { status: 400 });
  if (parsed.data.website) return NextResponse.json({ ok: true });

  let result;
  try { result = scoreQuiz(parsed.data.answers as QuizAnswer[]); }
  catch { return NextResponse.json({ error: "Your quiz answers are invalid. Please retake the quiz." }, { status: 400 }); }

  try {
    const applicant = await db.applicant.create({ data: {
      name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, college: parsed.data.college,
      gradYear: parsed.data.gradYear, githubUrl: parsed.data.githubUrl, hoursPerWeek: parsed.data.hoursPerWeek,
      motivation: parsed.data.motivation, recommendedTrack: result.recommended, chosenTrack: parsed.data.chosenTrack,
      matchScore: result.matchPercent, quizAnswers: parsed.data.answers,
    }, select: { id: true } });
    return NextResponse.json({ ok: true, id: applicant.id }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return NextResponse.json({ error: "An application with this email already exists." }, { status: 409 });
    console.error("Application could not be saved", error);
    return NextResponse.json({ error: "We could not save your application right now. Please try again." }, { status: 500 });
  }
}
