import usePurchaseOrders from "@/app/[locale]/(dashboard)/dashboard/users/purchases/hooks/usePurchaseOrders";

const useContainer = () =>
  usePurchaseOrders({
    url: "dashboard/purchases/approved",
    // usePurchaseActions invalidates this key after approve / reject.
    queryKey: "purchase-approved-list",
  });

export default useContainer;
