"use client";

import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";import { Link } from "@/i18n/navigation";
import ClientLayout from "@/layouts/ClientLayout/ClientLayout";
import { Anchor, Image, Text } from "@mantine/core";
import { useTranslations } from "next-intl";
import PurchaseBar from "./components/PurchaseBar/PurchaseBar";
import QuizCard from "./components/QuizCard/QuizCard";
import useContainer from "./useContainer";

const PageComponent = () => {
  const t = useTranslations("MockTestDetail.PageComponent");
  const { mockTestDetail, isLoading, inCart, handleBuyNow, handleToggleCart } =
    useContainer();

  if (isLoading) {
    return (
      <ClientLayout>
        <LoaderComponent wrapperClass="absolute -translate-y-1/2! top-1/2! -translate-x-1/2 left-1/2" />
      </ClientLayout>
    );
  }

  if (!mockTestDetail) {
    return (
      <ClientLayout>
        <div className="flex! flex-col! items-center! gap-3! py-24! text-center!">
          <Text fw={700} size="lg">
            {t("not_found")}
          </Text>
          <Anchor component={Link} href="/shop?type=mock-test" size="sm">
            {t("back_to_shop")}
          </Anchor>
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <div className="flex! flex-col! gap-6! py-5! md:py-8!">
        {/* breadcrumb */}
        <CustomBreadCrumb
          links={[
            { label: t("home"), href: "/", isActive: true },
            { label: t("shop"), href: "/shop?type=mock-test", isActive: true },
            { label: mockTestDetail.title, href: "", isActive: false },
          ]}
        />

        <div className="flex! flex-col! gap-9!">
          {/* header */}
          <div className="flex! flex-col! gap-3.5! w-full! lg:mx-auto! lg:w-2/3!">
            {mockTestDetail.imageUrl && (
              <Image
                src={mockTestDetail.imageUrl}
                alt={mockTestDetail.title}
                fit="cover"
                radius="lg"
                className="mb-2! aspect-video! w-full! ring-1! ring-gray-200!"
              />
            )}
            <Text
              fw={800}
              className="text-[1.75rem]! leading-tight! tracking-tight! sm:text-[2.25rem]!"
            >
              {mockTestDetail.title}
            </Text>
            {mockTestDetail.description && (
              <Text
                c="gray.6"
                className="whitespace-pre-line! leading-relaxed!"
              >
                {mockTestDetail.description}
              </Text>
            )}
            {mockTestDetail.category?.name && (
              <div className="flex! flex-col! gap-1!">
                <Text fw={700} size="lg">
                  {t("level")}
                </Text>
                <Text c="gray.7">{mockTestDetail.category.name}</Text>
              </div>
            )}
          </div>

          {/* test structure */}
          <div className="flex! flex-col! gap-4! w-full! lg:mx-auto! lg:w-2/3!">
            <Text fw={700} size="lg">
              {t("included_papers")}{" "}
              <Text span inherit c="gray.6">
                ({mockTestDetail.quizzes.length})
              </Text>
            </Text>
            {mockTestDetail.quizzes.length > 0 ? (
              <div className="grid! grid-cols-1! gap-3! sm:grid-cols-2! md:grid-cols-3!">
                {mockTestDetail.quizzes.map((quiz) => (
                  <QuizCard key={quiz.id} quiz={quiz} />
                ))}
              </div>
            ) : (
              <Text size="sm" c="gray.6">
                {t("outline_coming_soon")}
              </Text>
            )}
          </div>

          <PurchaseBar
            price={mockTestDetail.price ?? 0}
            perTime={mockTestDetail.perTime || 1}
            isFree={!mockTestDetail.price}
            inCart={inCart}
            onBuyNow={handleBuyNow}
            onToggleCart={handleToggleCart}
          />
        </div>
      </div>
    </ClientLayout>
  );
};

export default PageComponent;
