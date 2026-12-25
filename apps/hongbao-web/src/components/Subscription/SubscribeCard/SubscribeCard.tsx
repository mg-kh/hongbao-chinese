import ContentActionButton from "@/components/Subscription/ContentActionButton";
import useContentAction from "@/components/Subscription/useContentAction";
import { Divider, Text } from "@mantine/core";
import type { ProductType } from "@repo/shared";
import { IconCheck } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  type: Exclude<ProductType, "all">;
  contentId: string;
  /** Free courses open without a subscription. */
  isFree?: boolean;
  /** Optional media on top of the card, e.g. the cover image. */
  media?: React.ReactNode;
  includedItems?: string[];
}

/** Sticky-sidebar card on detail pages: how to get access, and what's inside. */
const SubscribeCard: React.FC<Props> = ({
  type,
  contentId,
  isFree = false,
  media,
  includedItems = [],
}) => {
  const t = useTranslations("Subscription.SubscribeCard");
  const action = useContentAction(type, contentId, isFree);

  return (
    <div className="overflow-hidden! rounded-[24px]! bg-surface! shadow-[0_24px_48px_-24px_rgba(122,20,30,0.35)]! ring-1! ring-gray-200!">
      {media && <div className="p-2!">{media}</div>}

      <div
        className={`flex! flex-col! gap-5! px-5! pb-6! sm:px-6! ${media ? "pt-3!" : "pt-6!"}`}
      >
        <div className="flex! flex-col! gap-1!">
          <Text fw={800} size="xl" className="text-gray-900!">
            {t(isFree ? "free_title" : "title")}
          </Text>
          <Text size="sm" c="gray.6" className="leading-relaxed!">
            {t(isFree ? "free_body" : "body")}
          </Text>
        </div>

        <ContentActionButton action={action} fullWidth />

        {includedItems.length > 0 && (
          <>
            <Divider color="gray.2" />
            <div className="flex! flex-col! gap-3!">
              <Text fw={700} size="sm">
                {t("whats_included")}
              </Text>
              <ul className="flex! flex-col! gap-2.5!">
                {includedItems.map((item) => (
                  <li key={item} className="flex! items-start! gap-2.5!">
                    <span className="mt-0.5! flex! h-5! w-5! shrink-0! items-center! justify-center! rounded-full! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                      <IconCheck size={12} stroke={3} />
                    </span>
                    <Text size="sm" c="gray.7">
                      {item}
                    </Text>
                  </li>
                ))}
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default SubscribeCard;
