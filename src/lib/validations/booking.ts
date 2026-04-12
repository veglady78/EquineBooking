import { z } from "zod";

export const createBookingSchema = z.object({
  slotId: z.string().cuid("Invalid slot ID"),
  paymentMethod: z.enum(["ONLINE", "PACKAGE", "VOUCHER"]).default("ONLINE"),
  memberPackageId: z.string().optional(),
  voucherCode: z.string().optional(),
});

export const cancelBookingSchema = z.object({
  bookingId: z.string().cuid("Invalid booking ID"),
  reason: z.string().optional(),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
export type CancelBookingInput = z.infer<typeof cancelBookingSchema>;
