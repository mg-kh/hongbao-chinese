import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NO_INDEX } from "@/lib/seo.server";
import { authUrls } from "@/utils/auth/locale";
import { SignUp } from "@clerk/nextjs";
import { Center, Container } from "@mantine/core";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return { title: t("sign_up_title"), ...NO_INDEX };
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const urls = authUrls(locale);
  return (
    <Container size={"sm"}>
      <Center>
        <SignUp routing="path" path={urls.signUp} signInUrl={urls.signIn} />
      </Center>
    </Container>
  );
}
