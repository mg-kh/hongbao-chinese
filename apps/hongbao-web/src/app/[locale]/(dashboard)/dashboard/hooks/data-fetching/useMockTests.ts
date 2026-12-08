import useApiQuery from "@/hooks/fetching/useApiQuery";
import { map } from "lodash";
import { useMemo } from "react";
import { TMockTestRes } from "@/app/[locale]/(dashboard)/dashboard/assets/mock-tests/types/mock-test.type";

const useMockTests = () => {
  const {
    data: mockTestRes,
    isLoading,
    isFetching,
  } = useApiQuery<{ data: TMockTestRes[] }, TMockTestRes[]>({
    url: `dashboard/mock-test`,
    key: "mock-test",
    select: (data) => data?.data,
  });

  const mockTestDropdownData = useMemo(() => {
    return map(mockTestRes, (m) => ({
      label: m.title,
      value: m.id,
    }));
  }, [mockTestRes]);

  return {
    data: mockTestRes || [],
    mockTestDropdownData: mockTestDropdownData || [],
    isLoading,
    isFetching,
  };
};

export default useMockTests;
