import { z } from "zod";

const RoleEnum = z.enum(["GUEST", "HOST", "ADMIN"]);

export const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  username: z.string().min(3),
  password: z.string().min(8),
  role: RoleEnum.optional().default("GUEST"),
});

export const updateUserSchema = z.object({
  name: z.string().min(2).optional(),
  email: z.string().email().optional(),
  username: z.string().min(3).optional(),
  role: RoleEnum.optional(),
  // password is intentionally omitted – use change-password endpoint
});