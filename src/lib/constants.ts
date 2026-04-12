export const APP_NAME = "Sherrifs Mountain Stables";
export const APP_SHORT_NAME = "SMS Bookings";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// Cancellation policy (configurable via admin settings, these are defaults)
export const CANCELLATION_POLICY = {
  FULL_REFUND_HOURS: 48, // >= 48h: 100% refund
  PARTIAL_REFUND_HOURS: 24, // >= 24h: 50% refund
  PARTIAL_REFUND_PERCENTAGE: 50,
  NO_REFUND_PERCENTAGE: 0,
} as const;

export const RIDER_LEVEL_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  NOVICE: "Novice",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  PROFESSIONAL: "Professional",
};

export const LESSON_CATEGORY_LABELS: Record<string, string> = {
  PRIVATE: "Private Lesson",
  GROUP: "Group Lesson",
  JUMPING: "Jumping",
  DRESSAGE: "Dressage",
  WESTERN: "Western",
  HACKING: "Hacking",
  ASSESSMENT: "Rider Assessment",
  CLINIC: "Clinic",
};

export const BOOKING_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Awaiting Payment",
  CONFIRMED: "Confirmed",
  CANCELLED: "Cancelled",
  COMPLETED: "Completed",
  NO_SHOW: "No Show",
  REFUNDED: "Refunded",
};

export const MEMBERSHIP_TYPE_LABELS: Record<string, string> = {
  STANDARD: "Standard",
  PREMIUM: "Premium",
  JUNIOR: "Junior",
  CORPORATE: "Corporate",
};

// Stripe
export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET ?? "";
export const NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "";
