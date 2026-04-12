import { resend, FROM_EMAIL } from "@/lib/resend";
import { prisma } from "@/lib/prisma";
import type { EmailType } from "@prisma/client";

export class NotificationService {
  static async sendEmail(params: {
    to: string;
    subject: string;
    type: EmailType;
    html: string;
    userId?: string;
    bookingId?: string;
  }) {
    const { to, subject, type, html, userId, bookingId } = params;

    const logEntry = await prisma.emailLog.create({
      data: { toEmail: to, subject, type, status: "QUEUED", userId, bookingId },
    });

    try {
      const result = await resend.emails.send({
        from: FROM_EMAIL,
        to,
        subject,
        html,
      });

      await prisma.emailLog.update({
        where: { id: logEntry.id },
        data: {
          status: "SENT",
          resendId: (result.data as { id?: string })?.id,
          sentAt: new Date(),
        },
      });

      return result;
    } catch (error) {
      await prisma.emailLog.update({
        where: { id: logEntry.id },
        data: {
          status: "FAILED",
          error: error instanceof Error ? error.message : "Unknown error",
        },
      });
      throw error;
    }
  }

  static async getUserPreferences(userId: string) {
    return prisma.notificationPreference.findUnique({ where: { userId } });
  }
}
