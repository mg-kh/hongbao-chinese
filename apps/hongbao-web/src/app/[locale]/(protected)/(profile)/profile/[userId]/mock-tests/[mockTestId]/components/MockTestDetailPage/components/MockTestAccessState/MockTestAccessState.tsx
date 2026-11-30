import { TMockTestAccessError } from "@/hooks/global-data-fetching/useLearnMockTestDetail";
import { Link } from "@/i18n/navigation";
import { Button, Paper, Text } from "@mantine/core";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  HourglassHighIcon,
  LockSimpleIcon,
} from "@phosphor-icons/react";
import { format } from "date-fns";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  error: TMockTestAccessError;
  backHref: string;
}

/** Shown in place of the question sets when the API refuses access. */
const MockTestAccessState: React.FC<Props> = ({ error, backHref }) => {
  const t = useTranslations("Profile.MockTestDetail.access");
  const isPending = error.code === "ENROLLMENT_PENDING";
  const isExpired = error.code === "ENROLLMENT_EXPIRED";

  const title = isExpired
    ? t("expired_title")
    : isPending
      ? t("pending_title")
      : t("no_access_title");

  const description = isExpired
    ? error.expiredAt
      ? t("expired_description_on", {
          date: format(new Date(error.expiredAt), "dd MMM yyyy"),
        })
      : t("expired_description")
    : isPending
      ? t("pending_description")
      : t("no_access_description");

  return (
    <div className="flex! w-full! justify-center! py-10! sm:py-20!">
      <Paper
        withBorder
        bdrs={20}
        className="w-full! max-w-md! border-dashed! border-gray-300! bg-gray-50/70! p-6! sm:p-9!"
      >
        <div className="flex! flex-col! items-center! gap-3.5! text-center!">
          <div
            className={`flex! h-14! w-14! items-center! justify-center! rounded-2xl! ${
              isPending
                ? "bg-hongbao-orange-50! text-hongbao-orange-600! dark:text-night-orange!"
                : "bg-gray-100! text-gray-500!"
            }`}
          >
            {isPending ? (
              <HourglassHighIcon size={28} weight="fill" />
            ) : (
              <LockSimpleIcon size={28} weight="fill" />
            )}
          </div>
          <Text fw={800} size="lg" c="gray.8">
            {title}
          </Text>
          <Text size="sm" c="gray.6" className="leading-relaxed!">
            {description}
          </Text>
          <div className="flex! w-full! flex-col! gap-2! pt-1.5!">
            {!isPending && (
              <Button
                component={Link}
                href="/shop?type=mock-test"
                color="hongbao-red"
                radius="md"
                fullWidth
                rightSection={<ArrowRightIcon size={14} />}
              >
                {isExpired ? t("renew") : t("go_to_shop")}
              </Button>
            )}
            <Button
              component={Link}
              href={backHref}
              variant="subtle"
              color="gray"
              radius="md"
              fullWidth
              leftSection={<ArrowLeftIcon size={14} />}
            >
              {t("back")}
            </Button>
          </div>
        </div>
      </Paper>
    </div>
  );
};

export default MockTestAccessState;
