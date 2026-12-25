import { ActionIcon, Tooltip, UnstyledButton } from "@mantine/core";
import { MinusIcon, PlusIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import React from "react";

const zoomButton =
  "rounded-full! border! border-gray-100! bg-surface! text-gray-600! shadow-sm! hover:bg-hongbao-orange-50! hover:text-hongbao-orange-600! data-[disabled]:bg-gray-50! data-[disabled]:text-gray-300! data-[disabled]:shadow-none!";

interface Props {
  zoom: number;
  canZoomIn: boolean;
  canZoomOut: boolean;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
}

/** − / percentage (reset) / + pill floating over the map's top-right corner. */
const ZoomControls: React.FC<Props> = ({
  zoom,
  canZoomIn,
  canZoomOut,
  onZoomIn,
  onZoomOut,
  onReset,
}) => {
  const t = useTranslations("Profile.FlashMap.Detail");

  return (
    <div className="absolute! top-2! right-2! z-10! flex! items-center! gap-1! rounded-full! border! border-gray-100! bg-surface/90! p-1! shadow-sm! backdrop-blur!">
      <Tooltip label={t("zoom_out")} withArrow>
        <ActionIcon
          variant="default"
          size="md"
          aria-label={t("zoom_out")}
          onClick={onZoomOut}
          disabled={!canZoomOut}
          className={zoomButton}
        >
          <MinusIcon size={14} weight="bold" />
        </ActionIcon>
      </Tooltip>
      <Tooltip label={t("zoom_reset")} withArrow>
        <UnstyledButton
          onClick={onReset}
          aria-label={t("zoom_reset")}
          className="w-12! text-center! text-xs! font-semibold! tabular-nums! text-gray-600!"
        >
          {Math.round(zoom * 100)}%
        </UnstyledButton>
      </Tooltip>
      <Tooltip label={t("zoom_in")} withArrow>
        <ActionIcon
          variant="default"
          size="md"
          aria-label={t("zoom_in")}
          onClick={onZoomIn}
          disabled={!canZoomIn}
          className={zoomButton}
        >
          <PlusIcon size={14} weight="bold" />
        </ActionIcon>
      </Tooltip>
    </div>
  );
};

export default ZoomControls;
