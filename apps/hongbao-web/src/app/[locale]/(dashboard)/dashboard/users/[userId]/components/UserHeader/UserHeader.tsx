import { ROLE_COLOR } from "@/app/[locale]/(dashboard)/dashboard/users/constants/user.constants";
import { TDashboardUserDetail } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { isSubscriptionActive } from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/subscription";
import { Avatar, Badge, Button, Paper, Text } from "@mantine/core";
import {
  CrownIcon,
  PlusIcon,
  ReceiptIcon,
  TicketIcon,
  WalletIcon,
} from "@phosphor-icons/react";
import { memo } from "react";

interface Props {
  user: TDashboardUserDetail;
  joinedAt: string;
  joinedAgo: string;
  stats: {
    totalSpent: string;
    approvedOrders: number;
    pendingOrders: number;
  };
  onGrant: () => void;
}

const Stat = ({
  icon,
  label,
  value,
  hint,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  hint?: string;
}) => (
  <div className="flex min-w-0 items-center gap-2.5 px-4 py-3">
    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gray-100 text-gray-500">
      {icon}
    </div>
    <div className="min-w-0">
      <Text size="10px" fw={700} c="gray.5" tt="uppercase">
        {label}
      </Text>
      <Text size="sm" fw={700} c="gray.9" lineClamp={1}>
        {value}
        {hint && (
          <Text span size="xs" fw={500} c="gray.5">
            {" "}
            {hint}
          </Text>
        )}
      </Text>
    </div>
  </div>
);

/** Who the user is, a few key numbers, and the main "grant subscription" action. */
const UserHeader: React.FC<Props> = ({
  user,
  joinedAt,
  joinedAgo,
  stats,
  onGrant,
}) => (
  <Paper
    withBorder
    bdrs={12}
    p={0}
    className="overflow-hidden! border-gray-200! bg-surface!"
  >
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar
          src={user.imageUrl}
          name={user.name}
          color="initials"
          radius="xl"
          size={56}
        />
        <div className="flex min-w-0 flex-col gap-0.5">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <Text size="lg" fw={700} c="gray.9" lineClamp={1}>
              {user.name}
            </Text>
            <Badge size="sm" variant="light" color={ROLE_COLOR[user.role]}>
              {user.role}
            </Badge>
          </div>
          <Text size="sm" c="gray.6" className="break-all!">
            {user.email}
          </Text>
          <Text size="xs" c="gray.5">
            Joined {joinedAt} · {joinedAgo}
          </Text>
        </div>
      </div>
      <Button leftSection={<PlusIcon size={14} />} onClick={onGrant}>
        Grant subscription
      </Button>
    </div>

    <div className="grid grid-cols-2 divide-gray-100 border-t border-gray-100 md:grid-cols-4 md:divide-x [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-gray-100 md:[&>*:nth-child(-n+2)]:border-b-0">
      <Stat
        icon={<CrownIcon size={16} />}
        label="Subscription"
        value={
          isSubscriptionActive(user.subscription)
            ? "Active"
            : user.subscription
              ? "Expired"
              : "None"
        }
      />
      <Stat
        icon={<WalletIcon size={16} />}
        label="Total spent"
        value={stats.totalSpent}
      />
      <Stat
        icon={<ReceiptIcon size={16} />}
        label="Orders"
        value={stats.approvedOrders}
        hint={
          stats.pendingOrders ? `+${stats.pendingOrders} pending` : undefined
        }
      />
      <Stat
        icon={<TicketIcon size={16} />}
        label="Promo Codes"
        value={user.promoCodes.length}
        hint={`${user.redeemedCount} used`}
      />
    </div>
  </Paper>
);

// Memoized: the page re-renders when the grant dialog opens or closes.
export default memo(UserHeader);
