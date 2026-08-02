import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { issueEmailOtp } from "@/lib/otp";
import { z } from "zod";

const schema = z.object({ email: z.string().email() });

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  const email = parsed.data.email.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || user.emailVerified) return NextResponse.json({ success: true });
  try {
    await issueEmailOtp(email);
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("OTP request error:", error);
    return NextResponse.json({ error: "Unable to send verification email" }, { status: 502 });
  }
}
