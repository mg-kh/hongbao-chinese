"use client";

import { useAuth } from "@clerk/nextjs";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";

/**
 * Clears the React Query cache whenever the signed-in user changes without
 * our sign-out button: the session expired, the user signed out in another
 * tab, or another account signed in. Query keys like "profile" aren't tied to
 * a user, so cached data would otherwise show the previous user's details.
 */
const AuthStateReset = () => {
  const { isLoaded, userId } = useAuth();
  const queryClient = useQueryClient();
  const previous = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    if (!isLoaded) return;
    const current = userId ?? null;
    if (previous.current !== undefined && previous.current !== current) {
      queryClient.clear();
    }
    previous.current = current;
  }, [isLoaded, userId, queryClient]);

  return null;
};

export default AuthStateReset;
