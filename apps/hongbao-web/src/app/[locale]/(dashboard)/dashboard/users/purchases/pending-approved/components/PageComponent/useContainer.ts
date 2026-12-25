import usePurchaseOrders from "@/app/[locale]/(dashboard)/dashboard/users/purchases/hooks/usePurchaseOrders";

const useContainer = () =>
  usePurchaseOrders({
    url: "dashboard/purchases/pending-approved",
    // usePurchaseActions invalidates this key after approve / reject.
    queryKey: "purchase-pending-approved-list",
  });

export default useContainer;
