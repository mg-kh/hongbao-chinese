import usePurchaseOrders from "../../../hooks/usePurchaseOrders";

const useContainer = () =>
  usePurchaseOrders({
    url: "dashboard/purchases/approved",
    // usePurchaseActions invalidates this key after approve / reject.
    queryKey: "purchase-approved-list",
  });

export default useContainer;
