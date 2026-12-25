import RubyButtonComponent from "@/components/Buttons/RubyButtonComponent/RubyButtonComponent";
import type { TContentAction } from "@/components/Subscription/useContentAction";
import { Link } from "@/i18n/navigation";
import { Button } from "@mantine/core";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  action: TContentAction;
  size?: "xs" | "md" | "lg";
  fullWidth?: boolean;
  className?: string;
}

/** Enroll / Start learning / Subscribe / Sign in, or a disabled "awaiting approval". */
const ContentActionButton: React.FC<Props> = ({
  action: { href, labelKey, onClick, loading },
  size = "lg",
  ...props
}) => {
  const t = useTranslations("Subscription.Action");

  if (onClick) {
    return (
      <RubyButtonComponent
        onClick={onClick}
        loading={loading}
        size={size}
        {...props}
      >
        {t(labelKey)}
      </RubyButtonComponent>
    );
  }
  if (!href) {
    return (
      <Button size={size} radius="md" disabled {...props}>
        {t(labelKey)}
      </Button>
    );
  }
  return (
    <RubyButtonComponent component={Link} href={href} size={size} {...props}>
      {t(labelKey)}
    </RubyButtonComponent>
  );
};

export default ContentActionButton;
