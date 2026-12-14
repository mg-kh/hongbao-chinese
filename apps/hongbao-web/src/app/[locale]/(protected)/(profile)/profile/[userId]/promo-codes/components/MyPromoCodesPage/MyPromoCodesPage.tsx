"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { Link } from "@/i18n/navigation";
import { Button, Paper, Text } from "@mantine/core";
import { ArrowRightIcon, TicketIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { useParams } from "next/navigation";
import React from "react";
import PromoCodeCard from "@/app/[locale]/(protected)/(profile)/profile/[userId]/promo-codes/components/PromoCodeCard/PromoCodeCard";
import useContainer from "@/app/[locale]/(protected)/(profile)/profile/[userId]/promo-codes/components/MyPromoCodesPage/useContainer";

const MyPromoCodesPage: React.FC = () => {
  const { isLoading, usable, past, isEmpty } = useContainer();
  const { userId } = useParams();
  const t = useTranslations("Profile.PromoCodes");

  return (
    <div className="flex! flex-1! flex-col! gap-6!">
      {/* page header */}
      <div className="flex! flex-wrap! items-center! justify-between! gap-3!">
        <CustomBreadCrumb
          title={t("title")}
          links={[
            {
              label: t("breadcrumb_profile"),
              href: `/profile/${userId}`,
              isActive: true,
            },
            { label: t("title"), href: "", isActive: false },
          ]}
        />
        {!isEmpty && (
          <Button
            component={Link}
            href="/shop"
            color="hongbao-red"
            radius="md"
            size="sm"
            rightSection={<ArrowRightIcon size={14} />}
            className="w-full! shrink-0! sm:w-auto!"
          >
            {t("use_in_shop")}
          </Button>
        )}
      </div>

      {isLoading ? (
        <LoaderComponent />
      ) : isEmpty ? (
        <Paper
          withBorder
          bdrs={20}
          className="border-dashed! border-gray-300! bg-gray-50/60! p-7! sm:p-10!"
        >
          <div className="flex! flex-col! items-center! gap-3.5!">
            <div className="flex! h-14! w-14! items-center! justify-center! rounded-2xl! bg-hongbao-gold-50! text-hongbao-gold-700!">
              <TicketIcon size={26} weight="fill" />
            </div>
            <Text ta="center" c="gray.7">
              {t("empty")}
            </Text>
          </div>
        </Paper>
      ) : (
        <>
          <section className="flex! flex-col! gap-3!">
            <Text fw={700} c="gray.8">
              {t("usable_title")} ({usable.length})
            </Text>
            {usable.length ? (
              <div className="grid! grid-cols-1! gap-3! md:grid-cols-2!">
                {usable.map((c) => (
                  <PromoCodeCard key={c.id} promoCode={c} />
                ))}
              </div>
            ) : (
              <Text size="sm" c="dimmed">
                {t("no_usable")}
              </Text>
            )}
          </section>

          {past.length > 0 && (
            <section className="flex! flex-col! gap-3!">
              <Text fw={700} c="gray.8">
                {t("past_title")} ({past.length})
              </Text>
              <div className="grid! grid-cols-1! gap-3! md:grid-cols-2!">
                {past.map((c) => (
                  <PromoCodeCard key={c.id} promoCode={c} />
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};

export default MyPromoCodesPage;
