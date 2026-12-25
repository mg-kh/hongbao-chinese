import {
  useInfiniteQuery,
  type UseInfiniteQueryOptions,
  type UseInfiniteQueryResult,
} from "@tanstack/react-query";
import { type Method } from "axios";
import useBaseRequest from "@/hooks/fetching/useBaseRequest";

interface UseApiInfiniteQueryProps<
  TQueryFnData = unknown,
  TData = TQueryFnData,
  TPageParam = unknown,
> extends Omit<
  UseInfiniteQueryOptions<
    TQueryFnData,
    Error,
    TData,
    readonly unknown[],
    TPageParam
  >,
  "queryKey" | "queryFn"
> {
  key?: string | readonly unknown[];
  url: string;
  method?: Method;
  params?: Record<string, unknown> | URLSearchParams;
  /** For `@Public()` API routes: skips the token (see `useBaseRequest`). */
  isPublic?: boolean;
}

function useApiInfiniteQuery<
  TQueryFnData = unknown,
  TData = TQueryFnData,
  TPageParam = unknown,
>({
  key,
  url,
  method = "GET",
  params,
  isPublic,
  enabled = true,
  ...options
}: UseApiInfiniteQueryProps<
  TQueryFnData,
  TData,
  TPageParam
>): UseInfiniteQueryResult<TData, Error> {
  const { request } = useBaseRequest();

  const serializedParams =
    params instanceof URLSearchParams
      ? Object.fromEntries(params.entries())
      : params;

  return useInfiniteQuery<
    TQueryFnData,
    Error,
    TData,
    readonly unknown[],
    TPageParam
  >({
    queryKey: Array.isArray(key)
      ? key
      : [key ?? url, method, JSON.stringify(serializedParams ?? {})],
    queryFn: ({ pageParam }) =>
      request<TQueryFnData>({
        url,
        method,
        params: { ...serializedParams, page: pageParam },
        isPublic,
      }),
    enabled,
    ...options,
  });
}

export default useApiInfiniteQuery;
