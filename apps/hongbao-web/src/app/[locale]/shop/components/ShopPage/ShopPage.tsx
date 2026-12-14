"use client";

import MobileBottomNav from "@/components/Navbar/MobileBottomNav/MobileBottomNav";
import { publicBottomNavItems } from "@/components/Navbar/MobileBottomNav/publicNavItems";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import {
  Box,
  Button,
  Container,
  Drawer,
  Skeleton,
  Stack,
  Text,
} from "@mantine/core";
import { StorefrontIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import FlashSaleSection from "@/app/[locale]/shop/components/ShopPage/components/FlashSaleSection/FlashSaleSection";
import LoadMore from "@/app/[locale]/shop/components/ShopPage/components/LoadMore/LoadMore";
import QuickFilters from "@/app/[locale]/shop/components/ShopPage/components/QuickFilters/QuickFilters";
import ShopHeader from "@/app/[locale]/shop/components/ShopPage/components/ShopHeader/ShopHeader";
import ProductCard from "@/app/[locale]/shop/components/ShopPage/components/ProductCard/ProductCard";
import ResultsToolbar from "@/app/[locale]/shop/components/ShopPage/components/ResultsToolbar/ResultsToolbar";
import ShopFilters from "@/app/[locale]/shop/components/ShopPage/components/ShopFilters/ShopFilters";
import useContainer, {
  ShopTypeFilter,
} from "@/app/[locale]/shop/components/ShopPage/useContainer";

interface Props {
  initialType: ShopTypeFilter;
}

const ShopPage: React.FC<Props> = ({ initialType }) => {
  const t = useTranslations("Shop.ShopPage");
  const {
    isLoading,
    isRefreshing,
    onSale,
    toggleOnSale,
    saleCount,
    typeCounts,
    search,
    setSearch,
    type,
    setType,
    categoryId,
    toggleCategory,
    sort,
    setSort,
    clearFilters,
    categoryOptions,
    appliedFilters,
    results,
    total,
    shownCount,
    loadMore,
    showAllDeals,
    resultsRef,
    activeFilterCount,
    drawerOpened,
    openDrawer,
    closeDrawer,
  } = useContainer(initialType);

  const filterProps = {
    search,
    setSearch,
    type,
    setType,
    categoryId,
    toggleCategory,
    onSale,
    toggleOnSale,
    saleCount,
    typeCounts,
    activeFilterCount,
    clearFilters,
    categoryOptions,
  };

  return (
    <ClientLayout size={"100%"} p={0} hideFooterOnMobile>
      <Container size={"xl"} px={{ base: 12, sm: 24 }}>
        <Stack gap={16} pt={{ base: 14, md: 20 }} pb={{ base: 32, md: 44 }}>
          <ShopHeader />
          <FlashSaleSection onShopDeals={showAllDeals} />
          <div className="grid! grid-cols-1! items-start! gap-6! lg:grid-cols-[260px_1fr]! lg:gap-8!">
            {/* desktop filter sidebar */}
            <Box className="hidden! self-start! rounded-2xl! bg-surface! px-4! pt-4! pb-1! ring-1! ring-gray-200! lg:sticky! lg:top-24! lg:block! lg:max-h-[calc(100vh-7rem)]! lg:overflow-y-auto!">
              <ShopFilters {...filterProps} />
            </Box>

            <div ref={resultsRef} className="scroll-mt-24!">
              <ResultsToolbar
                total={total}
                search={search}
                setSearch={setSearch}
                sort={sort}
                setSort={setSort}
                appliedFilters={appliedFilters}
                clearFilters={clearFilters}
                openDrawer={openDrawer}
                quickFilters={
                  <QuickFilters
                    type={type}
                    setType={setType}
                    onSale={onSale}
                    toggleOnSale={toggleOnSale}
                    saleCount={saleCount}
                    typeCounts={categoryId ? undefined : typeCounts}
                  />
                }
              />

              {isLoading ? (
                <div
                  aria-busy
                  className="grid! grid-cols-2! gap-3! sm:gap-4! md:grid-cols-3! xl:grid-cols-4!"
                >
                  {Array.from({ length: 8 }, (_, i) => (
                    <div
                      key={i}
                      className="overflow-hidden! rounded-xl! bg-surface! ring-1! ring-gray-200!"
                    >
                      <Skeleton className="aspect-[4/3]! h-auto!" radius={0} />
                      <Stack gap={8} p={12}>
                        <Skeleton h={12} radius="sm" />
                        <Skeleton h={12} w="60%" radius="sm" />
                        <Skeleton h={18} w="45%" radius="sm" mt={4} />
                        <Skeleton h={32} radius="md" mt={6} />
                      </Stack>
                    </div>
                  ))}
                </div>
              ) : results.length === 0 ? (
                <Box className="rounded-2xl! bg-surface! px-6! py-16! text-center! ring-1! ring-gray-200!">
                  <Box className="mx-auto! mb-4! flex! h-14! w-14! items-center! justify-center! rounded-2xl! bg-hongbao-red-50! text-hongbao-red-600! dark:text-night-red!">
                    <StorefrontIcon size={26} weight="fill" />
                  </Box>
                  <Text fw={700} className="text-gray-900!">
                    {t("empty_title")}
                  </Text>
                  <Text size="sm" c="gray.6" className="mt-1!">
                    {t("empty_body")}
                  </Text>
                  <Button
                    onClick={clearFilters}
                    variant="light"
                    color="hongbao-red"
                    radius="xl"
                    className="mt-4!"
                  >
                    {t("clear_all_filters")}
                  </Button>
                </Box>
              ) : (
                <div
                  aria-busy={isRefreshing || undefined}
                  className={`grid! grid-cols-2! gap-3! sm:gap-4! md:grid-cols-3! xl:grid-cols-4! transition-opacity! duration-200! ${
                    isRefreshing ? "pointer-events-none! opacity-60!" : ""
                  }`}
                >
                  {results.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}

              {!isLoading && (
                <LoadMore
                  shown={shownCount}
                  total={total}
                  onLoadMore={loadMore}
                />
              )}
            </div>
          </div>
        </Stack>
      </Container>

      {/* mobile filter bottom sheet */}
      <Drawer
        opened={drawerOpened}
        onClose={closeDrawer}
        position="bottom"
        size="auto"
        radius="20px 20px 0 0"
        title={
          <Text fw={700} c="hongbao-red">
            {t("filters")}
          </Text>
        }
        classNames={{ body: "pb-6!" }}
      >
        <Stack gap={20}>
          <ShopFilters {...filterProps} showSearch={false} />
          {/* stays in reach however long the filter list gets */}
          <Button
            className="sticky! bottom-0! shadow-[0_-12px_12px_-4px_var(--mantine-color-body)]!"
            onClick={closeDrawer}
            size="md"
            radius="xl"
            color="hongbao-red"
            fullWidth
          >
            {t("show_results", { count: total })}
          </Button>
        </Stack>
      </Drawer>

      <MobileBottomNav items={publicBottomNavItems} />
    </ClientLayout>
  );
};

export default ShopPage;
