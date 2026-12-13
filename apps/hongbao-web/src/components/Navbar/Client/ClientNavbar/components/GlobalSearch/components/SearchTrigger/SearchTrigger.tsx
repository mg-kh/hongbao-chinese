"use client";

import useDisclosureAtom from "@/hooks/useDisclosureAtom";
import { GlobalSearchAtom } from "@/store/general.store";
import { Tooltip } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

/**
 * Round search icon in the navbar. Opens the spotlight, which is rendered
 * once by `GlobalSearch` (⌘K / Ctrl+K opens it too).
 */
const SearchTrigger: React.FC = () => {
  const t = useTranslations("Navbar.GlobalSearch");
  const { open } = useDisclosureAtom(GlobalSearchAtom);

  return (
    <Tooltip label={t("open")} withArrow openDelay={300}>
      <button
        type="button"
        onClick={() => open()}
        aria-label={t("aria_label")}
        className="flex! items-center! justify-center! w-9! h-9! shrink-0! rounded-full! border! border-gray-200! bg-surface! text-gray-700! cursor-pointer! transition-colors! duration-200! ease-out! hover:border-hongbao-red-200! hover:bg-hongbao-cream-50! hover:text-hongbao-red-600! dark:hover:text-night-red!"
      >
        <IconSearch size={17} />
      </button>
    </Tooltip>
  );
};

export default SearchTrigger;
