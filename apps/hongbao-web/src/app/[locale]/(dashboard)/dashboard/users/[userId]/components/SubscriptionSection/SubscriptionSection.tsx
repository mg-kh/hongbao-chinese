"use client";

import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/SubscriptionSection/useContainer";
import { TUserSubscription } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import CopyableText from "@/components/CopyableText/CopyableText";
import DetailSection from "@/components/DetailSection/DetailSection";
import InfoRow from "@/components/InfoRow/InfoRow";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { pluralize } from "@/utils/pluralize";
import { Badge, Button, Progress, Text } from "@mantine/core";
import { CrownIcon, PlusIcon, ProhibitIcon } from "@phosphor-icons/react";
import { memo } from "react";

interface Props {
  userId: string;
  subscription: TUserSubscription | null;
  onGrant: () => void;
}

const progressColor = (daysLeft: number) =>
  daysLeft <= 7 ? "red" : daysLeft <= 30 ? "hongbao-gold" : "green";

/** The user's subscription: plan, dates, time left, and revoke. */
const SubscriptionSection: React.FC<Props> = ({
  userId,
  subscription,
  onGrant,
}) => {
  const { isActive, isGranted, timeLeft, confirmRevoke, isRevoking } =
    useContainer(userId, subscription);

  return (
    <DetailSection title="Subscription" icon={<CrownIcon size={14} />}>
      {subscription && timeLeft ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Text size="md" fw={700} c="gray.9">
                {subscription.plan?.name ??
                  (isGranted ? "Granted by an admin" : "Deleted plan")}
              </Text>
              <Badge
                size="sm"
                variant="light"
                color={isActive ? "green" : "gray"}
              >
                {isActive ? "Active" : "Expired"}
              </Badge>
            </div>
            <div className="flex gap-2">
              {isActive && (
                <Button
                  size="xs"
                  variant="outline"
                  color="red"
                  leftSection={<ProhibitIcon size={12} />}
                  loading={isRevoking}
                  onClick={confirmRevoke}
                >
                  Revoke
                </Button>
              )}
              <Button
                size="xs"
                variant="light"
                leftSection={<PlusIcon size={12} />}
                onClick={onGrant}
              >
                Add months
              </Button>
            </div>
          </div>

          {isActive && (
            <div className="flex flex-col gap-1.5">
              <Progress
                value={timeLeft.remaining * 100}
                color={progressColor(timeLeft.daysLeft)}
                size={6}
                radius="xl"
                aria-label="Subscription time left"
              />
              <Text size="xs" c="gray.6">
                {timeLeft.daysLeft === 0
                  ? "Ends today"
                  : `${pluralize(timeLeft.daysLeft, "day")} left`}
              </Text>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <InfoRow label="Started">
              {formatBlogDate(subscription.startedAt)}
            </InfoRow>
            <InfoRow label={isActive ? "Expires" : "Expired"}>
              {formatBlogDate(subscription.expiredAt)}
            </InfoRow>
            <InfoRow label={isGranted ? "Grant no" : "Last order"}>
              <CopyableText value={subscription.orderNo} />
            </InfoRow>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Text size="sm" c="gray.6" fw={500}>
            No subscription
          </Text>
          <Text size="xs" c="dimmed">
            It starts when a plan order is approved, or when you grant months.
          </Text>
          <Button
            size="xs"
            variant="light"
            leftSection={<PlusIcon size={12} />}
            onClick={onGrant}
            className="mt-1!"
          >
            Grant months
          </Button>
        </div>
      )}
    </DetailSection>
  );
};

// Memoized: the page re-renders when the grant dialog opens or closes.
export default memo(SubscriptionSection);
