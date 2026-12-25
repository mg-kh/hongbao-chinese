"use client";

import { Modal, Text } from "@mantine/core";
import type { PromotionDetail } from "@repo/shared";
import React from "react";
import AssignPlansForm from "@/app/[locale]/(dashboard)/dashboard/promotion/promotions/[promotionId]/components/AssignPlansForm/AssignPlansForm";

interface Props {
  opened: boolean;
  onClose: () => void;
  promotion: PromotionDetail;
}

/** Pick one or many subscription plans to put on this promotion. */
const AssignPlansModal: React.FC<Props> = ({ opened, ...props }) => (
  <Modal
    opened={opened}
    onClose={props.onClose}
    centered
    size="xl"
    title={
      <div>
        <Text fw={700}>Add plans</Text>
        <Text size="xs" c="dimmed">
          to {props.promotion.name}
        </Text>
      </div>
    }
  >
    <AssignPlansForm {...props} />
  </Modal>
);

export default AssignPlansModal;
