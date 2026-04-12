import type { Role, RiderLevel } from "@prisma/client";

// Extend next-auth types
declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      email: string;
      name?: string | null;
      image?: string | null;
      role: Role;
      riderLevel: string;
      emailVerified: Date | null;
    };
  }
}

// JWT type extension (next-auth v5 beta uses different module structure)
// Role is augmented via the session callback in auth.ts

// API response envelope
export type ApiResponse<T = undefined> =
  | { success: true; data: T }
  | { success: false; error: { code: string; message: string } };

// Re-export for convenience
export type { Role, RiderLevel };
