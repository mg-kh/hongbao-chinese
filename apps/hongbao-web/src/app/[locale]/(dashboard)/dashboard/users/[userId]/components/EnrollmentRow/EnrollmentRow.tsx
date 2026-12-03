import { ENROLLMENT_STATUS_COLOR } from "@/app/[locale]/(dashboard)/dashboard/users/constants/user.constants";
import { TUserEnrollment } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { Badge, Text } from "@mantine/core";

interface Props {
  enrollment: TUserEnrollment;
}

const productOf = ({ course, mockTest, flashcard }: TUserEnrollment) => {
  if (course) return { type: "Course", title: course.title };
  if (mockTest) return { type: "Mock test", title: mockTest.title };
  if (flashcard) return { type: "Flashcard", title: flashcard.name };
  return { type: "Unknown", title: "Deleted product" };
};

/** One enrolled product: name, type, status and access window. */
const EnrollmentRow: React.FC<Props> = ({ enrollment }) => {
  const product = productOf(enrollment);
  const { startedAt, expiredAt } = enrollment;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 py-2.5">
      <div className="min-w-0">
        <Text size="sm" fw={600} c="gray.8" lineClamp={1}>
          {product.title}
        </Text>
        <Text size="xs" c="gray.5">
          {product.type} · Order {enrollment.orderNo}
        </Text>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-0.5">
        <Badge
          size="sm"
          variant="light"
          radius="sm"
          color={ENROLLMENT_STATUS_COLOR[enrollment.status]}
        >
          {enrollment.status}
        </Badge>
        <Text size="xs" c="gray.5">
          {startedAt ? formatBlogDate(startedAt) : "Not started"} →{" "}
          {expiredAt ? formatBlogDate(expiredAt) : "Lifetime"}
        </Text>
      </div>
    </div>
  );
};

export default EnrollmentRow;
