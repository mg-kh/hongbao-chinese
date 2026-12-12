import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NO_INDEX } from "@/lib/seo.server";
import { authUrls } from "@/utils/auth/locale";
import { SignIn } from "@clerk/nextjs";
import { Center, Container } from "@mantine/core";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Seo" });
  return { title: t("sign_in_title"), ...NO_INDEX };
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
        <SignIn routing="path" path={urls.signIn} signUpUrl={urls.signUp} />
      </Center>
    </Container>
  );
}
