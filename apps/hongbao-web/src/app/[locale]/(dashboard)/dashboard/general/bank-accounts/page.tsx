"use client";

import EditDrawerProvider from "@/providers/EditDrawerProvider";
import BankAccountPage from "./components/BankAccountPage/BankAccountPage";

const BankAccounts = () => {
  return (
    <EditDrawerProvider>
      <BankAccountPage />
    </EditDrawerProvider>
  );
};

export default BankAccounts;
