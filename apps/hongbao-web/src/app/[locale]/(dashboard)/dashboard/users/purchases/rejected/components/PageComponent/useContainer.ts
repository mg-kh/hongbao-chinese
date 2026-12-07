import usePurchaseOrders from "../../../hooks/usePurchaseOrders";

const useContainer = () =>
  usePurchaseOrders({
    url: "dashboard/purchases/rejected",
    // usePurchaseActions invalidates this key after approve / reject.
    queryKey: "purchase-rejected-list",
  });

export default useContainer;
