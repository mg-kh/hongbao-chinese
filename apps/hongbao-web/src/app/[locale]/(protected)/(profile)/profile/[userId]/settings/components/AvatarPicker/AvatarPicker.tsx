"use client";

import {
  ActionIcon,
  Avatar,
  Button,
  FileButton,
  Loader,
  Text,
  Tooltip,
} from "@mantine/core";
import {
  ArrowCounterClockwiseIcon,
  CameraIcon,
  TrashIcon,
} from "@phosphor-icons/react";
import { AVATAR_MIME_TYPES } from "@repo/shared";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  src: string | null;
  /** Used for the image's alt text and the initials fallback. */
  name: string;
  isProcessing: boolean;
  disabled: boolean;
  canRemove: boolean;
  canUndo: boolean;
  /** Largest file accepted, in MB (shown in the hint). */
  maxMb: number;
  onSelect: (file: File | null) => void;
  onRemove: () => void;
  onUndo: () => void;
}

/**
 * Profile picture overlapping the card banner, with a camera button to pick
 * a new one, plus remove / undo.
 */
const AvatarPicker: React.FC<Props> = ({
  src,
  name,
  isProcessing,
  disabled,
  canRemove,
  canUndo,
  maxMb,
  onSelect,
  onRemove,
  onUndo,
}) => {
  const t = useTranslations("Profile.Settings.ProfileForm");
  const busy = disabled || isProcessing;

  return (
    <div className="flex flex-col sm:flex-row sm:items-start gap-4 sm:gap-5 -mt-16 sm:-mt-[72px]">
      {/* avatar + camera button */}
      <div className="relative w-fit shrink-0">
        <Avatar
          src={src || "/assets/logo-head.svg"}
          alt={name}
          name={name}
          size={104}
          radius={28}
          p={src ? 0 : 18}
          bg="hongbao-gold.3"
          className="ring-4! ring-surface! shadow-md!"
        />
        {isProcessing && (
          <div
            role="status"
            aria-label={t("processing_photo")}
            className="absolute inset-0 flex items-center justify-center rounded-[28px] bg-black/45"
          >
            <Loader size="sm" color="white" />
          </div>
        )}
        <FileButton
          onChange={onSelect}
          accept={AVATAR_MIME_TYPES.join(",")}
          disabled={busy}
        >
          {(props) => (
            <Tooltip label={t("change_photo")} withArrow>
              <ActionIcon
                {...props}
                size={36}
                radius="xl"
                variant="filled"
                color="hongbao-red"
                aria-label={t("change_photo")}
                className="absolute! -bottom-1.5! -right-1.5! ring-4! ring-surface! shadow-md! cursor-pointer!"
              >
                <CameraIcon size={17} weight="fill" />
              </ActionIcon>
            </Tooltip>
          )}
        </FileButton>
      </div>

      {/* photo actions: 16px below the banner edge (row starts 44px above it: -72px margin + 28px card padding) */}
      <div className="flex flex-col gap-2 min-w-0 flex-1 pt-1 sm:pt-[60px]">
        <div className="flex flex-wrap items-center gap-1.5">
          <FileButton
            onChange={onSelect}
            accept={AVATAR_MIME_TYPES.join(",")}
            disabled={busy}
          >
            {(props) => (
              <Button
                {...props}
                size="compact-sm"
                radius="xl"
                variant="light"
                leftSection={<CameraIcon size={14} weight="bold" />}
              >
                {t("upload_photo")}
              </Button>
            )}
          </FileButton>
          {canRemove && (
            <Button
              size="compact-sm"
              radius="xl"
              variant="subtle"
              color="gray"
              disabled={busy}
              leftSection={<TrashIcon size={14} weight="bold" />}
              onClick={onRemove}
            >
              {t("remove_photo")}
            </Button>
          )}
          {canUndo && (
            <Button
              size="compact-sm"
              radius="xl"
              variant="subtle"
              color="gray"
              disabled={busy}
              leftSection={
                <ArrowCounterClockwiseIcon size={14} weight="bold" />
              }
              onClick={onUndo}
            >
              {t("undo_photo")}
            </Button>
          )}
        </div>
        <Text size="xs" c="dimmed">
          {t("photo_hint", { max: maxMb })}
        </Text>
      </div>
    </div>
  );
};

export default AvatarPicker;
