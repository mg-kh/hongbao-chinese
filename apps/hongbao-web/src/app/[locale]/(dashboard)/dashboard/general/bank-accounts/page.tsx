"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import BankAccountPage from "@/app/[locale]/(dashboard)/dashboard/general/bank-accounts/components/BankAccountPage/BankAccountPage";

const BankAccounts = () => {
  return (
    <EditDrawerProvider>
      <BankAccountPage />
    </EditDrawerProvider>
  );
};

export default BankAccounts;
