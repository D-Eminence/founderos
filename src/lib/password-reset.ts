import crypto from "crypto";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { sendPasswordResetEmail } from "@/lib/email";
import { getAppUrl } from "@/lib/app-url";

const RESET_TTL_MS = 30 * 60 * 1000;

function identifier(email: string) {
  return `password-reset:${email}`;
}

function hashToken(token: string) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function issuePasswordReset(rawEmail: string) {
  const email = rawEmail.toLowerCase().trim();
  const user = await prisma.user.findUnique({ where: { email } });

  // Keep the public response identical for unknown and OAuth-only accounts.
  if (!user?.password) return;

  const rawToken = crypto.randomBytes(32).toString("hex");
  const token = hashToken(rawToken);
  const resetIdentifier = identifier(email);

  await prisma.verificationToken.deleteMany({
    where: { identifier: resetIdentifier },
  });
  await prisma.verificationToken.create({
    data: {
      identifier: resetIdentifier,
      token,
      expires: new Date(Date.now() + RESET_TTL_MS),
    },
  });

  const appUrl = getAppUrl();
  const resetUrl = `${appUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;
  const sent = await sendPasswordResetEmail({ email, resetUrl });

  if (!sent.ok) {
    await prisma.verificationToken.deleteMany({
      where: { identifier: resetIdentifier },
    });
    throw new Error(sent.error || "Unable to send password reset email");
  }
}

export async function resetPassword(rawToken: string, password: string) {
  const token = hashToken(rawToken);
  const record = await prisma.verificationToken.findUnique({ where: { token } });

  if (
    !record ||
    !record.identifier.startsWith("password-reset:") ||
    record.expires < new Date()
  ) {
    return false;
  }

  const email = record.identifier.slice("password-reset:".length);
  const passwordHash = await bcrypt.hash(password, 12);

  try {
    await prisma.$transaction([
      // Possession of the emailed reset token proves control of this address.
      // Mark it verified as part of the same atomic password update so accounts
      // that missed their signup OTP are not locked out after a valid reset.
      prisma.user.update({
        where: { email },
        data: { password: passwordHash, emailVerified: new Date() },
      }),
      prisma.verificationToken.deleteMany({ where: { identifier: record.identifier } }),
      prisma.verificationToken.deleteMany({ where: { identifier: email } }),
    ]);
    return true;
  } catch {
    return false;
  }
}
