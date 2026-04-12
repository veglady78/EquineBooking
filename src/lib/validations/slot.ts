import { z } from "zod";

export const createSlotSchema = z.object({
  lessonTypeId: z.string().cuid("Invalid lesson type"),
  instructorId: z.string().cuid("Invalid instructor"),
  startDateTime: z.string().datetime("Invalid date/time"),
  maxRiders: z.number().int().min(1).max(20),
  priceOverrideInPence: z.number().int().optional(),
  notes: z.string().optional(),
  horseIds: z.array(z.string().cuid()).optional(),
});

export const updateSlotSchema = createSlotSchema.partial().extend({
  status: z.enum(["SCHEDULED", "CANCELLED", "COMPLETED", "POSTPONED"]).optional(),
  cancellationNote: z.string().optional(),
});

export type CreateSlotInput = z.infer<typeof createSlotSchema>;
export type UpdateSlotInput = z.infer<typeof updateSlotSchema>;
