import { z } from "zod";

export const UserRoleSchema = z.enum(["admin", "umum", "pkn", "lelang", "kihi", "kpknl"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export interface SessionUser {
  role: UserRole;
  label: string;
  exp: number;
}

export const LoginRequestSchema = z.object({
  pin: z
    .string({ required_error: "PIN wajib diisi." })
    .trim()
    .min(4, "PIN minimal 4 karakter.")
    .max(64, "PIN maksimal 64 karakter."),
});
