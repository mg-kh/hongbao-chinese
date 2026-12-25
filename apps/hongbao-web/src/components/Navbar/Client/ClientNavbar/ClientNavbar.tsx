"use client";

import { hasDashboardAccess } from "@/constants/dashboardAccess";
import { Link } from "@/i18n/navigation";
import { Show, SignInButton } from "@clerk/nextjs";
import {
  Avatar,
  Badge,
  Box,
  Burger,
  Button,
  Container,
  Divider,
  Drawer,
  Group,
  Menu,
  Stack,
  Text,
  UnstyledButton,
} from "@mantine/core";
import {
  IconArticle,
  IconMovie,
  IconBuildingStore,
  IconCrown,
  IconCaretDownFilled,
  IconChevronRight,
  IconDashboard,
  IconDeviceGamepad2,
  IconLogin2,
  IconLogout,
  IconPlayerPlay,
  IconShieldCheck,
  IconSparkles,
  IconUser,
} from "@tabler/icons-react";
import { CourseTypeIcon } from "@/components/icons/productTypeIcons";
import ColorSchemeToggle from "@/components/ColorSchemeToggle/ColorSchemeToggle";
import LanguageSwitch from "@/components/LanguageSwitch/LanguageSwitch";
import Image from "next/image";
import { useTranslations } from "next-intl";
import MemoSpaceButton from "@/components/Navbar/Client/ClientNavbar/components/MemoSpaceButton/MemoSpaceButton";
import GlassNavLinks from "@/components/Navbar/Client/ClientNavbar/components/GlassNavLinks/GlassNavLinks";
import GlobalSearch from "@/components/Navbar/Client/ClientNavbar/components/GlobalSearch/GlobalSearch";
import SearchTrigger from "@/components/Navbar/Client/ClientNavbar/components/GlobalSearch/components/SearchTrigger/SearchTrigger";
import LiquidGlass from "@/components/LiquidGlass/LiquidGlass";
import useContainer from "@/components/Navbar/Client/ClientNavbar/useContainer";

/** A single row in the mobile drawer menu. */
const DrawerRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
}> = ({ icon, label, href, onClick, danger }) => {
  const inner = (
    <Group
      gap={12}
      wrap="nowrap"
      py={10}
      px={12}
      className={`rounded-xl! transition-colors! duration-200! ease-out! ${
        danger
          ? "hover:bg-red-50! active:bg-red-100!"
          : "hover:bg-gray-50! active:bg-gray-100!"
      }`}
    >
      <Box
        className={`flex! items-center! justify-center! w-9! h-9! rounded-lg! shrink-0! ${
          danger
            ? "bg-red-50! text-red-600! dark:text-night-red!"
            : "bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!"
        }`}
      >
        {icon}
      </Box>
      <Text
        fw={600}
        size="sm"
        c={danger ? "red.7" : "gray.8"}
        className="flex-1!"
      >
        {label}
      </Text>
      {!danger && (
        <IconChevronRight size={16} className="text-gray-400! shrink-0!" />
      )}
    </Group>
  );

  if (href) {
    return (
      <Link href={href} onClick={onClick} className="no-underline!">
        {inner}
      </Link>
    );
  }

  return (
    <UnstyledButton onClick={onClick} className="w-full!">
      {inner}
    </UnstyledButton>
  );
};

/** Primary nav - kept short deliberately; scannability drops past ~5-7 items. */
const navItems = [
  { labelKey: "home", href: "/", match: "/" },
  {
    labelKey: "shop",
    href: "/shop",
    // product detail pages live outside /shop but belong to it
    match: ["shop", "course-detail", "flashcard-detail", "mock-test-detail"],
  },
  { labelKey: "plans", href: "/plans", match: ["plans"] },
  { labelKey: "reading_blogs", href: "/blogs", match: "blogs" },
  { labelKey: "reels", href: "/reels", match: "reels" },
  { labelKey: "games", href: "/games", match: "games" },
] as const;

