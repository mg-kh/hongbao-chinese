"use client";

import { TMyCourse } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/types/my-courses.type";
import { PRODUCT_TYPE_ICONS } from "@/components/icons/productTypeIcons";
import ProductCard from "@/components/ProductCard/ProductCard";
import { Link } from "@/i18n/navigation";
import { Badge, Button } from "@mantine/core";
import {
  ArrowRightIcon,
  CalendarDotIcon,
  HourglassIcon,
  XCircleIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import useContainer, { TMetaKind } from "@/app/[locale]/(protected)/(profile)/profile/[userId]/components/CourseCard/useContainer";

interface Props {
  data: TMyCourse;
  layout?: "grid" | "list";
}

const metaIcons: Record<TMetaKind, React.ReactNode> = {
  calendar: <CalendarDotIcon size={13} />,
  hourglass: <HourglassIcon size={13} />,
  rejected: <XCircleIcon size={13} />,
};

const CourseCard: React.FC<Props> = ({ data, layout = "grid" }) => {
  const { type, status, meta, isActive, isExpired, isMuted, href, renewHref } =
    useContainer(data);
  const TypeIcon = PRODUCT_TYPE_ICONS[data.type];
  const t = useTranslations("Profile.CourseCard");

  return (
    <ProductCard
      title={data.title}
      thumbnail={data.thumbnail}
      icon={TypeIcon}
      tileClass={type.tile}
      muted={isMuted}
      dashed={isExpired}
      href={isActive ? href : null}
      layout={layout}
      badges={
        <>
          <Badge
            size="xs"
            variant="light"
            color={type.color}
            leftSection={<TypeIcon size={10} weight="bold" />}
          >
            {type.label}
          </Badge>
        </>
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
      meta={meta && { icon: metaIcons[meta.kind], text: meta.text }}
      footer={
        isExpired && (
          <Button
            component={Link}
            href={renewHref}
            rightSection={<ArrowRightIcon size={12} />}
            color="hongbao-red"
            radius="md"
            size="xs"
            fullWidth
          >
            {t("renew")}
          </Button>
        )
      }
    />
  );
};

export default CourseCard;
