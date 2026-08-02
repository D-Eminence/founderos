import { NextResponse } from "next/server";
import { z } from "zod";
import { issuePasswordReset } from "@/lib/password-reset";

const schema = z.object({ email: z.string().email() });
const message = "If an account exists for that email, a reset link has been sent.";

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  try {
    await issuePasswordReset(parsed.data.email);
  } catch (error) {
    console.error("Password reset request failed", error);
  }

  // Always return the same response so account and provider state cannot be inferred.
  return NextResponse.json({ message });
}
