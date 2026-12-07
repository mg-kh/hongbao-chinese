import { Badge, Text } from "@mantine/core";
import { IconSparkles } from "@tabler/icons-react";
import React from "react";

export type TDetailHeroStat = {
  key: string;
  icon: React.ReactNode;
  label: string;
};

interface Props {
  title?: string;
  /** Small pill above the title, e.g. the level. */
  badge?: string;
  stats?: TDetailHeroStat[];
  /** Optional media (e.g. a preview video) shown under the title. */
  media?: React.ReactNode;
}

/** Title block at the top of a product detail page (course, mock test, ...). */
const DetailHero: React.FC<Props> = ({ title, badge, stats = [], media }) => {
  return (
    <div className="flex! flex-col! gap-6!">
      <div className="flex! flex-col! gap-4!">
        {badge && (
          <Badge
            variant="filled"
            size="lg"
            radius="md"
            color="var(--hb-tint-red)"
            c="var(--hb-accent-strong)"
            className="w-fit!"
            leftSection={<IconSparkles size={14} />}
          >
            {badge}
          </Badge>
        )}

        <Text
          component="h1"
          fw={800}
          className="max-w-3xl! text-[1.75rem]! leading-tight! tracking-tight! sm:text-[2.5rem]!"
        >
          {title}
        </Text>

        {stats.length > 0 && (
          <div className="flex! flex-wrap! gap-2!">
            {stats.map((s) => (
              <div
                key={s.key}
                className="flex! items-center! gap-2! rounded-full! bg-surface! px-3.5! py-1.5! text-hongbao-red-600! ring-1! ring-gray-200! dark:text-night-red!"
              >
                {s.icon}
                <Text size="sm" fw={600} c="gray.7">
                  {s.label}
                </Text>
              </div>
            ))}
          </div>
        )}
      </div>

      {media}
    </div>
  );
};

export default DetailHero;