const ClientNavbar = () => {
  const {
    user,
    menuOpened,
    openMenu,
    closeMenu,
    scrolled,
    handleSignOut,
    isSigningOut,
  } = useContainer();
  const t = useTranslations("Navbar.ClientNavbar");
  return (
    <>
      {/* full-width liquid-glass bar; denser once content scrolls under */}
      <LiquidGlass
        data-scrolled={scrolled ? "" : undefined}
        className="hb-nav-glass h-full! w-full! rounded-none! pointer-events-auto!"
        contentClassName="h-full!"
        bezel={14}
        refraction={36}
        radius={0}
      >
        <Container h="100%" size="xl">
          <Group align="center" justify="space-between" h="100%" wrap="nowrap">
            {/* ---------- brand + nav, kept together on the left so the bar
                         reads as one balanced block instead of a lone
                         floating link in the middle ---------- */}
            <Group wrap="nowrap" className="min-w-0! gap-0! lg:gap-7!">
              <Link href="/" className="min-w-0! group! shrink-0!">
                <Group gap={10} align="center" wrap="nowrap">
                  <Image
                    src={"/assets/logo.svg"}
                    width={60}
                    height={60}
                    alt="logo"
                    className="w-10! h-10! sm:w-11! sm:h-11! transition-transform! duration-200! ease-out! group-hover:scale-105!"
                  />
                  <Stack gap={0} className="min-w-0!">
                    <Text
                      fw={800}
                      c={"hongbao-red"}
                      className="text-base! sm:text-xl! leading-tight! tracking-tight!"
                      lineClamp={1}
                    >
                      Hong Bao
                    </Text>
                    <Text
                      fw={600}
                      c={"gray.6"}
                      className="text-[10px]! sm:text-xs! uppercase! tracking-[0.12em]!"
                      lineClamp={1}
                    >
                      {t("tagline")}
                    </Text>
                  </Stack>
                </Group>
              </Link>

              {/* ---------- desktop nav ---------- */}
              <GlassNavLinks
                ariaLabel={t("primary_nav_aria")}
                items={navItems.map((item) => ({
                  label: t(item.labelKey),
                  href: item.href,
                  match: item.match,
                }))}
              />
            </Group>

            {/* ---------- desktop actions ---------- */}
            <Group
              className="hb-nav-actions hidden! md:flex!"
              gap={8}
              wrap="nowrap"
            >
              <SearchTrigger />
              <LanguageSwitch />
              <ColorSchemeToggle />
              <Show when="signed-in">
                <MemoSpaceButton />
              </Show>
              <Show when="signed-in">
                <Menu
                  shadow="lg"
                  width={272}
                  offset={10}
                  radius={20}
                  classNames={{
                    dropdown: "hb-glass-dropdown p-2!",
                    item: "rounded-xl! py-2.5! px-2.5! transition-colors! duration-150! ease-out! hover:bg-hongbao-cream-50!",
                    label:
                      "px-2.5! pt-3! pb-1.5! text-[10px]! font-bold! uppercase! tracking-[0.14em]! text-gray-400!",
                    divider: "my-1.5! border-gray-100!",
                  }}
                >
                  <Menu.Target>
                    <Group
                      gap={8}
                      wrap="nowrap"
                      pl={4}
                      pr={12}
                      py={4}
                      className="hb-glass-chip cursor-pointer! rounded-full! border! border-gray-200! transition-[background-color,border-color,scale]! duration-200! ease-out! hover:border-hongbao-red-200! active:scale-95!"
                    >
                      <Avatar
                        src={user?.imageUrl || "/assets/logo-head.svg"}
                        name={user?.name || ""}
                        alt={user?.name || ""}
                        size={28}
                        p={user?.imageUrl ? 0 : 4}
                        bg="hongbao-gold.3"
                      />
                      <Text
                        size="sm"
                        fw={600}
                        c="gray.8"
                        lineClamp={1}
                        className="max-w-[140px]!"
                      >
                        {user?.name}
                      </Text>
                      <IconCaretDownFilled
                        size={12}
                        className="text-gray-400! shrink-0!"
                      />
                    </Group>
                  </Menu.Target>

                  <Menu.Dropdown>
                    {/* identity header */}
                    <Box
                      p={12}
                      className="rounded-2xl! bg-gradient-to-br! from-hongbao-cream-50! to-hongbao-red-50/60!"
                    >
                      <Group gap={10} wrap="nowrap">
                        <Avatar
                          src={user?.imageUrl || "/assets/logo-head.svg"}
                          name={user?.name || ""}
                          alt={user?.name || ""}
                          size={42}
                          p={user?.imageUrl ? 0 : 7}
                          bg="hongbao-gold.3"
                          className="ring-2! ring-surface!"
                        />
                        <Stack gap={2} className="min-w-0!">
                          <Text fw={700} size="sm" lineClamp={1}>
                            {user?.name}
                          </Text>
                          <Text size="xs" c="gray.5" lineClamp={1}>
                            {user?.email}
                          </Text>
                          {user?.role && (
                            <Badge
                              size="xs"
                              variant="light"
                              color="hongbao-gold"
                              className="w-fit! mt-0.5!"
                            >
                              {user?.role}
                            </Badge>
                          )}
                        </Stack>
                      </Group>
                    </Box>

                    <Menu.Label>{t("account")}</Menu.Label>
                    <Menu.Item
                      href={`/profile/${user?.id}`}
                      component={Link}
                      leftSection={
                        <Box className="flex! items-center! justify-center! w-8! h-8! rounded-lg! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                          <IconUser size={15} />
                        </Box>
                      }
                    >
                      <Text size="sm" fw={600} c="gray.8">
                        {t("profile")}
                      </Text>
                    </Menu.Item>
                    <Menu.Item
                      href={`/profile/${user?.id}/my-purchases`}
                      component={Link}
                      leftSection={
                        <Box className="flex! items-center! justify-center! w-8! h-8! rounded-lg! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                          <CourseTypeIcon size={15} />
                        </Box>
                      }
                    >
                      <Text size="sm" fw={600} c="gray.8">
                        {t("my_purchases")}
                      </Text>
                    </Menu.Item>
                    {hasDashboardAccess(user?.role) && (
                      <Menu.Item
                        component={Link}
                        href="/dashboard"
                        leftSection={
                          <Box className="flex! items-center! justify-center! w-8! h-8! rounded-lg! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                            <IconDashboard size={15} />
                          </Box>
                        }
                      >
                        <Text size="sm" fw={600} c="gray.8">
                          {t("dashboard")}
                        </Text>
                      </Menu.Item>
                    )}

                    <Menu.Divider />

                    <Menu.Label>{t("danger_zone")}</Menu.Label>
                    <Menu.Item
                      className="hover:bg-red-50!"
                      disabled={isSigningOut}
                      onClick={() => void handleSignOut()}
                      leftSection={
                        <Box className="flex! items-center! justify-center! w-8! h-8! rounded-lg! bg-red-50! text-red-600! dark:text-night-red!">
                          <IconLogout size={15} />
                        </Box>
                      }
                    >
                      <Text size="sm" fw={600} c="var(--hb-danger-text)">
                        {t("sign_out")}
                      </Text>
                    </Menu.Item>
                  </Menu.Dropdown>
                </Menu>
              </Show>
              <Show when="signed-out">
                <SignInButton>
                  {/* primary action, kept visually dominant in the upper right */}
                  <Button
                    radius="xl"
                    color="hongbao-red"
                    leftSection={<IconLogin2 size={18} />}
                    className="px-5! shadow-[0_8px_20px_-8px_rgba(245,34,45,0.65)]! transition-transform! duration-200! ease-out! hover:-translate-y-0.5!"
                    styles={{ label: { fontWeight: 700 } }}
                  >
                    {t("sign_in")}
                  </Button>
                </SignInButton>
              </Show>
            </Group>

            {/* ---------- mobile: theme switch + burger ---------- */}
            <Group
              gap={6}
              wrap="nowrap"
              className="hb-nav-actions md:hidden! shrink-0!"
            >
              <SearchTrigger />
              <LanguageSwitch />
              <ColorSchemeToggle />
              <Show when="signed-in">
                <MemoSpaceButton />
              </Show>
              <Burger
                opened={menuOpened}
                onClick={openMenu}
                size="md"
                aria-label={t("open_menu")}
              />
            </Group>
          </Group>
        </Container>
      </LiquidGlass>

      {/* spotlight modal, shared by every SearchTrigger and ⌘K */}
      <GlobalSearch />

      {/* ---------- mobile drawer ---------- */}
      <Drawer
        opened={menuOpened}
        onClose={closeMenu}
        position="right"
        size="80%"
        title={
          <Text fw={700} c="hongbao-red">
            {t("menu")}
          </Text>
        }
        className="md:hidden!"
        classNames={{ body: "h-[calc(100%-3.75rem)]! flex! flex-col!" }}
      >
        <Stack gap={18} className="flex-1!">
          <Show when="signed-in">
            {/* profile card */}
            <Box
              p={16}
              className="rounded-2xl! bg-gradient-to-br! from-hongbao-red-600! to-hongbao-maroon-700! shadow-sm!"
            >
              <Group gap={12} wrap="nowrap">
                <Avatar
                  src={user?.imageUrl || "/assets/logo-head.svg"}
                  name={user?.name || ""}
                  alt={user?.name || ""}
                  size={48}
                  p={user?.imageUrl ? 0 : 8}
                  bg="hongbao-gold.3"
                  className="ring-2! ring-white/40!"
                  styles={{
                    placeholder: {
                      backgroundColor: "white",
                      color: "var(--mantine-color-hongbao-red-7)",
                      fontWeight: 700,
                    },
                  }}
                />
                <Stack gap={3} className="min-w-0!">
                  <Text fw={700} c="white" lineClamp={1}>
                    {user?.name}
                  </Text>
                  <Text
                    size="xs"
                    c="white"
                    className="opacity-75!"
                    lineClamp={1}
                  >
                    {user?.email}
                  </Text>
                  {user?.role && (
                    <Badge
                      size="xs"
                      variant="light"
                      color="hongbao-gold"
                      className="w-fit!"
                    >
                      {user?.role}
                    </Badge>
                  )}
                </Stack>
              </Group>

              <Divider my={12} className="border-white/20!" />

              <UnstyledButton
                className="w-full!"
                disabled={isSigningOut}
                onClick={() => void handleSignOut()}
              >
                <Group
                  gap={8}
                  justify="center"
                  py={8}
                  className="rounded-xl! bg-white/15! transition-colors! duration-200! ease-out! hover:bg-white/25! active:bg-white/30!"
                >
                  <IconLogout size={16} className="text-white!" />
                  <Text size="sm" fw={600} c="white">
                    {t("sign_out")}
                  </Text>
                </Group>
              </UnstyledButton>
            </Box>

            {/* account links */}
            <Stack gap={2}>
              <Text
                size="10px"
                fw={700}
                c="gray.5"
                className="uppercase! tracking-[0.16em]! px-3! pb-1!"
              >
                {t("account")}
              </Text>
              <DrawerRow
                icon={<IconUser size={18} />}
                label={t("profile")}
                href={`/profile/${user?.id}`}
                onClick={closeMenu}
              />
              <DrawerRow
                icon={<CourseTypeIcon size={18} />}
                label={t("my_purchases")}
                href={`/profile/${user?.id}/my-purchases`}
                onClick={closeMenu}
              />
              {hasDashboardAccess(user?.role) && (
                <DrawerRow
                  icon={<IconDashboard size={18} />}
                  label={t("dashboard")}
                  href="/dashboard"
                  onClick={closeMenu}
                />
              )}
            </Stack>
          </Show>

          <Show when="signed-out">
            {/* welcome card */}
            <Box
              p={20}
              className="rounded-2xl! bg-gradient-to-br! from-hongbao-red-600! to-hongbao-maroon-700! shadow-sm!"
            >
              <Stack gap={14} align="center">
                <Box className="flex! items-center! justify-center! w-16! h-16! rounded-2xl! bg-white/15! ring-1! ring-white/25!">
                  <Image
                    src={"/assets/logo.svg"}
                    width={44}
                    height={44}
                    alt=""
                  />
                </Box>

                <Stack gap={4} align="center">
                  <Text fw={700} c="white" ta="center">
                    {t("welcome_title")}
                  </Text>
                  <Text
                    size="xs"
                    c="white"
                    ta="center"
                    className="opacity-75! leading-relaxed!"
                  >
                    {t("welcome_body")}
                  </Text>
                </Stack>

                <SignInButton>
                  <Button
                    size="md"
                    fullWidth
                    variant="white"
                    color="hongbao-red"
                    leftSection={<IconLogin2 size={18} />}
                  >
                    {t("sign_in")}
                  </Button>
                </SignInButton>
              </Stack>
            </Box>

            <Group gap={8} justify="center">
              <IconSparkles
                size={14}
                className="text-hongbao-red-500! dark:text-night-red!"
              />
              <Text size="xs" fw={600} c="gray.6">
                {t("trusted_by")}
              </Text>
            </Group>
          </Show>

          {/* always available, signed in or not */}
          <Stack gap={2}>
            <Text
              size="10px"
              fw={700}
              c="gray.5"
              className="uppercase! tracking-[0.16em]! px-3! pb-1!"
            >
              {t("browse")}
            </Text>
            <DrawerRow
              icon={<IconBuildingStore size={18} />}
              label={t("shop")}
              href="/shop"
              onClick={closeMenu}
            />
            <DrawerRow
              icon={<IconCrown size={18} />}
              label={t("plans")}
              href="/plans"
              onClick={closeMenu}
            />
            <DrawerRow
              icon={<IconArticle size={18} />}
              label={t("reading_blogs")}
              href="/blogs"
              onClick={closeMenu}
            />
            <DrawerRow
              icon={<IconMovie size={18} />}
              label={t("reels")}
              href="/reels"
              onClick={closeMenu}
            />
            <DrawerRow
              icon={<IconDeviceGamepad2 size={18} />}
              label={t("games")}
              href="/games"
              onClick={closeMenu}
            />
            <DrawerRow
              icon={<IconPlayerPlay size={18} />}
              label={t("how_it_works")}
              href="/how-it-works"
              onClick={closeMenu}
            />
            <DrawerRow
              icon={<IconShieldCheck size={18} />}
              label={t("privacy_policy")}
              href="/privacy-policy"
              onClick={closeMenu}
            />
          </Stack>
        </Stack>
      </Drawer>
    </>
  );
};

export default ClientNavbar;
