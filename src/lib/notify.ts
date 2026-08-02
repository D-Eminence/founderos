/**
 * Create in-app notification + optional email.
 */
import { prisma } from "@/lib/prisma";
import { sendNotificationEmail } from "@/lib/email";
import type { Prisma } from "@prisma/client";

export async function notifyFounder(params: {
  companyId: string;
  recipientId: string; // Founder id
  type: string;
  title: string;
  body?: string;
  link?: string;
  metadata?: Prisma.InputJsonObject;
  sendEmail?: boolean;
}) {
  const notification = await prisma.notification.create({
    data: {
      companyId: params.companyId,
      recipientId: params.recipientId,
      type: params.type,
      title: params.title,
      body: params.body,
      link: params.link,
      metadata: params.metadata || {},
    },
  });

  if (params.sendEmail !== false) {
    try {
      const founder = await prisma.founder.findUnique({
        where: { id: params.recipientId },
        select: { email: true },
      });
      if (founder?.email) {
        await sendNotificationEmail({
          email: founder.email,
          title: params.title,
          body: params.body,
          link: params.link,
        });
      }
    } catch (e) {
      console.error("Email send failed (notification still saved):", e);
    }
  }

  return notification;
}
