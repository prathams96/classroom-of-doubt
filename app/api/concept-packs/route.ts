import { NextResponse } from "next/server";
import { conceptPacks } from "@/lib/domain/packs";

export function GET() {
  return NextResponse.json(conceptPacks.map((pack) => ({
    id: pack.id,
    version: pack.version,
    title: pack.title,
    subject: pack.subject,
    summary: pack.summary,
    estimatedMinutes: pack.estimatedMinutes,
    difficulty: pack.difficulty,
    hook: pack.hook,
  })));
}
