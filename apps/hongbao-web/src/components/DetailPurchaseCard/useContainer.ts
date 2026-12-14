import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

/** Actions for the detail page's purchase card. */
const useContainer = () => {
  const queryClient = useQueryClient();

  // The promotion just ended: refetch what's on screen so the list price
  // returns without a reload. Detail pages key their queries differently,
  // so refresh every active one rather than guess the key.
  const handlePromotionEnd = useCallback(() => {
    void queryClient.invalidateQueries({ refetchType: "active" });
  }, [queryClient]);

  return { handlePromotionEnd };
};

export default useContainer;
