"use client";

import ProductTypeIcon from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/ProductTypeIcon/ProductTypeIcon";
import {
  Badge,
  Button,
  Checkbox,
  ScrollArea,
  SegmentedControl,
  Switch,
  Table,
  Text,
  TextInput,
  Tooltip,
} from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { ProductType, type PromotionDetail } from "@repo/shared";
import React from "react";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/AssignProductsForm/useContainer";
import {
  money,
  percentSaved,
  periodLabel,
  PRODUCT_TYPE_LABEL,
} from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

interface Props {
  promotion: PromotionDetail;
  onClose: () => void;
}

const TYPE_OPTIONS = [
  { value: "all", label: "All" },
  { value: ProductType.COURSE, label: "Courses" },
  { value: ProductType.MOCK_TEST, label: "Mock tests" },
  { value: ProductType.FLASHCARD, label: "Flashcards" },
];

/** Mantine unmounts this while closed, so selection starts fresh each open. */
const AssignProductsForm: React.FC<Props> = ({ promotion, onClose }) => {
  const {
    type,
    setType,
    search,
    setSearch,
    hideAssigned,
    setHideAssigned,
    visibleRows,
    isLoading,
    selected,
    toggle,
    allVisibleSelected,
    toggleAllVisible,
    clearSelection,
    conflictCount,
    submit,
    isPending,
  } = useContainer({ promotion, onClose });

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <SegmentedControl
          size="xs"
          data={TYPE_OPTIONS}
          value={type}
          onChange={setType}
        />
        <TextInput
          className="w-full md:w-60"
          size="xs"
          placeholder="Search title or level"
          leftSection={<IconSearch size={14} />}
          value={search}
          onChange={(e) => setSearch(e.currentTarget.value)}
        />
      </div>
      <Switch
        size="xs"
        label="Hide products already in this promotion"
        checked={hideAssigned}
        onChange={(e) => setHideAssigned(e.currentTarget.checked)}
      />

      <ScrollArea.Autosize mah={420} type="auto">
        {isLoading ? (
          <div className="py-10">
            <LoaderComponent />
          </div>
        ) : (
          <Table highlightOnHover verticalSpacing={6} stickyHeader>
            <Table.Thead>
              <Table.Tr>
                <Table.Th className="w-10">
                  <Checkbox
                    size="xs"
                    aria-label="Select all shown"
                    checked={allVisibleSelected}
                    indeterminate={
                      !allVisibleSelected &&
                      visibleRows.some((r) => selected.has(r.id))
                    }
                    onChange={toggleAllVisible}
                  />
                </Table.Th>
                <Table.Th>Product</Table.Th>
                <Table.Th className="text-right!">List price</Table.Th>
                <Table.Th className="text-right!">Promo price</Table.Th>
              </Table.Tr>
            </Table.Thead>
            <Table.Tbody>
              {visibleRows.length === 0 && (
                <Table.Tr>
                  <Table.Td colSpan={4}>
                    <Text size="sm" c="dimmed" ta="center" py="md">
                      Nothing to show
                    </Text>
                  </Table.Td>
                </Table.Tr>
              )}
              {visibleRows.map((r) => {
                const checked = selected.has(r.id);
                const saved = percentSaved(r.price, r.promoPrice);
                return (
                  <Table.Tr
                    key={r.id}
                    onClick={() => toggle(r.id)}
                    className={`cursor-pointer ${checked ? "bg-hongbao-red-50/60" : ""}`}
                  >
                    <Table.Td>
                      <Checkbox
                        size="xs"
                        checked={checked}
                        onChange={() => toggle(r.id)}
                        onClick={(e) => e.stopPropagation()}
                        aria-label={`Select ${r.title}`}
                      />
                    </Table.Td>
                    <Table.Td>
                      <div className="flex min-w-0 items-center gap-2">
                        <ProductTypeIcon type={r.type} size="sm" />
                        <div className="min-w-0">
                          <Text size="sm" fw={500} lineClamp={1}>
                            {r.title}
                          </Text>
                          <div className="flex flex-wrap items-center gap-1">
                            <Text size="xs" c="dimmed">
                              {PRODUCT_TYPE_LABEL[r.type]}
                              {r.category ? ` · ${r.category}` : ""}
                            </Text>
                            {!r.published && (
                              <Badge size="xs" color="gray" variant="light">
                                Draft
                              </Badge>
                            )}
                            {r.inThisPromotion && (
                              <Badge size="xs" color="green" variant="light">
                                In this promotion
                              </Badge>
                            )}
                            {r.otherPromotions.length > 0 && (
                              <Tooltip
                                label={`Also in: ${r.otherPromotions.map((p) => p.name).join(", ")}`}
                              >
                                <Badge size="xs" color="orange" variant="light">
                                  In another promotion
                                </Badge>
                              </Tooltip>
                            )}
                          </div>
                        </div>
                      </div>
                    </Table.Td>
                    <Table.Td className="text-right! whitespace-nowrap">
                      <Text size="sm">
                        {r.price > 0 ? money(r.price) : "Free"}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {periodLabel(r.perTime)}
                      </Text>
                    </Table.Td>
                    <Table.Td className="text-right! whitespace-nowrap">
                      {r.price > 0 ? (
                        <>
                          <Text size="sm" fw={600} c="hongbao-red">
                            {money(r.promoPrice)}
                          </Text>
                          {saved > 0 && (
                            <Text size="xs" c="dimmed">
                              -{saved}%
                            </Text>
                          )}
                        </>
                      ) : (
                        <Text size="xs" c="dimmed">
                          n/a
                        </Text>
                      )}
                    </Table.Td>
                  </Table.Tr>
                );
              })}
            </Table.Tbody>
          </Table>
        )}
      </ScrollArea.Autosize>

      <div className="flex flex-col gap-3 border-t border-gray-200 pt-3 md:flex-row md:items-center md:justify-end">
        <div className="flex flex-wrap items-center justify-end gap-2">
          {conflictCount > 0 && (
            <Text size="xs" c="orange">
              {conflictCount} selected already in another promotion
            </Text>
          )}
          {selected.size > 0 && (
            <Button variant="subtle" size="xs" onClick={clearSelection}>
              Clear
            </Button>
          )}
          <Button variant="default" onClick={onClose}>
            Cancel
          </Button>
          <Button
            onClick={submit}
            loading={isPending}
            disabled={selected.size === 0}
          >
            Add {selected.size || ""} product{selected.size === 1 ? "" : "s"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default AssignProductsForm;
