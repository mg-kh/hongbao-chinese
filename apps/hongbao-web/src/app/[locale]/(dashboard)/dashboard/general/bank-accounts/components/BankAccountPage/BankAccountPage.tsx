import CustomBreadCrumb from "@/components/CustomBreadCrumb/CustomBreadCrumb";
import BooleanChip from "@/components/BooleanChip/BooleanChip";
import CustomTable from "@/components/CustomTable/CustomTable";
import { DASHBOARD } from "@/constants/DashboardRoutes";
import {
  ActionIcon,
  Box,
  Button,
  Group,
  Image,
  Stack,
  Text,
} from "@mantine/core";
import { IconPencil, IconPlus } from "@tabler/icons-react";
import { TBankAccountRes } from "@/app/[locale]/(dashboard)/dashboard/general/types/general.type";
import EditDrawer from "@/app/[locale]/(dashboard)/dashboard/general/bank-accounts/components/EditDrawer/EditDrawer";
import useContainer from "@/app/[locale]/(dashboard)/dashboard/general/bank-accounts/components/BankAccountPage/useContainer";

const BankAccountPage = () => {
  const { open, opened, bankAccounts, isLoading } = useContainer();

  return (
    <>
      <Stack p={10}>
        <Group justify="space-between">
          <CustomBreadCrumb
            title="Bank Accounts"
            links={[
              { label: "Dashboard", href: DASHBOARD, isActive: true },
              { label: "Bank Accounts", href: "", isActive: false },
            ]}
          />
          <Button leftSection={<IconPlus />} onClick={() => open()}>
            Add Bank Account
          </Button>
        </Group>

        <Text size="sm" c="dimmed">
          Active accounts are shown to users at checkout as the place to
          transfer payment, in the order below.
        </Text>

        <Box>
          <CustomTable<TBankAccountRes>
            isLoading={isLoading}
            onTableRowClick={(d) => open(d.id)}
            rows={bankAccounts}
            columns={[
              {
                id: "qr",
                header: "QR",
                element: (v) =>
                  v.qrImageUrl ? (
                    <Image
                      src={v.qrImageUrl}
                      alt={`${v.bankName} QR`}
                      w={40}
                      h={40}
                      radius="sm"
                      fit="contain"
                    />
                  ) : (
                    <>-</>
                  ),
              },
              {
                id: "bankName",
                header: "Bank / Wallet",
                element: (v) => <Text>{v.bankName}</Text>,
              },
              {
                id: "accountName",
                header: "Account Name",
                element: (v) => <>{v.accountName}</>,
              },
              {
                id: "accountNumber",
                header: "Account / Phone No.",
                element: (v) => <>{v.accountNumber}</>,
              },
              {
                id: "sortOrder",
                header: "Order",
                element: (v) => <>{v.sortOrder}</>,
              },
              {
                id: "status",
                header: "Status",
                element: (v) => (
                  <BooleanChip
                    value={v.isActive}
                    trueLabel="Active"
                    falseLabel="Inactive"
                  />
                ),
              },
              {
                id: "action",
                header: "Actions",
                headerClass: "text-right!",
                element: (v) => (
                  <Group justify="end">
                    <ActionIcon
                      onClick={(e) => {
                        e.stopPropagation();
                        open(v.id);
                      }}
                      variant="transparent"
                    >
                      <IconPencil />
                    </ActionIcon>
                  </Group>
                ),
              },
            ]}
          />
        </Box>
      </Stack>
      {opened && <EditDrawer />}
    </>
  );
};

export default BankAccountPage;
