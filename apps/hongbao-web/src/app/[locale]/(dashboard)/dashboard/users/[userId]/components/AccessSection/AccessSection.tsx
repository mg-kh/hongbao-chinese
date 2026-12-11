"use client";

import AccessRow from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/AccessRow/AccessRow";
import useContainer, {
  TAccessFilter,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/AccessSection/useContainer";
import {
  ACCESS_TYPE_LABEL,
  TAccess,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import DetailSection from "@/components/DetailSection/DetailSection";
import { Button, SegmentedControl, Text } from "@mantine/core";
import { ProductType } from "@repo/shared";
import { GraduationCapIcon, PlusIcon } from "@phosphor-icons/react";
import { memo } from "react";

interface Props {
  userId: string;
  accesses: TAccess[];
  onAssign: () => void;
  onExtend: (access: TAccess) => void;
}

const FILTERS: TAccessFilter[] = [
  "all",
  ProductType.COURSE,
  ProductType.MOCK_TEST,
  ProductType.FLASHCARD,
];

/** Everything the user can open, grouped by product type, with grant actions. */
const AccessSection: React.FC<Props> = ({
  userId,
  accesses,
  onAssign,
  onExtend,
}) => {
  const { filter, setFilter, counts, visible, confirmRevoke, revokingId } =
    useContainer(userId, accesses);

  return (
    <DetailSection title="Access" icon={<GraduationCapIcon size={14} />}>
      {accesses.length ? (
        <>
          <SegmentedControl
            value={filter}
            onChange={(v) => setFilter(v as TAccessFilter)}
            size="xs"
            fullWidth
            className="mb-1!"
            data={FILTERS.map((f) => ({
              value: f,
              label: `${f === "all" ? "All" : ACCESS_TYPE_LABEL[f]} ${counts[f] ?? 0}`,
            }))}
          />
          {visible.length ? (
            <div className="flex flex-col divide-y divide-gray-100">
              {visible.map((a) => (
                <AccessRow
                  key={a.id}
                  access={a}
                  onExtend={onExtend}
                  onRevoke={confirmRevoke}
                  isRevoking={revokingId === a.id}
                />
              ))}
            </div>
          ) : (
            <Text size="sm" c="dimmed" className="py-6! text-center!">
              Nothing of this type yet
            </Text>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center gap-2 py-6 text-center">
          <Text size="sm" c="gray.6" fw={500}>
            No courses, mock tests or flashcards yet
          </Text>
          <Text size="xs" c="dimmed">
            Access appears here when a purchase is approved or you assign it.
          </Text>
          <Button
            size="xs"
            variant="light"
            leftSection={<PlusIcon size={12} />}
            onClick={onAssign}
            className="mt-1!"
          >
            Assign access
          </Button>
        </div>
      )}
    </DetailSection>
  );
};

// Memoized: the page re-renders when the assign dialog opens or closes.
export default memo(AccessSection);
