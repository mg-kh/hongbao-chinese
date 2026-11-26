"use client";

import { ColorSchemeScript } from "@mantine/core";
import { ComponentProps, useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * Renders Mantine's ColorSchemeScript only during SSR / hydration.
 *
 * The root layout lives under `[locale]`, so switching language remounts it on
 * the client. React 19 warns when a <script> is created client-side (it never
 * executes there anyway), so we skip it on client-only mounts. The inline
 * script has already run on the initial page load, and MantineProvider keeps
 * the color scheme attribute in sync afterwards.
 */
const SafeColorSchemeScript = (
  props: ComponentProps<typeof ColorSchemeScript>,
) => {
  const isServerOrHydrating = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );

  if (!isServerOrHydrating) return null;

  return <ColorSchemeScript {...props} />;
};

export default SafeColorSchemeScript;
