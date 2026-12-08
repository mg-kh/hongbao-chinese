"use client";

import { currencyFormatter } from "@/utils/currencyFormatter";
import {
  Alert,
  Box,
  CopyButton,
  Group,
  Image,
  Skeleton,
  Stack,
  Text,
} from "@mantine/core";
import { CheckIcon, CopyIcon } from "@phosphor-icons/react";
import { useTranslations } from "next-intl";
import { Controller } from "react-hook-form";
import useContainer from "@/app/[locale]/shop/checkout/components/CheckoutSteps/components/PaymentMethod/useContainer";

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({
  label,
  children,
}) => (
  <Group justify="space-between" gap={12} wrap="nowrap">
    <Text size="sm" c="gray.6" className="shrink-0!">
      {label}
    </Text>
    {children}
  </Group>
);

const PaymentMethod = () => {
  const t = useTranslations("Checkout.PaymentMethod");
  const { control, total, accounts, isLoading, isError } = useContainer();

  return (
    <Stack gap={16}>
      <Stack gap={2}>
        <Text fw={700} size="md">
          {t("title")}
        </Text>
        <Text size="sm" c="gray.6">
          {t("subtitle")}
        </Text>
      </Stack>

      <Group
        justify="space-between"
        wrap="nowrap"
        className="rounded-xl! bg-hongbao-red-50! px-4! py-3!"
      >
        <Text size="sm" fw={600} c="gray.7">
          {t("amount_to_pay")}
        </Text>
        <Text fw={800} c="hongbao-red" className="text-xl!">
          {currencyFormatter({ value: total, currencySample: "MMK" })}
        </Text>
      </Group>

      {isLoading ? (
        <Stack gap={12}>
          <Skeleton h={30} w={200} radius="xl" />
          <Skeleton h={160} radius="md" />
        </Stack>
      ) : !accounts.length ? (
        <Alert color={isError ? "red" : "yellow"} variant="light">
          {t(isError ? "load_error" : "no_accounts")}
        </Alert>
      ) : (
        <Controller
          control={control}
          name="bank_account_id"
          render={({ field: { value, onChange } }) => {
            const selected =
              accounts.find((a) => a.id === value) ?? accounts[0];

            return (
              <Stack gap={12}>
                {/* account picker */}
                <div className="flex! gap-2! overflow-x-auto! [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                  {accounts.map((a) => {
                    const active = selected.id === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => onChange(a.id)}
                        aria-pressed={active}
                        className={`shrink-0! rounded-full! border! px-4! py-1.5! text-xs! font-bold! cursor-pointer! transition-colors! duration-200! ${
                          active
                            ? "border-hongbao-red-500! bg-hongbao-red-500! text-white!"
                            : "border-gray-200! bg-surface! text-gray-600! hover:border-hongbao-red-200! hover:text-hongbao-red-600! dark:hover:text-night-red!"
                        }`}
                      >
                        {a.bankName}
                      </button>
                    );
                  })}
                </div>

                {/* selected account */}
                <Box className="rounded-xl! p-4! ring-1! ring-gray-200!">
                  <Text
                    size="11px"
                    fw={700}
                    c="gray.5"
                    className="uppercase! tracking-[0.1em]!"
                  >
                    {t("transfer_to")}
                  </Text>

                  <div className="mt-3! flex! flex-col! items-center! gap-4! sm:flex-row! sm:items-start!">
                    {selected.qrImageUrl && (
                      <Image
                        src={selected.qrImageUrl}
                        alt={t("qr_alt", { wallet: selected.bankName })}
                        loading="lazy"
                        className="w-full! max-w-[172px]! shrink-0! rounded-lg! ring-1! ring-gray-200!"
                      />
                    )}

                    <Stack gap={12} className="w-full! min-w-0!">
                      <Row label={t("wallet")}>
                        <Text fw={700} size="sm">
                          {selected.bankName}
                        </Text>
                      </Row>
                      <Row label={t("account_name")}>
                        <Text fw={700} size="sm" lineClamp={1}>
                          {selected.accountName}
                        </Text>
                      </Row>
                      <Row label={t("account_number")}>
                        <Group gap={6} wrap="nowrap" className="min-w-0!">
                          <Text fw={700} size="sm" lineClamp={1}>
                            {selected.accountNumber}
                          </Text>
                          <CopyButton value={selected.accountNumber}>
                            {({ copied, copy }) => (
                              <button
                                type="button"
                                onClick={copy}
                                aria-label={t("copy_aria", {
                                  label: t("account_number"),
                                })}
                                className={`flex! h-7! w-7! shrink-0! items-center! justify-center! rounded-md! transition-colors! duration-150! cursor-pointer! ${
                                  copied
                                    ? "text-green-600! dark:text-night-green!"
                                    : "text-gray-400! hover:bg-gray-100! hover:text-hongbao-red-600! dark:hover:text-night-red!"
                                }`}
                              >
                                {copied ? (
                                  <CheckIcon size={14} weight="bold" />
                                ) : (
                                  <CopyIcon size={14} />
                                )}
                              </button>
                            )}
                          </CopyButton>
                        </Group>
                      </Row>
                      {selected.note && (
                        <Text
                          size="xs"
                          c="gray.6"
                          className="whitespace-pre-line!"
                        >
                          {selected.note}
                        </Text>
                      )}
                    </Stack>
                  </div>
                </Box>
              </Stack>
            );
          }}
        />
      )}
    </Stack>
  );
};

export default PaymentMethod;
