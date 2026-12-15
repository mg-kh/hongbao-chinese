"use client";

import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import { getUnitPrice } from "@/app/[locale]/shop/utils/productPricing";
import { currencyFormatter } from "@/utils/currencyFormatter";
import {
  Box,
  Button,
  Group,
  Image,
  Stack,
  Text,
  TextInput,
  UnstyledButton,
} from "@mantine/core";
import { ImageIcon } from "@phosphor-icons/react";
import { IconTag, IconTrash, IconX } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import {
  SHOP_TYPE_META,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import MonthStepper from "@/app/[locale]/shop/cart/components/MonthStepper/MonthStepper";
import useContainer from "@/app/[locale]/shop/cart/components/CartLine/useContainer";

const gradientByType: Record<ShopProductType, string> = {
  course: PRODUCT_TYPE_COLORS.course.gradient,
  "mock-test": PRODUCT_TYPE_COLORS["mock-test"].gradient,
  flashcard: PRODUCT_TYPE_COLORS.flashcard.gradient,
};

const money = (value: number) =>
  currencyFormatter({ value, currencySample: "MMK" });

interface Props {
  product: TShopProduct;
  months: number;
  onRemove: (id: string) => void;
  onMonthsChange: (id: string, months: number) => void;
}

const CartLine: React.FC<Props> = ({
  product,
  months,
  onRemove,
  onMonthsChange,
}) => {
  const t = useTranslations("Cart.CartLine");
  const tTypes = useTranslations("Shop.Types");
  const {
    lifetimeLock,
    itemPromo,
    promoOpen,
    togglePromo,
    code,
    setCode,
    error,
    apply,
    remove,
    isApplyingPromo,
    isRemovingPromo,
  } = useContainer(product.id);

  const span = Math.max(1, months);
  const perMonth = product.isFree ? 0 : getUnitPrice(product);
  const lineTotal = perMonth * span - (itemPromo?.discount ?? 0);
  const hasDiscount = !product.isFree && perMonth < product.price;

  return (
    <div className="flex! gap-3! py-4! sm:gap-4!">
      <Box
        className={`relative! h-20! w-20! shrink-0! overflow-hidden! rounded-xl! bg-gradient-to-br! sm:h-24! sm:w-24! ${gradientByType[product.type]}`}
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
          <Box className="absolute! inset-0! flex! items-center! justify-center!">
            <ImageIcon size={24} weight="light" className="text-white/60!" />
          </Box>
        )}
      </Box>

      <div className="flex! min-w-0! flex-1! flex-col!">
        <div className="flex! items-start! justify-between! gap-2!">
          <Text fw={600} size="sm" lineClamp={2} className="text-gray-900!">
            {product.title}
          </Text>
          <UnstyledButton
            onClick={() => onRemove(product.id)}
            aria-label={t("remove_aria", { title: product.title })}
            className="flex! h-8! w-8! shrink-0! items-center! justify-center! rounded-full! text-gray-400! transition-colors! duration-200! hover:bg-red-50! hover:text-red-600! dark:hover:text-night-red!"
          >
            <IconTrash size={16} />
          </UnstyledButton>
        </div>

        <div className="mt-1! flex! flex-wrap! items-center! gap-1.5!">
          <span className="rounded! bg-gray-100! px-1.5! py-0.5! text-[10px]! font-bold! text-gray-600!">
            {tTypes(SHOP_TYPE_META[product.type].labelKey)}
          </span>
          {lifetimeLock && (
            <span className="rounded! bg-hongbao-gold-50! px-1.5! py-0.5! text-[10px]! font-bold! text-hongbao-gold-700!">
              {t(lifetimeLock === "owned" ? "owned" : "awaiting_approval")}
            </span>
          )}
          {product.level && (
            <span className="rounded! bg-hongbao-red-50! px-1.5! py-0.5! text-[10px]! font-bold! text-hongbao-red-700! dark:text-night-red!">
              {product.level}
            </span>
          )}
        </div>

        {!product.isFree && !product.lifetime && (
          <Text size="11px" c="gray.5" className="mt-1.5!">
            {money(perMonth)}{" "}
            <span className="text-gray-400!">{t("per_month")}</span>
          </Text>
        )}

        <div className="mt-auto! flex! items-end! justify-between! gap-3! pt-3!">
          {product.isFree ? (
            <span className="rounded-md! bg-gray-900! px-2! py-1! text-[11px]! font-extrabold! text-gray-50!">
              {t("free_badge")}
            </span>
          ) : product.lifetime ? (
            <span className="rounded-md! bg-gray-100! px-2! py-1! text-[11px]! font-bold! text-gray-600!">
              {t("lifetime_access")}
            </span>
          ) : (
            <MonthStepper
              value={span}
              onChange={(m) => onMonthsChange(product.id, m)}
            />
          )}

          <Stack gap={0} align="end">
            {hasDiscount && (
              <Text size="11px" c="gray.5" td="line-through" fw={500}>
                {money(product.price * span)}
              </Text>
            )}
            <Text fw={800} c="hongbao-red" className="text-[15px]!">
              {product.isFree ? t("free") : money(Math.max(lineTotal, 0))}
            </Text>
          </Stack>
        </div>

        {!product.isFree && (
          <Box className="mt-3! border-t! border-gray-100! pt-3!">
            {itemPromo ? (
              <Group
                justify="space-between"
                wrap="nowrap"
                gap={8}
                p={8}
                className="rounded-lg! bg-hongbao-red-50! ring-1! ring-hongbao-red-100!"
              >
                <Group gap={6} wrap="nowrap" className="min-w-0!">
                  <IconTag
                    size={13}
                    className="text-hongbao-red-600! dark:text-night-red! shrink-0!"
                  />
                  <Text
                    size="xs"
                    fw={700}
                    c="var(--hb-accent-strong)"
                    lineClamp={1}
                  >
                    {itemPromo.promo.code}
                  </Text>
                  <Text size="11px" c="gray.6" lineClamp={1}>
                    -{money(itemPromo.discount)}
                  </Text>
                </Group>
                <UnstyledButton
                  onClick={remove}
                  disabled={isRemovingPromo}
                  aria-label={t("remove_promo")}
                  className="flex! items-center! justify-center! shrink-0! w-7! h-7! rounded-full! text-gray-500! hover:bg-surface! hover:text-hongbao-red-600! dark:hover:text-night-red! transition-colors! duration-200! disabled:opacity-50! disabled:cursor-not-allowed!"
                >
                  <IconX size={13} />
                </UnstyledButton>
              </Group>
            ) : promoOpen ? (
              <Stack gap={6}>
                <Group gap={8} wrap="nowrap" align="start">
                  <TextInput
                    value={code}
                    onChange={(e) => setCode(e.currentTarget.value)}
                    onKeyDown={(e) => e.key === "Enter" && apply()}
                    placeholder={t("promo_code")}
                    size="xs"
                    radius="md"
                    aria-label={t("promo_code")}
                    error={!!error}
                    disabled={isApplyingPromo}
                    autoFocus
                    className="flex-1!"
                    classNames={{
                      input: "uppercase! placeholder:normal-case!",
                    }}
                  />
                  <Button
                    onClick={apply}
                    disabled={!code.trim() || isApplyingPromo}
                    loading={isApplyingPromo}
                    size="xs"
                    radius="md"
                    variant="light"
                    color="hongbao-red"
                  >
                    {t("apply")}
                  </Button>
                </Group>
                {error && (
                  <Text size="xs" c="red.6">
                    {error}
                  </Text>
                )}
              </Stack>
            ) : (
              <UnstyledButton
                onClick={togglePromo}
                className="flex! items-center! gap-1.5! text-xs! font-semibold! text-hongbao-red-600! dark:text-night-red! transition-colors! duration-200! hover:underline!"
              >
                <IconTag size={13} />
                {t("use_promo")}
              </UnstyledButton>
            )}
          </Box>
        )}
      </div>
    </div>
  );
};

export default CartLine;
