"use client";

import useCart from "@/hooks/useCart";
import { Link } from "@/i18n/navigation";
import calculateDiscountPrice from "@/utils/calculateDiscountPrice";
import { currencyFormatter } from "@/utils/currencyFormatter";
import {
  Box,
  Collapse,
  Divider,
  Group,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { CaretDownIcon, PencilSimpleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { SHOP_TYPE_META } from "@/app/[locale]/shop/types/shop.type";

const money = (value: number) =>
  currencyFormatter({ value, currencySample: "MMK" });

/** Keeps the cart contents and total visible through every checkout step. */
const CheckoutSummary = () => {
  const t = useTranslations("Checkout.CheckoutSummary");
  const tTypes = useTranslations("Shop.Types");
  const { items, count, total, discountTotal, promoTotal, getItemPromo } =
    useCart();
  const [open, { toggle }] = useDisclosure(false);

  return (
    <Box className="rounded-2xl! bg-surface! ring-1! ring-gray-200! overflow-hidden!">
      <UnstyledButton
        onClick={toggle}
        className="w-full! flex! items-center! justify-between! gap-3! bg-hongbao-red-50/60! p-4!"
      >
        <Group gap={10} wrap="nowrap" className="min-w-0!">
          <Text
            size="10px"
            fw={700}
            c="var(--hb-accent-text)"
            className="uppercase! tracking-[0.08em]!"
          >
            {t("order")}
          </Text>
          <Text fw={700} size="sm" lineClamp={1}>
            {t("items", { count })}
          </Text>
        </Group>
        <Group gap={10} wrap="nowrap" className="shrink-0!">
          <Text fw={800} size="sm" c="var(--hb-accent-text)">
            {money(total)}
          </Text>
          <CaretDownIcon
            size={14}
            weight="bold"
            className={`text-hongbao-red-600! dark:text-night-red! transition-transform! duration-200! ${open ? "rotate-180!" : ""}`}
          />
        </Group>
      </UnstyledButton>

      <Collapse expanded={open}>
        <Box className="px-4! pb-4!">
          <Divider color="gray.2" mb={12} />
          <Stack gap={10}>
            {items.map(({ product, months }) => {
              const m = months ?? 1;
              const price = product.isFree
                ? 0
                : calculateDiscountPrice(product.price, product.discount) * m;
              const itemPromo = getItemPromo(product.id);
              return (
                <Group
                  key={product.id}
                  justify="space-between"
                  gap={10}
                  wrap="nowrap"
                >
                  <Stack gap={0} className="min-w-0!">
                    <Text size="sm" fw={600} lineClamp={1}>
                      {product.title}
                    </Text>
                    <Text size="xs" c="gray.5">
                      {tTypes(SHOP_TYPE_META[product.type].labelKey)}
                      {product.level ? ` · ${product.level}` : ""}
                      {!product.isFree &&
                        ` · ${product.lifetime ? t("lifetime") : t("months", { count: m })}`}
                    </Text>
                    {itemPromo && (
                      <Text size="xs" c="var(--hb-accent-text)" fw={600}>
                        {t("promo_line", {
                          code: itemPromo.promo.code,
                          amount: money(itemPromo.discount),
                        })}
                      </Text>
                    )}
                  </Stack>
                  <Text size="sm" fw={600} className="shrink-0!">
                    {product.isFree ? t("free") : money(price)}
                  </Text>
                </Group>
              );
            })}

            {discountTotal > 0 && (
              <Group justify="space-between">
                <Text size="xs" c="gray.6">
                  {t("discounts")}
                </Text>
                <Text size="xs" fw={600} c="hongbao-red">
                  -{money(discountTotal)}
                </Text>
              </Group>
            )}

            {promoTotal > 0 && (
              <Group justify="space-between">
                <Text size="xs" c="gray.6">
                  {t("promo_codes")}
                </Text>
                <Text size="xs" fw={600} c="hongbao-red">
                  -{money(promoTotal)}
                </Text>
              </Group>
            )}

            <Divider color="gray.2" />
            <Group justify="space-between">
              <Text size="sm" fw={700}>
                {t("total")}
              </Text>
              <Text size="sm" fw={800} c="var(--hb-accent-text)">
                {money(total)}
              </Text>
            </Group>

            <Link
              href="/shop/cart"
              className="flex! items-center! gap-1.5! w-fit! no-underline! text-hongbao-red-600! dark:text-night-red! hover:underline!"
            >
              <PencilSimpleIcon size={13} weight="bold" />
              <Text size="xs" fw={700}>
                {t("edit_cart")}
              </Text>
            </Link>
          </Stack>
        </Box>
      </Collapse>
    </Box>
  );
};

export default CheckoutSummary;
