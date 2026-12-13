import { Role } from "./enums";

/** Authenticated user attached to req.user after JWT verification. */
export interface AuthUser {
  id: string;
  email: string;
  role: Role;
}
