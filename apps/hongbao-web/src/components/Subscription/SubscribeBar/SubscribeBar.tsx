import ContentActionButton from "@/components/Subscription/ContentActionButton";
import useContentAction from "@/components/Subscription/useContentAction";
import { Text } from "@mantine/core";
import type { ProductType } from "@repo/shared";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  type: Exclude<ProductType, "all">;
  contentId: string;
  isFree?: boolean;
}

/** Keeps the action in reach on small screens, where the card scrolls away. */
const SubscribeBar: React.FC<Props> = ({ type, contentId, isFree = false }) => {
  const t = useTranslations("Subscription.SubscribeCard");
  const action = useContentAction(type, contentId, isFree);

  return (
    <div className="sticky! bottom-3! z-20! flex! items-center! justify-between! gap-3! rounded-2xl! border! border-gray-200! bg-surface/95! p-3! shadow-[0_-4px_16px_-8px_rgba(0,0,0,0.15)]! backdrop-blur-md! lg:hidden!">
      <Text size="sm" fw={700} lineClamp={2} className="text-gray-800!">
        {t(isFree ? "free_title" : "title")}
      </Text>
      <ContentActionButton
        action={action}
        size="md"
        className="shrink-0! min-w-[140px]!"
      />
    </div>
  );
};

export default SubscribeBar;
