import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { NO_INDEX } from "@/lib/seo.server";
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

export default function Page() {
  return (
    <Container size={"sm"}>
      <Center>
        <SignUp />
      </Center>
    </Container>
  );
}
