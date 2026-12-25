"use client";

import UserPromoCodeRow from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserPromoCodeRow/UserPromoCodeRow";
import { TUserPromoCode } from "@/app/[locale]/(dashboard)/dashboard/users/types/user.type";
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
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserPromoCodesSection/useContainer";
import { memo } from "react";

interface Props {
  userId: string;
  promoCodes: TUserPromoCode[];
}

/** Promo codes given to the user, with actions to give more or take one back. */
const UserPromoCodesSection: React.FC<Props> = ({ userId, promoCodes }) => {
  const {
    opened,
    open,
    closeModal,
    selected,
    setSelected,
    options,
    isLoadingPromoCodes,
    submit,
    isAssigning,
    confirmRemove,
    removingId,
  } = useContainer(userId, promoCodes);

  return (
    <>
      <DetailSection
        title="Promo Codes"
        icon={<TicketIcon size={14} />}
        extra={
          <Group gap={6}>
            <Badge size="sm" variant="light" color="gray">
              {promoCodes.length}
            </Badge>
            <Button
              size="compact-xs"
              variant="light"
              leftSection={<PlusIcon size={12} />}
              onClick={open}
            >
              Give promoCode
            </Button>
          </Group>
        }
      >
        {promoCodes.length ? (
          <div className="flex flex-col divide-y divide-gray-100">
            {promoCodes.map((c) => (
              <UserPromoCodeRow
                key={c.id}
                promoCode={c}
                onRemove={confirmRemove}
                isRemoving={removingId === c.id}
              />
            ))}
          </div>
        ) : (
          <Text size="sm" c="dimmed" className="py-4! text-center!">
            No promoCodes given yet
          </Text>
        )}
      </DetailSection>

      <Modal
        opened={opened}
        onClose={closeModal}
        title="Give promo codes"
        centered
      >
        <Stack gap={12}>
          <MultiSelect
            label="Promo Codes"
            placeholder={isLoadingPromoCodes ? "Loading…" : "Pick promo codes"}
            data={options}
            value={selected}
            onChange={setSelected}
            searchable
            clearable
            nothingFoundMessage="No promo codes left to give"
            disabled={isLoadingPromoCodes}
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
              Give {selected.length || ""} promoCode
              {selected.length === 1 ? "" : "s"}
            </Button>
          </Group>
        </Stack>
      </Modal>
    </>
  );
};

// Memoized: the page re-renders when the assign dialog opens or closes.
export default memo(UserPromoCodesSection);
