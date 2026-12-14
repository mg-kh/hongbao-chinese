import { TUserPromoCode } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import { currencyFormatter } from "@/utils/currencyFormatter";
import { formatBlogDate } from "@/utils/formatBlogDate";
import { ActionIcon, Badge, Text, Tooltip } from "@mantine/core";
import { TrashIcon } from "@phosphor-icons/react";
import { memo } from "react";

interface Props {
  promoCode: TUserPromoCode;
  onRemove: (promoCode: TUserPromoCode) => void;
  isRemoving: boolean;
}

const statusOf = (c: TUserPromoCode) => {
  if (!c.isActive) return { label: "Inactive", color: "gray" };
  if (c.expiresAt && new Date(c.expiresAt) < new Date())
    return { label: "Expired", color: "gray" };
  if (c.perUserLimit != null && c.usedCount >= c.perUserLimit)
    return { label: "Used", color: "blue" };
  return { label: "Available", color: "green" };
};

/** One promo code held by the user: code, discount, usage and a remove action. */
const UserPromoCodeRow: React.FC<Props> = ({
  promoCode,
  onRemove,
  isRemoving,
}) => {
  const status = statusOf(promoCode);
  const discount =
    promoCode.discountType === "PERCENTAGE"
      ? `${promoCode.discountValue}% off`
      : `${currencyFormatter({ value: promoCode.discountValue })} off`;

  return (
    <div className="flex items-center justify-between gap-2 py-2.5">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <Text size="sm" fw={700} c="gray.8" ff="monospace">
            {promoCode.code}
          </Text>
          <Badge size="xs" variant="light" color={status.color}>
            {status.label}
          </Badge>
        </div>
        <Text size="xs" c="gray.5" lineClamp={1}>
          {discount} · Used {promoCode.usedCount}
          {promoCode.perUserLimit != null
            ? `/${promoCode.perUserLimit}`
            : ""} ·{" "}
          {promoCode.expiresAt
            ? `Expires ${formatBlogDate(promoCode.expiresAt)}`
            : "No expiry"}
        </Text>
        <Text size="xs" c="gray.4">
          Given {formatBlogDate(promoCode.assignedAt)}
        </Text>
      </div>
      <Tooltip label="Remove from user" withArrow>
        <ActionIcon
          variant="subtle"
          color="red"
          loading={isRemoving}
          onClick={() => onRemove(promoCode)}
          aria-label={`Remove promo code ${promoCode.code}`}
        >
          <TrashIcon size={16} />
        </ActionIcon>
      </Tooltip>
    </div>
  );
};

// Memoized: the page re-renders when the assign dialog opens or closes.
export default memo(UserPromoCodeRow);
