"use client";

import ProductTypeIcon from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/ProductTypeIcon/ProductTypeIcon";
import useContainer, {
  TAssignPreset,
  TProductOption,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/AssignAccessModal/useContainer";
import {
  ACCESS_TYPE_LABEL,
  TAccess,
  TGrantableType,
} from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/utils/access";
import { formatBlogDate } from "@/utils/formatBlogDate";
import {
  Badge,
  Button,
  Group,
  Modal,
  Select,
  SelectProps,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { MAX_ADMIN_GRANT_MONTHS, ProductType } from "@repo/shared";
import { pluralize } from "@/utils/pluralize";
import { useMemo } from "react";
import {
  ArrowRightIcon,
  CalendarCheckIcon,
  InfoIcon,
} from "@phosphor-icons/react";

interface Props {
  userId: string;
  userName: string;
  opened: boolean;
  onClose: () => void;
  preset: TAssignPreset | null;
  accesses: TAccess[];
}

const TYPES: TGrantableType[] = [
  ProductType.COURSE,
  ProductType.MOCK_TEST,
  ProductType.FLASHCARD,
];

const ProductOption = ({
  label,
  option,
}: {
  label: string;
  option: TProductOption | undefined;
}) => (
  <div className="flex w-full items-center justify-between gap-2">
    <span className="truncate">{label}</span>
    <span className="flex shrink-0 gap-1">
      {option && !option.published && (
        <Badge size="xs" variant="light" color="gray">
          Draft
        </Badge>
      )}
      {option?.access?.state === "active" && (
        <Badge size="xs" variant="light" color="green">
          Has access
        </Badge>
      )}
    </span>
  </div>
);

const MONTH_OPTIONS = Array.from(
  { length: MAX_ADMIN_GRANT_MONTHS },
  (_, i) => ({ value: String(i + 1), label: pluralize(i + 1, "month") }),
);

type FormProps = Omit<Props, "opened">;

/**
 * The dialog body. Mantine unmounts it while the dialog is closed, so its
 * product query only runs once the dialog opens and its state starts fresh.
 */
const AssignAccessForm: React.FC<FormProps> = ({
  userId,
  userName,
  onClose,
  preset,
  accesses,
}) => {
  const {
    type,
    handleTypeChange,
    productId,
    handleProductChange,
    options,
    isLoadingProducts,
    selected,
    months,
    setMonths,
    hasMonths,
    courseDefaultLabel,
    preview,
    canSubmit,
    submit,
    isPending,
  } = useContainer({ userId, preset, accesses, onClose });

  // One lookup map instead of a search per rendered option.
  const renderOption = useMemo<SelectProps["renderOption"]>(() => {
    const byId = new Map(options.map((o) => [o.value, o]));
    const render: SelectProps["renderOption"] = ({ option }) => (
      <ProductOption label={option.label} option={byId.get(option.value)} />
    );
    return render;
  }, [options]);

  return (
    <Stack gap={18}>
      {/* ---------- 1. product type ---------- */}
      <div className="grid grid-cols-3 gap-2">
        {TYPES.map((t) => {
          const active = t === type;
          return (
            <UnstyledButton
              key={t}
              onClick={() => handleTypeChange(t)}
              aria-pressed={active}
              className={`flex! flex-col! items-center! gap-1.5! rounded-xl! border! px-2! py-3! transition-colors! ${
                active
                  ? "border-hongbao-red-400! bg-hongbao-red-50/60!"
                  : "border-gray-200! hover:bg-gray-50!"
              }`}
            >
              <ProductTypeIcon type={t} />
              <Text size="sm" fw={600} c={active ? "gray.9" : "gray.6"}>
                {ACCESS_TYPE_LABEL[t]}
              </Text>
            </UnstyledButton>
          );
        })}
      </div>

      {/* ---------- 2. product ---------- */}
      <Select
        label={ACCESS_TYPE_LABEL[type]}
        placeholder={
          isLoadingProducts
            ? "Loading…"
            : `Search ${ACCESS_TYPE_LABEL[type].toLowerCase()}s`
        }
        data={options}
        value={productId}
        onChange={handleProductChange}
        renderOption={renderOption}
        searchable
        nothingFoundMessage="Nothing found"
        disabled={isLoadingProducts}
        comboboxProps={{ withinPortal: true }}
        maxDropdownHeight={260}
      />

      {/* ---------- 3. duration ---------- */}
      {hasMonths && (
        <Select
          label="Access period"
          data={MONTH_OPTIONS}
          value={String(months)}
          onChange={(v) => v && setMonths(Number(v))}
          allowDeselect={false}
          comboboxProps={{ withinPortal: true }}
          maxDropdownHeight={260}
          description={
            type === ProductType.COURSE && selected
              ? `Course default: ${courseDefaultLabel}`
              : undefined
          }
          inputWrapperOrder={["label", "input", "description"]}
        />
      )}

      {type === ProductType.FLASHCARD && (
        <div className="flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2.5">
          <InfoIcon size={16} className="mt-0.5 shrink-0 text-gray-500" />
          <Text size="xs" c="gray.6">
            Flashcards give lifetime access.
          </Text>
        </div>
      )}

      {/* ---------- 4. result preview ---------- */}
      {preview && (
        <div
          className={`flex items-start gap-3 rounded-xl border px-3 py-3 ${
            preview.kind === "noop"
              ? "border-gray-200 bg-gray-50"
              : "border-green-200 bg-green-50/60"
          }`}
        >
          <CalendarCheckIcon
            size={20}
            weight="duotone"
            className={`mt-0.5 shrink-0 ${
              preview.kind === "noop"
                ? "text-gray-400"
                : "text-green-600 dark:text-night-green"
            }`}
          />
          <div className="min-w-0">
            {preview.kind === "noop" && (
              <Text size="sm" c="gray.7">
                {userName} already has lifetime access to {selected?.label}.
                Nothing to add.
              </Text>
            )}
            {preview.kind === "lifetime" && (
              <Text size="sm" c="gray.8">
                <b>Lifetime access</b> to {selected?.label}
                {preview.extends ? ", replacing the current end date" : ""}.
              </Text>
            )}
            {preview.kind === "timed" && (
              <>
                <Text size="sm" c="gray.8">
                  {preview.extends ? "Extends access to " : "Access to "}
                  <b>{selected?.label}</b>
                </Text>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
                  <span>
                    {preview.extends && preview.currentEnd
                      ? formatBlogDate(preview.currentEnd.toISOString())
                      : "Today"}
                  </span>
                  <ArrowRightIcon size={12} />
                  <span className="font-semibold text-gray-800">
                    {formatBlogDate(preview.end.toISOString())}
                  </span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <Group justify="end" gap={8}>
        <Button variant="default" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={submit} loading={isPending} disabled={!canSubmit}>
          {preview?.kind === "timed" && preview.extends
            ? "Extend access"
            : "Assign access"}
        </Button>
      </Group>
    </Stack>
  );
};

/** Give a user a course, mock test (for chosen months) or flashcard directly. */
const AssignAccessModal: React.FC<Props> = ({ opened, ...props }) => (
  <Modal
    opened={opened}
    onClose={props.onClose}
    centered
    size="lg"
    title={
      <div>
        <Text fw={700} c="gray.9">
          Assign access
        </Text>
        <Text size="xs" c="gray.5">
          Give {props.userName} access without a purchase
        </Text>
      </div>
    }
  >
    <AssignAccessForm {...props} />
  </Modal>
);

export default AssignAccessModal;
