import DetailPurchaseCard from "@/components/DetailPurchaseCard/DetailPurchaseCard";
import { TCourseDetail } from "@/hooks/global-data-fetching/useCourseDetail";
import { Image } from "@mantine/core";
import React from "react";

interface Props {
  courseDetail?: TCourseDetail;
  inCart: boolean;
  onBuyNow: () => void;
  onToggleCart: () => void;
}

const PurchaseCard: React.FC<Props> = ({
  courseDetail,
  inCart,
  onBuyNow,
  onToggleCart,
}) => (
  <DetailPurchaseCard
    media={
      courseDetail?.imageUrl ? (
        <Image
          src={courseDetail.imageUrl}
          alt={courseDetail.title}
          fit="cover"
          className="aspect-video! w-full! rounded-[18px]!"
        />
      ) : undefined
    }
    price={courseDetail?.price || 0}
    perTime={courseDetail?.perTime || 2}
    isFree={courseDetail?.isFree || false}
    discount={courseDetail?.discount || 0}
    promotion={courseDetail?.promotion}
    includedItems={courseDetail?.includedAssets ?? []}
    inCart={inCart}
    onBuyNow={onBuyNow}
    onToggleCart={onToggleCart}
  />
);

export default PurchaseCard;
