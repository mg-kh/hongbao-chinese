import useMyCourses from "@/hooks/global-data-fetching/useMyCourses";

const useContainer = () => {
  const { coursesRes, isLoading, isFetching, page, setPage, totalPages } =
    useMyCourses("mock-test");

  return {
    isLoading,
    isFetching,
    page,
    setPage,
    totalPages,
    mockTests: coursesRes,
  };
};

export default useContainer;
