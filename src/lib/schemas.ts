import { z } from "zod";

export const UserRoleSchema = z.enum(["admin", "umum", "pkn", "lelang", "kihi", "kpknl"]);
export type UserRole = z.infer<typeof UserRoleSchema>;

export interface SessionUser {
  role: UserRole;
  label: string;
  exp: number;
}
