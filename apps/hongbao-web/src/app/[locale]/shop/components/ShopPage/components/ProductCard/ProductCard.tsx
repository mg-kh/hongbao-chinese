"use client";

import ContentActionButton from "@/components/Subscription/ContentActionButton";
import useContentAction from "@/components/Subscription/useContentAction";
import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import { Link } from "@/i18n/navigation";
import { Image, Text } from "@mantine/core";
import {
  CourseTypeIcon,
  FlashcardTypeIcon,
  MockTestTypeIcon,
} from "@/components/icons/productTypeIcons";
import { ImageIcon } from "@phosphor-icons/react";
import { IconStarFilled } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import {
  SHOP_TYPE_META,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import { productRating } from "@/app/[locale]/shop/utils/productSignals";

const typeAccent: Record<
  ShopProductType,
  { gradient: string; icon: React.ReactNode }
> = {
  course: {
    gradient: PRODUCT_TYPE_COLORS.course.gradient,
    icon: <CourseTypeIcon size={12} weight="fill" />,
  },
  "mock-test": {
    gradient: PRODUCT_TYPE_COLORS["mock-test"].gradient,
    icon: <MockTestTypeIcon size={12} weight="fill" />,
  },
  flashcard: {
    gradient: PRODUCT_TYPE_COLORS.flashcard.gradient,
    icon: <FlashcardTypeIcon size={12} weight="fill" />,
  },
};

interface Props {
  product: TShopProduct;
}

const ProductCard: React.FC<Props> = ({ product }) => {
  const t = useTranslations("Shop.ProductCard");
  const tTypes = useTranslations("Shop.Types");
  const accent = typeAccent[product.type];
  const action = useContentAction(product.type, product.id, !!product.isFree);
  // Without access the card only links to the detail page, which sells plans.
  const canOpen = action.labelKey === "enroll" || action.labelKey === "start";
  const media = (
    <div
      className={`relative! aspect-video! w-full! bg-gradient-to-br! ${accent.gradient}`}
    >
      {product.imageUrl ? (
        <Image
          src={product.imageUrl}
          alt={product.title}
          loading="lazy"
          fit="cover"
          className="absolute! inset-0! h-full! w-full!"
        />
      ) : (
        <>
          <div className="absolute! inset-0! bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.28)_1px,transparent_0)]! bg-[length:16px_16px]!" />
          <div className="absolute! inset-0! flex! items-center! justify-center!">
            <ImageIcon size={34} weight="light" className="text-white/50!" />
          </div>
        </>
      )}

      <span
        className={`absolute! left-2! top-2! inline-flex! items-center! gap-1! rounded-md! px-1.5! py-0.5! text-[10px]! font-bold! shadow-sm! ${PRODUCT_TYPE_COLORS[product.type].solid}`}
      >
        {accent.icon}
        {tTypes(SHOP_TYPE_META[product.type].labelKey)}
      </span>

      {product.isFree && (
        <span className="absolute! right-0! top-2! rounded-l-md! bg-gray-900! px-2! py-0.5! text-[11px]! font-extrabold! text-gray-50!">
          {t("free")}
        </span>
      )}
    </div>
  );

  const body = (
    <div className="flex! flex-col! gap-1.5! p-3!">
      <Text
        size="sm"
        fw={500}
        lineClamp={2}
        className="min-h-[2.5em]! leading-snug! text-gray-800!"
      >
        {product.title}
      </Text>

      <div className="mt-0.5! flex! items-center! gap-1! text-[11px]! text-gray-500!">
        <IconStarFilled size={11} className="text-hongbao-gold-500!" />
        <span className="font-semibold!">
          {productRating(product.id).toFixed(1)}
        </span>
        {!!product.testCount && (
          <>
            <span className="text-gray-300!">|</span>
            <span>{t("tests", { count: product.testCount })}</span>
          </>
        )}
        {product.cardCount !== undefined && (
          <>
            <span className="text-gray-300!">|</span>
            <span>{t("cards", { count: product.cardCount })}</span>
          </>
        )}
      </div>
    </div>
  );

  return (
    <div className="group! flex! h-full! flex-col! overflow-hidden! rounded-xl! bg-surface! ring-1! ring-gray-200! transition-all! duration-200! ease-out! hover:-translate-y-0.5! hover:shadow-lg! hover:ring-hongbao-red-200!">
      {product.detailHref ? (
        <Link
          href={product.detailHref}
          className="block! flex-1! no-underline!"
          aria-label={product.title}
        >
          {media}
          {body}
        </Link>
      ) : (
        <div className="flex-1!">
          {media}
          {body}
        </div>
      )}
      {canOpen && (
        <div className="px-3! pb-3!">
          <ContentActionButton action={action} size="xs" fullWidth />
        </div>
      )}
    </div>
  );
};

export default ProductCard;
