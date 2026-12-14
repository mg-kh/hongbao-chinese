"use client";

import { Modal, Text } from "@mantine/core";
import type { PromotionDetail } from "@repo/shared";
import React from "react";
import AssignProductsForm from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/AssignProductsForm/AssignProductsForm";

interface Props {
  opened: boolean;
  onClose: () => void;
  promotion: PromotionDetail;
}

/** Pick one or many courses / mock tests / flashcards to put on this promotion. */
const AssignProductsModal: React.FC<Props> = ({ opened, ...props }) => (
  <Modal
    opened={opened}
    onClose={props.onClose}
    centered
    size="xl"
    title={
      <div>
        <Text fw={700}>Add products</Text>
        <Text size="xs" c="dimmed">
          to {props.promotion.name}
        </Text>
      </div>
    }
  >
    <AssignProductsForm {...props} />
  </Modal>
);

export default AssignProductsModal;
