import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import {
  SHOP_TYPE_META,
  ShopProductType,
  TShopProduct,
} from "@/app/[locale]/shop/types/shop.type";
import InfoChip from "@/components/InfoChip/InfoChip";
import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import PriceText from "@/components/MiscellaneousComponents/PriceText/PriceText";
import useCart from "@/hooks/useCart";
import { getUnitPrice } from "@/app/[locale]/shop/utils/productPricing";
import { Link } from "@/i18n/navigation";
import { Badge, Box, Divider, Image, Paper, Stack, Text } from "@mantine/core";
import { useMounted } from "@mantine/hooks";
import { ImageIcon, type Icon } from "@phosphor-icons/react";
import { IconCheck, IconShoppingBagPlus } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import {
  CourseTypeIcon,
  FlashcardTypeIcon,
  MockTestTypeIcon,
} from "@/components/icons/productTypeIcons";
import { htmlToPlainText } from "@/utils/questionPreview";

export type PricingAccent = "red" | "gold" | "orange" | "maroon" | "brown";

const accentStyles: Record<PricingAccent, { gradient: string }> = {
  red: {
    gradient: "from-hongbao-red-500! to-hongbao-maroon-600!",
  },
  gold: {
    gradient: "from-hongbao-gold-500! to-hongbao-orange-600!",
  },
  orange: {
    gradient: "from-hongbao-orange-500! to-hongbao-red-600!",
  },
  maroon: {
    gradient: "from-hongbao-maroon-500! to-hongbao-brown-700!",
  },
  brown: {
    gradient: "from-hongbao-brown-500! to-hongbao-maroon-700!",
  },
};

// "We provided" checks use one brand color on every card (matching the cart
// button) rather than the card's accent.
const CHECK_STYLE =
  "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!";

// Type chip: icon + the app-wide hue for each product type.
const TYPE_CHIP: Record<ShopProductType, { icon: Icon; color: string }> = {
  course: { icon: CourseTypeIcon, color: PRODUCT_TYPE_COLORS.course.mantine },
  "mock-test": {
    icon: MockTestTypeIcon,
    color: PRODUCT_TYPE_COLORS["mock-test"].mantine,
  },
  flashcard: {
    icon: FlashcardTypeIcon,
    color: PRODUCT_TYPE_COLORS.flashcard.mantine,
  },
};

interface Props {
  data: TShopProduct;
  accent?: PricingAccent;
}

const PricingCard: React.FC<Props> = ({ data, accent = "red" }) => {
  const t = useTranslations("Home.PricingCard");
  const styles = accentStyles[accent];
  const { isInCart, toggleItem } = useCart();
  // Cart state lives in localStorage, so it's only trustworthy after mount.
  const mounted = useMounted();
  const inCart = mounted && isInCart(data?.id);

  const tTypes = useTranslations("Shop.Types");

  // What the product bundles: course assets, test count, or card count.
  const provided: string[] =
    data.type === "course"
      ? (data.includedAssets ?? [])
      : data.type === "mock-test"
        ? [t("tests_count", { count: data.testCount ?? 0 })]
        : [
            t("cards_count", { count: data.cardCount ?? 0 }),
            t("lifetime_access"),
            t("flash_map"),
            t("memo_space"),
          ];

  return (
    <Paper
      shadow="sm"
      bdrs={28}
      withBorder
      className="relative! h-full! overflow-hidden! border-gray-100! transition-all! duration-200! ease-out! hover:-translate-y-1! hover:shadow-xl!"
    >
      {/* Whole-card link to the detail page. An overlay rather than wrapping
          the card, so the cart button below isn't nested inside the <a>. */}
      <Link
        href={data.detailHref ?? "/shop"}
        aria-label={data?.title}
        className="absolute! inset-0! z-10!"
      />
      <Stack h={"100%"} gap={0}>
        {/* cover image, or a gradient placeholder without one */}
        <Box
          className={`relative! aspect-video! w-full! bg-gradient-to-br! ${styles.gradient}`}
        >
          {data?.imageUrl ? (
            <Image
              src={data.imageUrl}
              alt={data.title}
              loading="lazy"
              fit="cover"
              className="absolute! inset-0! h-full! w-full!"
            />
          ) : (
            <>
              <Box className="absolute! inset-0! bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.3)_1px,transparent_0)]! bg-[length:18px_18px]!" />
              <Box className="absolute! inset-0! flex! items-center! justify-center!">
                <ImageIcon
                  size={44}
                  weight="light"
                  className="text-white/50!"
                />
              </Box>
            </>
          )}

          {data?.isFree ? (
            <Badge
              variant="filled"
              size="lg"
              radius="md"
              color="dark.9"
              className="absolute! top-3! right-3! text-white!"
            >
              {t("free")}
            </Badge>
          ) : (
            data.discount > 0 && (
              <Badge
                variant="filled"
                size="lg"
                radius="md"
                color="hongbao-gold.6"
                className="absolute! top-3! right-3! text-white!"
              >
                {t("discount_off", { discount: data.discount })}
              </Badge>
            )
          )}
        </Box>

        <Stack p={{ base: 20, md: 24 }} gap={18} className="flex-1!">
          <Stack gap={18} className="flex-1!">
            <Stack gap={6}>
              <InfoChip
                size="md"
                icon={TYPE_CHIP[data.type].icon}
                color={TYPE_CHIP[data.type].color}
                className="w-fit!"
              >
                {tTypes(SHOP_TYPE_META[data.type].labelKey)}
              </InfoChip>
              <Text size="20px" fw={800} className="line-clamp-2!">
                {data?.title}
              </Text>
              <Text c={"gray.7"} size="sm" className="line-clamp-2!">
                {htmlToPlainText(data?.description)}
              </Text>
            </Stack>

            {/* `price` is already per month (or the one-off lifetime price). */}
            <PriceText
              data={{
                price: getUnitPrice(data),
                originalPrice: data.price,
                perTime: 1,
                isFree: !!data.isFree,
                lifetime: data.lifetime,
              }}
            />

            <Divider color="gray.2" />

            <Stack gap={8}>
              <Text fw="bold" size="sm">
                {t("we_provided")}
              </Text>
              <Stack gap={6}>
                {provided.map((asset) => (
                  <div key={asset} className="flex! items-center! gap-2.5!">
                    <div
                      className={`flex! items-center! justify-center! w-5! h-5! rounded-full! shrink-0! ${CHECK_STYLE}`}
                    >
                      <IconCheck size={12} stroke={3} />
                    </div>
                    <Text size="sm" c={"gray.7"}>
                      {asset}
                    </Text>
                  </div>
                ))}
              </Stack>
            </Stack>
          </Stack>

          {/* Sits above the card link overlay so it stays clickable. */}
          <RubyButtonComponent
            size="lg"
            radius="md"
            fullWidth
            className="relative! z-20!"
            onClick={() => toggleItem(data)}
            aria-pressed={inCart}
            leftSection={
              inCart ? (
                <IconCheck size={18} stroke={3} />
              ) : (
                <IconShoppingBagPlus size={18} />
              )
            }
          >
            {inCart ? t("in_cart") : t("add_to_cart")}
          </RubyButtonComponent>
        </Stack>
      </Stack>
    </Paper>
  );
};

export default PricingCard;
