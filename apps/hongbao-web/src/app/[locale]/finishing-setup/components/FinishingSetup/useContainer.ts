import useSignOut from "@/hooks/auth/useSignOut";
import useMutationQuery from "@/hooks/fetching/useMutationQuery";
import { TRole } from "@/types/roles";
import { authUrls } from "@/utils/auth/locale";
import { toSafeRedirect } from "@/utils/auth/safeRedirect";
import { useSession } from "@clerk/nextjs";
import { useLocale } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

type TStatus = "working" | "failed";

/** Reads the role from a session token (a JWT) without checking it. */
const roleFromToken = (token: string | null): TRole | undefined => {
  const payload = token?.split(".")[1];
  if (!payload) return undefined;
  try {
    const json = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    const claims = JSON.parse(json) as { metadata?: { role?: TRole } };
    return claims.metadata?.role;
  } catch {
    return undefined;
  }
};

/**
 * Right after sign-up, the session token has no role: Clerk issued it before
 * our API gave the user one, and only refreshes it about every 60 seconds.
 * This:
 *  1. calls `me/sync`: the API creates the user if missing and copies their
 *     role to Clerk;
 *  2. asks Clerk for a fresh session token, which now carries the role
 *     (proxy.ts reads it from the session cookie);
 *  3. goes back to the page the user wanted (a full page load, so proxy.ts
 *     sees the new cookie).
 * If the role is still missing, it shows an error instead of looping.
 */
const useContainer = () => {
  const locale = useLocale();
  const searchParams = useSearchParams();
  const { session, isLoaded } = useSession();
  const { handleSignOut } = useSignOut();
  const [status, setStatus] = useState<TStatus>("working");
  const started = useRef(false);

  const { mutateAsync: syncAccount } = useMutationQuery<{ role: TRole }, void>({
    url: "me/sync",
  });

  const finishSetup = useCallback(async () => {
    if (!session) return;
    setStatus("working");
    try {
      await syncAccount();
      const token = await session.getToken({ skipCache: true });
      if (!roleFromToken(token)) throw new Error("Session has no role yet");

      const target = toSafeRedirect(
        searchParams.get("redirect_url"),
        window.location.origin,
        authUrls(locale).home,
      );
      window.location.replace(target);
    } catch {
      setStatus("failed");
    }
  }, [session, syncAccount, searchParams, locale]);

  useEffect(() => {
    if (!isLoaded || started.current) return;
    started.current = true;
    // proxy.ts only lets signed-in users reach this page.
    void finishSetup();
  }, [isLoaded, finishSetup]);

  return { status, retry: finishSetup, handleSignOut };
};

export default useContainer;
