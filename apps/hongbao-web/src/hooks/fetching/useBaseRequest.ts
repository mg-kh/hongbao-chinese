import httpService from "@/utils/httpService";
import { useAuth } from "@clerk/nextjs";
import type { AxiosRequestConfig } from "axios";
import { useCallback } from "react";

export type TRequestConfig = AxiosRequestConfig & {
  /**
   * Set for API routes marked `@Public()`, which ignore the token. The
   * request then doesn't wait for Clerk to load, and without an
   * Authorization header the browser skips the CORS preflight.
   */
  isPublic?: boolean;
};

const useBaseRequest = () => {
  const { getToken } = useAuth();

  // Stable, so effects and callbacks that depend on it don't re-run.
  const request = useCallback(
    async <T>({ isPublic, ...config }: TRequestConfig) => {
      // The default Clerk session token: short-lived (about a minute,
      // refreshed by Clerk) and carries the `metadata.role` claim the API uses
      // to repair role drift. No custom JWT template to keep in step per Clerk
      // instance.
      const token = isPublic ? null : await getToken();
      const response = await httpService<T>({
        ...config,
        headers: {
          ...config.headers,
          ...(token && { Authorization: `Bearer ${token}` }),
        },
      });
      return response.data;
    },
    [getToken],
  );

  return { request };
};

export default useBaseRequest;
