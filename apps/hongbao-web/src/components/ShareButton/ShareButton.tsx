"use client";

import { ActionIcon, Button, CopyButton, Menu, Tooltip } from "@mantine/core";
import { IconCheck, IconLink, IconShare } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import React from "react";
import useContainer from "@/components/ShareButton/useContainer";

interface Props {
  /** Title passed to the share sheet / social links. */
  title: string;
  /** Optional short text for the native share sheet. */
  text?: string;
  /** Absolute URL or app path to share. Defaults to the current page. */
  url?: string;
  /** `icon` renders a compact ActionIcon, `button` a labelled button. */
  variant?: "icon" | "button";
}

/**
 * Share trigger with copy-link and social targets. On devices that support the
 * Web Share API (mostly mobile) it opens the native share sheet instead.
 */
const ShareButton: React.FC<Props> = ({
  title,
  text,
  url,
  variant = "button",
}) => {
  const t = useTranslations("Shared.ShareButton");
  const { shareUrl, canNativeShare, handleNativeShare, targets } =
    useContainer({ title, text, url });

  const onTriggerClick = canNativeShare ? handleNativeShare : undefined;

  const trigger =
    variant === "icon" ? (
      <Tooltip label={t("share")} withArrow>
        <ActionIcon
          size="lg"
          radius="md"
          variant="default"
          aria-label={t("share")}
          onClick={onTriggerClick}
        >
          <IconShare size={18} />
        </ActionIcon>
      </Tooltip>
    ) : (
      <Button
        radius="md"
        variant="default"
        leftSection={<IconShare size={16} />}
        onClick={onTriggerClick}
      >
        {t("share")}
      </Button>
    );

  if (canNativeShare) return trigger;

  return (
    <Menu position="bottom-end" radius="md" shadow="md" width={200} withArrow>
      <Menu.Target>{trigger}</Menu.Target>
      <Menu.Dropdown>
        <CopyButton value={shareUrl} timeout={1500}>
          {({ copied, copy }) => (
            <Menu.Item
              closeMenuOnClick={false}
              onClick={copy}
              color={copied ? "teal" : undefined}
              leftSection={
                copied ? <IconCheck size={16} /> : <IconLink size={16} />
              }
            >
              {copied ? t("copied") : t("copy_link")}
            </Menu.Item>
          )}
        </CopyButton>
        <Menu.Divider />
        {targets.map(({ key, label, icon: Icon, href }) => (
          <Menu.Item
            key={key}
            component="a"
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            leftSection={<Icon size={16} />}
          >
            {label}
          </Menu.Item>
        ))}
      </Menu.Dropdown>
    </Menu>
  );
};

export default ShareButton;
