"use client";

import { PRODUCT_TYPE_COLORS } from "@/constants/productTypeColors";
import {
  CourseTypeIcon,
  FlashcardTypeIcon,
  MockTestTypeIcon,
} from "@/components/icons/productTypeIcons";
import type { TSearchItem } from "@/components/Navbar/Client/ClientNavbar/components/GlobalSearch/types/globalSearch.type";
import { Badge, Box, Highlight, Image, Stack, Text } from "@mantine/core";
import { IconArrowRight, IconArticle } from "@tabler/icons-react";

/** Icon tile tint per result type; blog/links keep the brand red. */
const TYPE_TILE: Record<TSearchItem["type"], string> = {
  course: PRODUCT_TYPE_COLORS.course.tile,
  "mock-test": PRODUCT_TYPE_COLORS["mock-test"].tile,
  flashcard: PRODUCT_TYPE_COLORS.flashcard.tile,
  blog: PRODUCT_TYPE_COLORS.course.tile,
  link: PRODUCT_TYPE_COLORS.course.tile,
};

const TYPE_ICON = {
  course: CourseTypeIcon,
  "mock-test": MockTestTypeIcon,
  flashcard: FlashcardTypeIcon,
  blog: IconArticle,
  link: IconArrowRight,
} as const;

interface Props {
  item: TSearchItem;
  /** Already-translated title (quick links store a message key). */
  title: string;
  index: number;
  active: boolean;
  /** Text to highlight inside the title/subtitle. */
  highlight: string;
  onSelect: () => void;
  onHover: () => void;
}

/** One spotlight row: thumbnail (or type icon), title, excerpt and level. */
const SearchResultItem: React.FC<Props> = ({
  item,
  title,
  index,
  active,
  highlight,
  onSelect,
  onHover,
}) => {
  const Icon = TYPE_ICON[item.type];

  return (
    <Box
      id={`global-search-item-${index}`}
      role="option"
      aria-selected={active}
      data-index={index}
      data-active={active || undefined}
      // mousedown, not click: keep focus in the input while selecting.
      onMouseDown={(e) => {
        e.preventDefault();
        onSelect();
      }}
      onMouseMove={onHover}
      className="flex! items-center! gap-3! px-3! py-2.5! rounded-xl! cursor-pointer! transition-colors! duration-100! data-active:bg-hongbao-cream-50! dark:data-active:bg-white/5!"
    >
      <Box
        className={`relative! flex! items-center! justify-center! w-11! h-11! shrink-0! overflow-hidden! rounded-lg! ${TYPE_TILE[item.type]}`}
      >
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt=""
            loading="lazy"
            fit="cover"
            className="absolute! inset-0! h-full! w-full!"
          />
        ) : (
          <Icon size={20} />
        )}
      </Box>

      <Stack gap={1} className="min-w-0! flex-1!">
        <Highlight
          highlight={highlight}
          size="sm"
          fw={600}
          c="gray.8"
          lineClamp={1}
          highlightStyles={{
            background: "var(--mantine-color-hongbao-gold-2)",
            color: "inherit",
            borderRadius: 3,
          }}
        >
          {title}
        </Highlight>
        {item.subtitle && (
          <Text size="xs" c="gray.6" lineClamp={1}>
            {item.subtitle}
          </Text>
        )}
      </Stack>

      {item.badge && (
        <Badge
          size="sm"
          variant="light"
          color="hongbao-gold"
          className="shrink-0!"
        >
          {item.badge}
        </Badge>
      )}
      <IconArrowRight
        size={16}
        className={`shrink-0! text-gray-400! transition-opacity! ${active ? "opacity-100!" : "opacity-0!"}`}
      />
    </Box>
  );
};

export default SearchResultItem;
