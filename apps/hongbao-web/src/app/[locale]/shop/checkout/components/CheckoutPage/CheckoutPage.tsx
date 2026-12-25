"use client";

import CheckoutStepsContainer from "@/app/[locale]/shop/checkout/components/CheckoutSteps/CheckoutStepsContainer/CheckoutStepsContainer";
import useContainer from "@/app/[locale]/shop/checkout/components/CheckoutPage/useContainer";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Button, Container, Text } from "@mantine/core";
import {
  CheckCircleIcon,
  HourglassHighIcon,
  StorefrontIcon,
} from "@phosphor-icons/react";
import { useTranslations } from "next-intl";

/** Shown instead of the form: order placed, already pending, or no plan. */
const NOTICES = {
  submitted: {
    icon: <CheckCircleIcon size={30} weight="fill" />,
    tone: "bg-green-50! text-green-600! dark:text-night-green!",
    title: "order_received",
    body: "order_received_body",
    action: { label: "browse_library", href: "/shop" },
  },
  pending: {
    icon: <HourglassHighIcon size={30} weight="fill" />,
    tone: "bg-hongbao-orange-50! text-hongbao-orange-600! dark:text-night-orange!",
    title: "pending_title",
    body: "pending_body",
    action: { label: "browse_library", href: "/shop" },
  },
  no_plan: {
    icon: <StorefrontIcon size={30} weight="fill" />,
    tone: "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!",
    title: "no_plan_title",
    body: "no_plan_body",
    action: { label: "see_plans", href: "/plans" },
  },
} as const;

const CheckoutPage = () => {
  const t = useTranslations("Checkout.CheckoutPage");
  const { view, onSubmitted } = useContainer();
  const notice = view === "form" || view === "loading" ? null : NOTICES[view];

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      <Container size={"md"} px={{ base: 16, sm: 24 }}>
        <div className="flex! flex-1! flex-col! gap-5! py-5! md:py-8!">
          {view === "loading" ? (
            <LoaderComponent />
          ) : notice ? (
            <div className="flex! flex-col! items-center! gap-4! rounded-2xl! bg-surface! px-6! py-16! text-center! ring-1! ring-gray-200!">
              <div
                className={`flex! h-16! w-16! items-center! justify-center! rounded-2xl! ${notice.tone}`}
              >
                {notice.icon}
              </div>
              <div className="flex! flex-col! gap-2!">
                <Text fw={800} className="text-xl!" c="var(--hb-accent-strong)">
                  {t(notice.title)}
                </Text>
                <Text
                  size="sm"
                  c="gray.6"
                  className="mx-auto! max-w-[420px]! leading-relaxed!"
                >
                  {t(notice.body)}
                </Text>
              </div>
              <div className="flex! w-full! max-w-[280px]! flex-col! gap-2.5!">
                <Button
                  component={Link}
                  href={notice.action.href}
                  color="hongbao-red"
                  radius="xl"
                >
                  {t(notice.action.label)}
                </Button>
                <Button
                  component={Link}
                  href="/"
                  variant="subtle"
                  color="gray"
                  radius="xl"
                >
                  {t("back_home")}
                </Button>
              </div>
            </div>
          ) : (
            <>
              <CustomBreadCrumb
                title={t("title")}
                links={[
                  { label: t("plans"), href: "/plans", isActive: true },
                  { label: t("title"), href: "", isActive: false },
                ]}
              />
              <CheckoutStepsContainer onSubmitted={onSubmitted} />
            </>
          )}
        </div>
      </Container>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default CheckoutPage;
