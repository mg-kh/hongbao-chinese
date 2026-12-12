"use client";

import { useCallback, useMemo, useState } from "react";
import {
  TURNSTILE_HEADER,
  TURNSTILE_SITE_KEY,
} from "@/components/Turnstile/TurnstileWidget";

/**
 * State for a TurnstileWidget: the current token, whether the form may be
 * submitted, the request headers to send, and reset() to get a new token
 * after each submit (tokens are single-use).
 */
const useTurnstile = () => {
  const [token, setToken] = useState<string | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const enabled = Boolean(TURNSTILE_SITE_KEY);

  const reset = useCallback(() => {
    setToken(null);
    setResetKey((k) => k + 1);
  }, []);

  const headers = useMemo<Record<string, string> | undefined>(
    () => (token ? { [TURNSTILE_HEADER]: token } : undefined),
    [token],
  );

  return {
    enabled,
    token,
    isVerified: !enabled || Boolean(token),
    headers,
    widgetProps: { onTokenChange: setToken, resetKey },
    reset,
  };
};

export default useTurnstile;
