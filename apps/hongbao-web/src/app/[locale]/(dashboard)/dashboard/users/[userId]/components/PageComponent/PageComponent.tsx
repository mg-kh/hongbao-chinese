"use client";

import AccessSection from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/AccessSection/AccessSection";
import AssignAccessModal from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/AssignAccessModal/AssignAccessModal";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/PageComponent/useContainer";
import UserPromoCodesSection from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserPromoCodesSection/UserPromoCodesSection";
import UserHeader from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserHeader/UserHeader";
import UserPurchaseRow from "@/app/[locale]/(dashboard)/dashboard/users/[userId]/components/UserPurchaseRow/UserPurchaseRow";
import CopyableText from "@/components/CopyableText/CopyableText";
import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import DetailSection from "@/components/DetailSection/DetailSection";
import InfoRow from "@/components/InfoRow/InfoRow";
import LoaderComponent from "@/components/LoaderComponent/LoaderComponent";
import { DASHBOARD, USERS } from "@/constants/DashboardRoutes";
import { Badge, Paper, Text } from "@mantine/core";
import { IdentificationCardIcon, ReceiptIcon } from "@phosphor-icons/react";

const PageComponent = () => {
  const {
    user,
    isLoading,
    isError,
    joinedAt,
    joinedAgo,
    accesses,
    stats,
    assign,
    openAssign,
    openExtend,
    closeAssign,
  } = useContainer();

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

      <UserHeader
        user={user}
        joinedAt={joinedAt}
        joinedAgo={joinedAgo}
        stats={stats}
        onAssign={openAssign}
      />

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        {/* ---------- left: access + purchases ---------- */}
        <div className="flex flex-col gap-3 lg:col-span-2">
          <AccessSection
            userId={user.id}
            accesses={accesses}
            onAssign={openAssign}
            onExtend={openExtend}
          />

          <DetailSection
            title="Purchases"
            icon={<ReceiptIcon size={14} />}
            extra={
              <Badge size="sm" variant="light" color="gray">
                {user.purchases.length}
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
            </div>
          </DetailSection>

          <UserPromoCodesSection
            userId={user.id}
            promoCodes={user.promoCodes}
          />
        </div>
      </div>

      <AssignAccessModal
        userId={user.id}
        userName={user.name}
        opened={assign.opened}
        onClose={closeAssign}
        preset={assign.preset}
        accesses={accesses}
      />
    </div>
  );
};

export default PageComponent;
