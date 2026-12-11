import {
  ACCESS_STATE_META,
  ACCESS_TYPE_LABEL,
  TAccess,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import ProductTypeIcon from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/ProductTypeIcon/ProductTypeIcon";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { pluralize } from "@/utils/pluralize";
import {
  ActionIcon,
  Badge,
  Menu,
  Progress,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  ArrowClockwiseIcon,
  DotsThreeVerticalIcon,
  InfinityIcon,
  ProhibitIcon,
  ShieldCheckIcon,
} from "@phosphor-icons/react";
import { memo } from "react";

interface Props {
  access: TAccess;
  onExtend: (access: TAccess) => void;
  onRevoke: (access: TAccess) => void;
  isRevoking: boolean;
}

const progressColor = (daysLeft: number) =>
  daysLeft <= 7 ? "red" : daysLeft <= 30 ? "hongbao-gold" : "green";

/** One product the user can (or could) open, with time left and actions. */
const AccessRow: React.FC<Props> = ({
  access,
  onExtend,
  onRevoke,
  isRevoking,
}) => {
  const { enrollment, state, daysLeft, remaining, isLifetime } = access;
  const status = ACCESS_STATE_META[state];

  let period: React.ReactNode;
  if (state === "pending") {
    period = "Waiting for payment approval";
  } else if (isLifetime) {
    period = (
      <span className="inline-flex items-center gap-1">
        <InfinityIcon size={12} weight="bold" /> Lifetime access
      </span>
    );
  } else if (state === "active" && enrollment.expiredAt) {
    period = `${daysLeft === 0 ? "Ends today" : `${pluralize(daysLeft ?? 0, "day")} left`} · until ${formatBlogDate(enrollment.expiredAt)}`;
  } else {
    period = enrollment.expiredAt
      ? `Ended ${formatBlogDate(enrollment.expiredAt)}`
      : "No access";
  }

  return (
    <div className="flex items-center gap-3 py-3">
      <ProductTypeIcon type={access.type} muted={state === "expired"} />

      <div className="min-w-0 flex-1">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <Text
            size="sm"
            fw={600}
            c={state === "expired" ? "gray.6" : "gray.8"}
            lineClamp={1}
          >
            {access.title}
          </Text>
          <Badge size="xs" variant="light" color={status.color}>
            {status.label}
          </Badge>
          {access.isAdminGrant && (
            <Tooltip label="Given by an admin, not purchased" withArrow>
              <Badge
                size="xs"
                variant="outline"
                color="blue"
                leftSection={<ShieldCheckIcon size={10} weight="bold" />}
              >
                Admin
              </Badge>
            </Tooltip>
          )}
        </div>

        <Text size="xs" c="gray.5" lineClamp={1}>
          {access.type ? ACCESS_TYPE_LABEL[access.type] : "Unknown"} ·{" "}
          {access.isAdminGrant ? "Granted" : "Order"}{" "}
          <span className="font-mono">{enrollment.orderNo}</span>
        </Text>

        <div className="mt-1.5 flex items-center gap-2">
          {state === "active" && remaining !== null && daysLeft !== null && (
            <Progress
              value={remaining * 100}
              color={progressColor(daysLeft)}
              size={4}
              radius="xl"
              className="w-16! shrink-0! sm:w-24!"
              aria-label="Access time left"
            />
          )}
          <Text size="xs" c="gray.6">
            {period}
          </Text>
        </div>
      </div>

      <Menu position="bottom-end" withinPortal shadow="md" width={180}>
        <Menu.Target>
          <ActionIcon
            variant="subtle"
            color="gray"
            loading={isRevoking}
            aria-label={`Actions for ${access.title}`}
          >
            <DotsThreeVerticalIcon size={18} weight="bold" />
          </ActionIcon>
        </Menu.Target>
        <Menu.Dropdown>
          {access.type && access.productId && (
            <Menu.Item
              leftSection={<ArrowClockwiseIcon size={14} />}
              onClick={() => onExtend(access)}
            >
              {state === "active" ? "Extend access" : "Give access again"}
            </Menu.Item>
          )}
          <Menu.Item
            color="red"
            leftSection={<ProhibitIcon size={14} />}
            onClick={() => onRevoke(access)}
          >
            Revoke access
          </Menu.Item>
        </Menu.Dropdown>
      </Menu>
    </div>
  );
};

// Memoized: the page re-renders when the assign dialog opens or closes.
export default memo(AccessRow);
