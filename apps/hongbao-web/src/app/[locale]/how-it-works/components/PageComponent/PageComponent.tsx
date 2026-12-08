"use client";

import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Divider, SimpleGrid, Stack, Text } from "@mantine/core";
import { IconVideoOff } from "@tabler/icons-react";
import { MediaPlayer, MediaProvider } from "@vidstack/react";
import {
  DefaultVideoLayout,
  defaultLayoutIcons,
} from "@vidstack/react/player/layouts/default";
import { useTranslations } from "next-intl";
import useContainer from "@/app/[locale]/how-it-works/components/PageComponent/useContainer";

// Videos are managed in Dashboard > General > How It Works Videos.
const PageComponent = () => {
  const t = useTranslations("HowItWorks");
  const { videos, isLoading } = useContainer();

  return (
    <ClientLayout px={{ base: 16, sm: 24 }} hideFooterOnMobile>
      <Stack gap={0} className="py-10! sm:py-14!">
        {/* header */}
        <Stack gap={6}>
          <Text
            component="h1"
            fw={800}
            className="text-2xl! sm:text-3xl! text-gray-900! tracking-tight!"
          >
            {t("title")}
          </Text>
          <Text size="sm" c="gray.6" className="leading-relaxed!">
            {t("intro")}
          </Text>
        </Stack>

        <Divider my={{ base: 28, sm: 36 }} color="gray.2" />

        {isLoading ? (
          <LoaderComponent h={240} />
        ) : videos.length === 0 ? (
          <Stack align="center" gap={8} py={60}>
            <IconVideoOff size={36} className="text-gray-400!" />
            <Text c="gray.6" size="sm">
              {t("empty")}
            </Text>
          </Stack>
        ) : (
          <SimpleGrid
            cols={{ base: 1, sm: 2, lg: 3 }}
            spacing={{ base: 32, sm: 24 }}
            verticalSpacing={{ base: 32, sm: 40 }}
          >
            {videos.map((video) => (
              <Stack key={video.id} gap={10} component="section">
                <MediaPlayer
                  title={video.title}
                  src={video.url}
                  viewType="video"
                  playsInline
                  className="aspect-video! w-full! overflow-hidden! rounded-[20px]!"
                >
                  <MediaProvider />
                  <DefaultVideoLayout icons={defaultLayoutIcons} />
                </MediaPlayer>
                <Text component="h2" fw={700} size="md" mt={4}>
                  {video.title}
                </Text>
                {video.description && (
                  <Text
                    size="sm"
                    c="gray.6"
                    className="leading-relaxed! whitespace-pre-line!"
                  >
                    {video.description}
                  </Text>
                )}
              </Stack>
            ))}
          </SimpleGrid>
        )}
      </Stack>

      {/* mobile: replaces the footer with the shared public bottom bar */}
      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default PageComponent;
