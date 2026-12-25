import useBankAccounts from "@/app/[locale]/(dashboard)/dashboard/hooks/data-fetching/useBankAccounts";

/**
 * Payment method filter options from the bank accounts list. Values are
 * account ids (orders store `bankAccountId`); bank names aren't unique, so the
 * label adds the account number and marks inactive accounts.
 */
const useBankAccountOptions = () => {
  const { data, isLoading } = useBankAccounts();

  const bankAccountOptions = data.map((a) => ({
    value: a.id,
    label: `${a.bankName} · ${a.accountNumber}${a.isActive ? "" : " (inactive)"}`,
  }));

  return { bankAccountOptions, isBankAccountsLoading: isLoading };
};

export default useBankAccountOptions;
