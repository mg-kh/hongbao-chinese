"use client";

import useContainer from "@/components/Navbar/Client/ClientNavbar/components/MemoSpaceButton/useContainer";
import { Link } from "@/i18n/navigation";
import { trackEvent } from "@/lib/analytics";
import { Indicator, Tooltip } from "@mantine/core";
import { IconBrain } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import React from "react";

/**
 * Header shortcut to Memo Space for signed-in users, with a dot when cards
 * are due for review. Render it inside `<Show when="signed-in">`.
 */
const MemoSpaceButton: React.FC = () => {
  const t = useTranslations("Navbar.MemoSpaceButton");
  const { href, dueCount } = useContainer();
  const hasDue = dueCount > 0;
  const label = hasDue
    ? t("aria_with_due", { count: dueCount })
    : t("memo_space");

  if (!href) return null;

  return (
    <Tooltip label={label} withArrow openDelay={300}>
      <Link
        href={href}
        aria-label={label}
        onClick={() =>
          trackEvent("feature_nav_click", {
            feature: "memo_space",
            source: "navbar",
          })
        }
        className="no-underline! flex! items-center! justify-center! w-10! h-10! shrink-0! rounded-full! border! border-gray-200! bg-surface! text-gray-700! transition-colors! duration-200! ease-out! hover:border-hongbao-red-200! hover:bg-hongbao-cream-50! hover:text-hongbao-red-600! dark:hover:text-night-red!"
      >
        <Indicator
          disabled={!hasDue}
          size={9}
          offset={2}
          color="hongbao-red"
          withBorder
          processing
        >
          <IconBrain size={19} className="flex!" />
        </Indicator>
      </Link>
    </Tooltip>
  );
};

export default MemoSpaceButton;
