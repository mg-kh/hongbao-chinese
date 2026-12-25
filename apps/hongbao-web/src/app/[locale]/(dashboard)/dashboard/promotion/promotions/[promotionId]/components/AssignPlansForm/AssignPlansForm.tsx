"use client";

import { Badge, Button, Checkbox, Table, Text, Tooltip } from "@mantine/core";
import type { PromotionDetail } from "@repo/shared";
import React from "react";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { pluralize } from "@/utils/pluralize";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/AssignPlansForm/useContainer";
import {
  money,
  percentSaved,
} from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/utils/promotion";

interface Props {
  promotion: PromotionDetail;
  onClose: () => void;
}

/** Mantine unmounts this while closed, so selection starts fresh each open. */
const AssignPlansForm: React.FC<Props> = ({ promotion, onClose }) => {
  const { rows, isLoading, selected, toggle, submit, isPending } = useContainer(
    { promotion, onClose },
  );

  if (isLoading) {
    return (
      <div className="py-10">
        <LoaderComponent />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <Table highlightOnHover verticalSpacing={6}>
        <Table.Thead>
          <Table.Tr>
            <Table.Th className="w-10" />
            <Table.Th>Plan</Table.Th>
            <Table.Th className="text-right!">Price</Table.Th>
            <Table.Th className="text-right!">Promo price</Table.Th>
          </Table.Tr>
        </Table.Thead>
        <Table.Tbody>
          {rows.length === 0 && (
            <Table.Tr>
              <Table.Td colSpan={4}>
                <Text size="sm" c="dimmed" ta="center" py="md">
                  {promotion.items.length
                    ? "Every plan is already in this promotion"
                    : "Create a subscription plan first"}
                </Text>
              </Table.Td>
            </Table.Tr>
          )}
          {rows.map((r) => {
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
                    aria-label={`Select ${r.name}`}
                  />
                </Table.Td>
                <Table.Td>
                  <Text size="sm" fw={500} lineClamp={1}>
                    {r.name}
                  </Text>
                  <div className="flex flex-wrap items-center gap-1">
                    <Text size="xs" c="dimmed">
                      {pluralize(r.months, "month")}
                    </Text>
                    {!r.isActive && (
                      <Badge size="xs" color="gray" variant="light">
                        Off
                      </Badge>
                    )}
                    {r.promotions.length > 0 && (
                      <Tooltip
                        label={`Also in: ${r.promotions.map((p) => p.name).join(", ")}`}
                      >
                        <Badge size="xs" color="orange" variant="light">
                          In another promotion
                        </Badge>
                      </Tooltip>
                    )}
                  </div>
                </Table.Td>
                <Table.Td className="text-right! whitespace-nowrap">
                  <Text size="sm">{money(r.price)}</Text>
                </Table.Td>
                <Table.Td className="text-right! whitespace-nowrap">
                  <Text size="sm" fw={600} c="hongbao-red">
                    {money(r.promoPrice)}
                  </Text>
                  {saved > 0 && (
                    <Text size="xs" c="dimmed">
                      -{saved}%
                    </Text>
                  )}
                </Table.Td>
              </Table.Tr>
            );
          })}
        </Table.Tbody>
      </Table>

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-gray-200 pt-3">
        <Button variant="default" onClick={onClose}>
          Cancel
        </Button>
        <Button
          onClick={submit}
          loading={isPending}
          disabled={selected.size === 0}
        >
          Add {selected.size || ""} plan{selected.size === 1 ? "" : "s"}
        </Button>
      </div>
    </div>
  );
};

export default AssignPlansForm;
