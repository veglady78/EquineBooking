import { z } from "zod";

export const createLorrySchema = z.object({
  registration: z
    .string()
    .min(1, "Registration is required")
    .max(20, "Registration is too long")
    .transform((s) => s.trim().toUpperCase()),
  fleetNumber: z
    .string()
    .max(20)
    .optional()
    .transform((s) => (s ? s.trim() : s)),
  make: z.string().max(60).optional(),
  model: z.string().max(60).optional(),
  notes: z.string().max(1000).optional(),
});

// Photos arrive as data URLs (data:image/jpeg;base64,...) from the camera-input
// page. Cap each one at ~6 MB to keep API request bodies sane.
const photoSchema = z.object({
  dataUrl: z
    .string()
    .startsWith("data:image/", "Must be a base64 image data URL")
    .max(6_000_000, "Photo is too large"),
  caption: z.string().max(200).optional(),
});

export const createLorryCheckSchema = z.object({
  lorryId: z.string().cuid("Invalid lorry ID"),
  hasDamage: z.boolean(),
  severity: z
    .enum(["NONE", "MINOR", "MODERATE", "SEVERE"])
    .default("NONE"),
  damageNotes: z.string().max(2000).optional(),
  location: z.string().max(120).optional(),
  odometerKm: z.number().int().min(0).max(10_000_000).optional(),
  // Optional override – server defaults to current ISO week if absent
  isoYear: z.number().int().min(2000).max(2100).optional(),
  isoWeek: z.number().int().min(1).max(53).optional(),
  photos: z.array(photoSchema).max(20, "Too many photos"),
});

export type CreateLorryInput = z.infer<typeof createLorrySchema>;
export type CreateLorryCheckInput = z.infer<typeof createLorryCheckSchema>;
