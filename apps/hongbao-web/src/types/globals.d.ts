import { TRole } from "@/types/roles";

export {};

declare global {
  interface CustomJwtSessionClaims {
    metadata?: {
      role?: TRole;
    };
  }
}
