import { DashboardEnrollmentStatus, ProductType } from "@repo/shared";

export const ENROLLMENT_STATUS_OPTIONS = [
  { value: DashboardEnrollmentStatus.ACTIVE, label: "Active" },
  { value: DashboardEnrollmentStatus.EXPIRED, label: "Expired" },
  { value: DashboardEnrollmentStatus.PENDING, label: "Pending" },
];

export const ENROLLMENT_TYPE_OPTIONS = [
  { value: ProductType.COURSE, label: "Course" },
  { value: ProductType.FLASHCARD, label: "Flashcard" },
  { value: ProductType.MOCK_TEST, label: "Mock test" },
];
