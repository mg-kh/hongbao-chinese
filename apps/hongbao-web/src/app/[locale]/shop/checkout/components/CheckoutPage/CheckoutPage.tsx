"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Box, Button, Container, Stack, Text } from "@mantine/core";
import { CheckCircleIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import CheckoutStepsContainer from "@/app/[locale]/shop/checkout/components/CheckoutSteps/CheckoutStepsContainer/CheckoutStepsContainer";
import useContainer from "@/app/[locale]/shop/checkout/components/CheckoutPage/useContainer";

const CheckoutPage = () => {
  const t = useTranslations("Checkout.CheckoutPage");
  const { isReady, isEmpty, submitted, onSubmitted } = useContainer();

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      <Container size={"md"} px={{ base: 16, sm: 24 }}>
        <Stack gap={20} py={{ base: 20, md: 32 }} className="flex-1!">
          {submitted ? (
            <Box className="rounded-2xl! bg-surface! ring-1! ring-gray-200! py-16! px-6! text-center!">
              <Box className="mx-auto! mb-4! flex! items-center! justify-center! w-16! h-16! rounded-2xl! bg-green-50! text-green-600! dark:text-night-green!">
                <CheckCircleIcon size={30} weight="fill" />
              </Box>
              <Text fw={800} className="text-xl!" c="var(--hb-accent-strong)">
                {t("order_received")}
              </Text>
              <Text
                size="sm"
                c="gray.6"
                className="mt-2! max-w-[420px]! mx-auto! leading-relaxed!"
              >
                {t("order_received_body")}
              </Text>
              <Stack gap={10} className="mt-6! max-w-[280px]! mx-auto!">
                <Button
                  component={Link}
                  href="/shop"
                  variant="filled"
                  color="hongbao-red"
                  radius="xl"
                >
                  {t("keep_shopping")}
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
              </Stack>
            </Box>
          ) : !isReady || isEmpty ? null : (
            <>
              <CustomBreadCrumb
                title={t("title")}
                links={[
                  { label: t("shop"), href: "/shop", isActive: true },
                  { label: t("cart"), href: "/shop/cart", isActive: true },
                  { label: t("title"), href: "", isActive: false },
                ]}
              />

              <CheckoutStepsContainer onSubmitted={onSubmitted} />
            </>
          )}
        </Stack>
      </Container>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default CheckoutPage;
