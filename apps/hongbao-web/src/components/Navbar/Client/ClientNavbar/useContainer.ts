"use client";

import useSignOut from "@/hooks/auth/useSignOut";
import useProfile from "@/hooks/global-data-fetching/useProfile";
import { useDisclosure, useWindowScroll } from "@mantine/hooks";

/** Navbar state: profile, mobile drawer, and whether the page is scrolled
 *  (the glass bar tightens into a compact capsule once content slides under). */
const useContainer = () => {
  const [menuOpened, { open: openMenu, close: closeMenu }] =
    useDisclosure(false);
  const { data: user } = useProfile();
  const [scroll] = useWindowScroll();
  const { handleSignOut, isSigningOut } = useSignOut();

  return {
    user,
    menuOpened,
    openMenu,
    closeMenu,
    scrolled: scroll.y > 8,
    handleSignOut,
    isSigningOut,
  };
};

export default useContainer;
