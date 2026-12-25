"use client";

import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/GrantSubscriptionModal/useContainer";
import { TUserSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { pluralize } from "@/utils/pluralize";
import { Button, Modal, Select, Text } from "@mantine/core";
import { ArrowRightIcon, CalendarCheckIcon } from "@phosphor-icons/react";
import { MAX_ADMIN_GRANT_MONTHS } from "@repo/shared";

interface Props {
  userId: string;
  userName: string;
  subscription: TUserSubscription | null;
  opened: boolean;
  onClose: () => void;
}

const MONTH_OPTIONS = Array.from(
  { length: MAX_ADMIN_GRANT_MONTHS },
  (_, i) => ({ value: String(i + 1), label: pluralize(i + 1, "month") }),
);

/** Mantine unmounts this while the dialog is closed, so it starts fresh. */
const GrantForm: React.FC<Omit<Props, "opened" | "userName">> = (props) => {
  const { months, setMonths, currentEnd, newEnd, submit, isPending } =
    useContainer(props);

  return (
    <div className="flex flex-col gap-4">
      <Select
        label="Months"
        data={MONTH_OPTIONS}
        value={String(months)}
        onChange={(v) => v && setMonths(Number(v))}
        allowDeselect={false}
        comboboxProps={{ withinPortal: true }}
      />

      <div className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50/60 px-3 py-3">
        <CalendarCheckIcon
          size={20}
          weight="duotone"
          className="mt-0.5 shrink-0 text-green-600 dark:text-night-green"
        />
        <div className="min-w-0">
          <Text size="sm" c="gray.8">
            {currentEnd
              ? "Extends the current subscription"
              : "Opens every course, mock test and flashcard"}
          </Text>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
            <span>
              {currentEnd ? formatBlogDate(currentEnd.toISOString()) : "Today"}
            </span>
            <ArrowRightIcon size={12} />
            <span className="font-semibold text-gray-800">
              {formatBlogDate(newEnd.toISOString())}
            </span>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="default" onClick={props.onClose}>
          Cancel
        </Button>
        <Button onClick={submit} loading={isPending}>
          Grant {pluralize(months, "month")}
        </Button>
      </div>
    </div>
  );
};

/** Give a user months of subscription without a purchase. */
const GrantSubscriptionModal: React.FC<Props> = ({
  opened,
  userName,
  ...props
}) => (
  <Modal
    opened={opened}
    onClose={props.onClose}
    centered
    title={
      <div>
        <Text fw={700} c="gray.9">
          Grant subscription
        </Text>
        <Text size="xs" c="gray.5">
          Give {userName} access without a purchase
        </Text>
      </div>
    }
  >
    <GrantForm {...props} />
  </Modal>
);

export default GrantSubscriptionModal;
