"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import { useTranslations } from "next-intl";
import React from "react";

/** Home › Shop breadcrumb with the page title - the same header as the detail pages. */
const ShopHeader: React.FC = () => {
  const t = useTranslations("Shop.ShopPage");

  return (
    <CustomBreadCrumb
      title={t("title")}
      links={[
        { label: t("home"), href: "/", isActive: true },
        { label: t("title"), href: "", isActive: false },
      ]}
    />
  );
};

export default ShopHeader;
