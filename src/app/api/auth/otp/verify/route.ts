import { NextRequest, NextResponse } from "next/server";
import { verifyEmailOtp } from "@/lib/otp";
import { z } from "zod";

const schema = z.object({ email: z.string().email(), code: z.string().regex(/^\d{6}$/) });

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter the six-digit code" }, { status: 400 });
  const valid = await verifyEmailOtp(parsed.data.email, parsed.data.code);
  if (!valid) return NextResponse.json({ error: "Code is invalid or expired" }, { status: 400 });
  return NextResponse.json({ success: true });
}
