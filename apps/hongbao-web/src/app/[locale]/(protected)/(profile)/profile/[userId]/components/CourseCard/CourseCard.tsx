"use client";

import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/components/CourseCard/useContainer";
import { PRODUCT_TYPE_ICONS } from "@/components/icons/productTypeIcons";
import ProductCard from "@/components/ProductCard/ProductCard";
import { Link } from "@/i18n/navigation";
import { Badge, Button } from "@mantine/core";
import { LockSimpleIcon } from "@phosphor-icons/react";
import type { LibraryItem } from "@repo/shared";
import { useTranslations } from "next-intl";

interface Props {
  data: LibraryItem;
  layout?: "grid" | "list";
}

/** One course, mock test or deck: opens it, or asks for a subscription. */
const CourseCard: React.FC<Props> = ({ data, layout = "grid" }) => {
  const { type, status, href } = useContainer(data);
  const TypeIcon = PRODUCT_TYPE_ICONS[data.type];
  const t = useTranslations("Profile.CourseCard");

  return (
    <ProductCard
      title={data.title}
      thumbnail={data.imageUrl}
      icon={TypeIcon}
      tileClass={type.tile}
      muted={!data.hasAccess}
      href={data.hasAccess ? href : null}
      layout={layout}
      badges={
        <Badge
          size="xs"
          variant="light"
          color={type.color}
          leftSection={<TypeIcon size={10} weight="bold" />}
        >
          {type.label}
        </Badge>
      }
      cornerBadge={
        <Badge
          size="xs"
          variant="dot"
          color={status.color}
          className="bg-surface! shadow-sm!"
        >
          {status.label}
        </Badge>
      }
      footer={
        !data.hasAccess && (
          <Button
            component={Link}
            href="/plans"
            leftSection={<LockSimpleIcon size={12} weight="fill" />}
            color="hongbao-red"
            radius="md"
            size="xs"
            fullWidth
          >
            {t("subscribe")}
          </Button>
        )
      }
    />
  );
};

export default CourseCard;
