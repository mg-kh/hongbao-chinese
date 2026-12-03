"use client";

import EnrollmentRow from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/EnrollmentRow/EnrollmentRow";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/PageComponent/useContainer";
import UserCouponsSection from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserCouponsSection/UserCouponsSection";
import UserPurchaseRow from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserPurchaseRow/UserPurchaseRow";
import { ROLE_COLOR } from "@/app/[locale]/(dashboard)/dashboard/users/constants/user.constants";
import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import DetailSection from "@/components/DetailSection/DetailSection";
import InfoRow from "@/components/InfoRow/InfoRow";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { DASHBOARD, USERS } from "@/constants/DashboardRoutes";
import { Avatar, Badge, Paper, Text } from "@mantine/core";
import {
  GraduationCapIcon,
  IdentificationCardIcon,
  ReceiptIcon,
} from "@phosphor-icons/react";

const PageComponent = () => {
  const { user, isLoading, isError, joinedAt, joinedAgo } = useContainer();

  const breadcrumb = (
    <CustomBreadCrumb
      title={user?.name ?? "User detail"}
      links={[
        { label: "Dashboard", href: DASHBOARD, isActive: true },
        { label: "Users", href: USERS, isActive: true },
        { label: user?.name ?? "Detail", href: "", isActive: false },
      ]}
    />
  );

  if (isLoading) {
    return (
      <div className="flex flex-col gap-3 p-2.5">
        {breadcrumb}
        <LoaderComponent />
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="flex flex-col gap-3 p-2.5">
        {breadcrumb}
        <Paper
          withBorder
          bdrs={16}
          className="flex! flex-col! items-center! border-dashed! border-gray-300! bg-gray-50/60! py-12!"
        >
          <Text size="sm" c="dimmed" fw={500}>
            User not found
          </Text>
        </Paper>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3 p-2.5">
      {breadcrumb}

      {/* ---------- header: avatar · name · role ---------- */}
      <Paper withBorder bdrs={12} className="border-gray-200! px-4! py-3!">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar
            src={user.imageUrl}
            name={user.name}
            color="initials"
            radius="xl"
            size="lg"
          />
          <div className="flex min-w-0 flex-col gap-0.5">
            <div className="flex min-w-0 flex-wrap items-center gap-2">
              <Text size="lg" fw={700} c="gray.9" lineClamp={1}>
                {user.name}
              </Text>
              <Badge
                size="sm"
                variant="light"
                radius="sm"
                color={ROLE_COLOR[user.role]}
              >
                {user.role}
              </Badge>
            </div>
            <Text size="sm" c="gray.6" className="break-all!">
              {user.email}
            </Text>
            <Text size="xs" c="gray.5">
              Joined {joinedAt} · {joinedAgo}
            </Text>
          </div>
        </div>
      </Paper>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {/* ---------- left: enrollments + purchases ---------- */}
        <div className="flex flex-col gap-3 lg:col-span-2">
          <DetailSection
            title="Enrollments"
            icon={<GraduationCapIcon size={14} />}
            extra={
              <Badge size="sm" variant="light" color="gray" radius="sm">
                {user._count.enrollments}
              </Badge>
            }
          >
            {user.enrollments.length ? (
              <div className="flex flex-col divide-y divide-gray-100">
                {user.enrollments.map((e) => (
                  <EnrollmentRow key={e.id} enrollment={e} />
                ))}
              </div>
            ) : (
              <Text size="sm" c="dimmed" className="py-4! text-center!">
                No enrollments yet
              </Text>
            )}
          </DetailSection>

          <DetailSection
            title="Purchases"
            icon={<ReceiptIcon size={14} />}
            extra={
              <Badge size="sm" variant="light" color="gray" radius="sm">
                {user._count.purchases}
              </Badge>
            }
          >
            {user.purchases.length ? (
              <div className="flex flex-col divide-y divide-gray-100">
                {user.purchases.map((p) => (
                  <UserPurchaseRow key={p.id} purchase={p} />
                ))}
              </div>
            ) : (
              <Text size="sm" c="dimmed" className="py-4! text-center!">
                No purchases yet
              </Text>
            )}
          </DetailSection>
        </div>

        {/* ---------- right: account ---------- */}
        <div className="flex flex-col gap-3">
          <DetailSection
            title="Account"
            icon={<IdentificationCardIcon size={14} />}
          >
            <div className="flex flex-col gap-3">
              <InfoRow label="User ID">
                <CopyableText value={user.id} />
              </InfoRow>
              <InfoRow label="Clerk ID">
                <CopyableText value={user.clerkId} />
              </InfoRow>
              <InfoRow label="Email">
                <CopyableText value={user.email} />
              </InfoRow>
              <InfoRow label="Coupons redeemed">
                {user._count.couponRedemptions}
              </InfoRow>
            </div>
          </DetailSection>

          <UserCouponsSection userId={user.id} coupons={user.coupons} />
        </div>
      </div>
    </div>
  );
};

export default PageComponent;
