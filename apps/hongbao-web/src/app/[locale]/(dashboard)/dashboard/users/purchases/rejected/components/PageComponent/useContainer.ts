import usePurchaseOrders from "@/app/[locale]/(dashboard)/dashboard/users/purchases/hooks/usePurchaseOrders";

const useContainer = () =>
  usePurchaseOrders({
    url: "dashboard/purchases/rejected",
    // usePurchaseActions invalidates this key after approve / reject.
    queryKey: "purchase-rejected-list",
  });

export default useContainer;
