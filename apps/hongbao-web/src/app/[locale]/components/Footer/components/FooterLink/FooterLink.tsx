import { Link } from "@/i18n/navigation";
import { IconExternalLink } from "@tabler/icons-react";
import { useTranslations } from "next-intl";
import React from "react";

interface Props {
  href: string;
  children: React.ReactNode;
  /** Opens in a new tab with an external-link hint. */
  external?: boolean;
  title?: string;
  className?: string;
}

export const footerLinkClass =
  "text-sm! text-[#b3a89c]! transition-colors! duration-200! hover:text-hongbao-red-300! focus-visible:text-hongbao-red-300! focus-visible:outline-none! focus-visible:underline!";

/** Footer text link - internal routes go through the locale-aware Link. */
const FooterLink: React.FC<Props> = ({
  href,
  children,
  external,
  title,
  className,
}) => {
  const t = useTranslations("Footer");
  const classes = `${footerLinkClass} ${className ?? ""}`;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        title={title}
        className={`inline-flex! items-center! gap-1! ${classes}`}
      >
        {children}
        <IconExternalLink size={12} aria-hidden />
        <span className="sr-only">{t("opens_new_tab")}</span>
      </a>
    );
  }

  if (href.startsWith("mailto:")) {
    return (
      <a href={href} title={title} className={classes}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} title={title} className={classes}>
      {children}
    </Link>
  );
};

export default FooterLink;
