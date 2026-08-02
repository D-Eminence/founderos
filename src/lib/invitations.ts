import crypto from "crypto";
import { getAppUrl } from "@/lib/app-url";

export function createInvitationToken() {
  const rawToken = crypto.randomBytes(32).toString("hex");
  return { rawToken, tokenHash: hashInvitationToken(rawToken) };
}

export function hashInvitationToken(rawToken: string) {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

export function invitationUrl(rawToken: string) {
  return `${getAppUrl()}/invite/${encodeURIComponent(rawToken)}`;
}
