import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendOtpEmail } from "@/lib/email";

const OTP_TTL_MS = 10 * 60 * 1000;

function hashOtp(email: string, code: string) {
  return crypto
    .createHash("sha256")
    .update(`${email}:${code}:${process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET}`)
    .digest("hex");
}

export async function issueEmailOtp(rawEmail: string) {
  const email = rawEmail.toLowerCase().trim();
  const code = crypto.randomInt(100000, 1000000).toString();
  const token = hashOtp(email, code);

  await prisma.verificationToken.deleteMany({ where: { identifier: email } });
  await prisma.verificationToken.create({
    data: { identifier: email, token, expires: new Date(Date.now() + OTP_TTL_MS) },
  });

  const sent = await sendOtpEmail({ email, code });
  if (!sent.ok) {
    await prisma.verificationToken.deleteMany({ where: { identifier: email } });
    throw new Error(sent.error || "Unable to send verification email");
  }
}

export async function verifyEmailOtp(rawEmail: string, code: string) {
  const email = rawEmail.toLowerCase().trim();
  const token = hashOtp(email, code);
  const record = await prisma.verificationToken.findUnique({ where: { token } });
  if (!record || record.identifier !== email || record.expires < new Date()) return false;

  await prisma.$transaction([
    prisma.user.update({ where: { email }, data: { emailVerified: new Date() } }),
    prisma.verificationToken.deleteMany({ where: { identifier: email } }),
  ]);
  return true;
}
