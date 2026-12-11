"use client";

import UserCouponRow from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserCouponRow/UserCouponRow";
import { TUserCoupon } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
import DetailSection from "@/components/DetailSection/DetailSection";
import {
  Badge,
  Button,
  Group,
  Modal,
  MultiSelect,
  Stack,
  Text,
} from "@mantine/core";
import { PlusIcon, TicketIcon } from "@phosphor-icons/react";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserCouponsSection/useContainer";
import { memo } from "react";

interface Props {
  userId: string;
  coupons: TUserCoupon[];
}

/** Coupons given to the user, with actions to give more or take one back. */
const UserCouponsSection: React.FC<Props> = ({ userId, coupons }) => {
  const {
    opened,
    open,
    closeModal,
    selected,
    setSelected,
    options,
    isLoadingCoupons,
    submit,
    isAssigning,
    confirmRemove,
    removingId,
  } = useContainer(userId, coupons);

  return (
    <>
      <DetailSection
        title="Coupons"
        icon={<TicketIcon size={14} />}
        extra={
          <Group gap={6}>
            <Badge size="sm" variant="light" color="gray">
              {coupons.length}
            </Badge>
            <Button
              size="compact-xs"
              variant="light"
              leftSection={<PlusIcon size={12} />}
              onClick={open}
            >
              Give coupon
            </Button>
          </Group>
        }
      >
        {coupons.length ? (
          <div className="flex flex-col divide-y divide-gray-100">
            {coupons.map((c) => (
              <UserCouponRow
                key={c.id}
                coupon={c}
                onRemove={confirmRemove}
                isRemoving={removingId === c.id}
              />
            ))}
          </div>
        ) : (
          <Text size="sm" c="dimmed" className="py-4! text-center!">
            No coupons given yet
          </Text>
        )}
      </DetailSection>

      <Modal opened={opened} onClose={closeModal} title="Give coupons" centered>
        <Stack gap={12}>
          <MultiSelect
            label="Coupons"
            placeholder={isLoadingCoupons ? "Loading…" : "Pick coupons"}
            data={options}
            value={selected}
            onChange={setSelected}
            searchable
            clearable
            nothingFoundMessage="No coupons left to give"
            disabled={isLoadingCoupons}
            comboboxProps={{ withinPortal: true }}
            data-autofocus
          />
          <Group justify="end" gap={8}>
            <Button variant="default" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              onClick={submit}
              loading={isAssigning}
              disabled={!selected.length}
            >
              Give {selected.length || ""} coupon
              {selected.length === 1 ? "" : "s"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
};

// Memoized: the page re-renders when the assign dialog opens or closes.
export default memo(UserCouponsSection);
