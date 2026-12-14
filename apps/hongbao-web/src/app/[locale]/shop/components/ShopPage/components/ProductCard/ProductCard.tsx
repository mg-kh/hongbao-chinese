"use client";

import { Link } from "@/i18n/navigation";
import PriceText from "@/components/MiscellaneousComponents/PriceText/PriceText";
import { getUnitPrice } from "@/app/[locale]/shop/utils/productPricing";
import { Image, Text } from "@mantine/core";
import useContainer from "@/app/[locale]/shop/components/ShopPage/components/ProductCard/useContainer";
import {
  CourseTypeIcon,
  FlashcardTypeIcon,
  MockTestTypeIcon,
} from "@/components/icons/productTypeIcons";
import { ClockCountdownIcon, ImageIcon } from "@phosphor-icons/react";
import {
  IconCheck,
  IconCircleCheck,
  IconHourglass,
  IconShoppingBagPlus,
  IconStarFilled,
} from "@tabler/icons-react";
import dayjs from "dayjs";
import { useTranslations } from "next-intl";
import {
  SHOP_TYPE_META,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import { formatCompact } from "@/app/[locale]/shop/utils/productSignals";

const typeAccent: Record<
  ShopProductType,
  { gradient: string; icon: React.ReactNode }
> = {
  course: {
    gradient: "from-hongbao-red-500! to-hongbao-maroon-600!",
    icon: <CourseTypeIcon size={12} weight="fill" />,
  },
  "mock-test": {
    gradient: "from-hongbao-gold-500! to-hongbao-orange-600!",
    icon: <MockTestTypeIcon size={12} weight="fill" />,
  },
  flashcard: {
    gradient: "from-hongbao-orange-500! to-hongbao-red-600!",
    icon: <FlashcardTypeIcon size={12} weight="fill" />,
  },
};

interface Props {
  product: TShopProduct;
  /** Upcoming flash sale: its unit price and when it starts (ISO; shown as day + month). */
  teaser?: { price: number; startsAt: string };
}

const ProductCard: React.FC<Props> = ({ product, teaser }) => {
  const t = useTranslations("Shop.ProductCard");
  const tTypes = useTranslations("Shop.Types");
  const accent = typeAccent[product.type];
  const { inCart, lock, toggle, hasDiscount, savings, rating, sold } =
    useContainer(product);

  const media = (
    <div
      className={`relative! aspect-[4/3]! w-full! bg-gradient-to-br! ${accent.gradient}`}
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

      <span className="absolute! left-2! top-2! inline-flex! items-center! gap-1! rounded-md! bg-surface/95! px-1.5! py-0.5! text-[10px]! font-bold! text-gray-700!">
        {accent.icon}
        {tTypes(SHOP_TYPE_META[product.type].labelKey)}
      </span>

      {product.isFree ? (
        <span className="absolute! right-0! top-2! rounded-l-md! bg-gray-900! px-2! py-0.5! text-[11px]! font-extrabold! text-gray-50!">
          {t("free")}
        </span>
      ) : (
        hasDiscount && (
          <span className="absolute! right-0! top-2! rounded-l-md! bg-hongbao-gold-500! px-2! py-0.5! text-[11px]! font-extrabold! text-white!">
            -{product.discount}%
          </span>
        )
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

      {product.level && (
        <span className="w-fit! rounded! bg-hongbao-red-50! px-1.5! py-0.5! text-[10px]! font-bold! text-hongbao-red-700! dark:bg-night-red/15! dark:text-night-red! dark:ring-1! dark:ring-night-red/35!">
          {product.level}
        </span>
      )}

      <PriceText
        size="sm"
        data={{
          price: getUnitPrice(product),
          originalPrice: product.price,
          perTime: 1,
          isFree: !!product.isFree,
          lifetime: product.lifetime,
        }}
      />

      {savings.amount > 0 && !teaser && (
        <span className="w-fit! rounded! bg-hongbao-gold-50! px-1.5! py-0.5! text-[10px]! font-bold! text-hongbao-orange-700! dark:bg-hongbao-gold-500/15! dark:text-hongbao-gold-400!">
          {t("save", { amount: savings.amount.toLocaleString("en-US") })}
        </span>
      )}

      {/* Upcoming flash sale price, boxed and never truncated so the
          date stays readable on narrow cards. */}
      {teaser && (
        <span className="flex! items-start! gap-1! rounded-md! bg-hongbao-gold-50! px-2! py-1! text-[11px]! font-bold! leading-snug! text-hongbao-gold-700! ring-1! ring-hongbao-gold-200! dark:bg-hongbao-gold-500/15! dark:text-hongbao-gold-400! dark:ring-hongbao-gold-500/30!">
          <ClockCountdownIcon
            size={13}
            weight="bold"
            className="mt-px! shrink-0!"
          />
          <span className="flex! flex-col!">
            <span>
              {t("teaser_price", {
                price: teaser.price.toLocaleString("en-US"),
              })}
            </span>
            <span className="font-semibold! opacity-80!">
              {t("teaser_starts", {
                date: dayjs(teaser.startsAt).format("DD MMM"),
              })}
            </span>
          </span>
        </span>
      )}

      <div className="mt-0.5! flex! items-center! gap-1! text-[11px]! text-gray-500!">
        <IconStarFilled size={11} className="text-hongbao-gold-500!" />
        <span className="font-semibold!">{rating.toFixed(1)}</span>
        <span className="text-gray-300!">|</span>
        <span>{t("sold", { count: formatCompact(sold) })}</span>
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

      <div className="p-3! pt-0!">
        <button
          type="button"
          onClick={toggle}
          disabled={!!lock}
          aria-label={
            inCart
              ? t("remove_aria", { title: product.title })
              : t("add_aria", { title: product.title })
          }
          className={`flex! w-full! items-center! justify-center! gap-1.5! rounded-lg! py-2! text-xs! font-bold! cursor-pointer! transition-colors! duration-200! disabled:cursor-not-allowed! ${
            lock
              ? "bg-gray-100! text-gray-500!"
              : inCart
                ? "bg-hongbao-red-50! text-hongbao-red-700! dark:text-night-red! hover:bg-hongbao-red-100!"
                : "bg-hongbao-red-500! text-white! hover:bg-hongbao-red-600!"
          }`}
        >
          {lock === "owned" ? (
            <>
              <IconCircleCheck size={14} /> {t("owned")}
            </>
          ) : lock === "pending" ? (
            <>
              <IconHourglass size={14} /> {t("awaiting_approval")}
            </>
          ) : inCart ? (
            <>
              <IconCheck size={14} stroke={3} /> {t("in_cart")}
            </>
          ) : (
            <>
              <IconShoppingBagPlus size={14} /> {t("add_to_cart")}
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default ProductCard;
