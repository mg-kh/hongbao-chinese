import { Role } from "@repo/shared";

export const ROLE_OPTIONS = Object.values(Role).map((r) => ({
  value: r,
  label: r.charAt(0) + r.slice(1).toLowerCase(),
}));

export const ROLE_COLOR: Record<Role, string> = {
  ADMIN: "red",
  TEACHER: "blue",
  STAFF: "grape",
  STUDENT: "gray",
};
