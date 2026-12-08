import FilterBar from "@/components/FilterBar/FilterBar";
import DateRangeInput from "@/components/Inputs/DateRangeInput/DateRangeInput";
import { Select, TextInput } from "@mantine/core";
import { IconSearch } from "@tabler/icons-react";
import { TPurchaseOrders } from "@/app/[locale]/(dashboard)/dashboard/users/purchases/hooks/usePurchaseOrders";

type Props = Pick<
  TPurchaseOrders,
  | "total"
  | "isLoading"
  | "isFetching"
  | "searchInputProps"
  | "dateRange"
  | "handleDateRangeChange"
  | "bankAccountId"
  | "bankAccountOptions"
  | "isBankAccountsLoading"
  | "handleBankAccountChange"
  | "hasFilters"
  | "clearFilters"
>;

/** Search, order date and payment method filters shared by every purchases tab. */
const PurchaseFilters = ({
  total,
  isLoading,
  isFetching,
  searchInputProps,
  dateRange,
  handleDateRangeChange,
  bankAccountId,
  bankAccountOptions,
  isBankAccountsLoading,
  handleBankAccountChange,
  hasFilters,
  clearFilters,
}: Props) => {
  return (
    <FilterBar
      total={total}
      noun={["order", "orders"]}
      isLoading={isLoading}
      isFetching={isFetching}
      hasFilters={hasFilters}
      onClear={clearFilters}
    >
      <TextInput
        label="Search"
        placeholder="User, order no, txn no or product ID, then Enter"
        leftSection={<IconSearch size={16} />}
        {...searchInputProps}
      />
      <DateRangeInput
        label="Order date"
        w="100%"
        value={dateRange}
        onChange={handleDateRangeChange}
      />
      <Select
        label="Payment method"
        placeholder={isBankAccountsLoading ? "Loading..." : "All methods"}
        data={bankAccountOptions}
        value={bankAccountId}
        onChange={handleBankAccountChange}
        searchable
        clearable
        nothingFoundMessage="No matching method"
      />
    </FilterBar>
  );
};

export default PurchaseFilters;
