import { clerkAppearance } from "@/utils/auth/clerkAppearance";
import { authUrls } from "@/utils/auth/locale";
import { ClerkProvider } from "@clerk/nextjs";
import React from "react";

interface Props {
  locale: string;
  children: React.ReactNode;
}

/**
 * Clerk's sign-in / sign-up links and redirects stay in the user's language
 * (the NEXT_PUBLIC_CLERK_* env URLs have no locale).
 */
const CustomClerkProvider: React.FC<Props> = ({ locale, children }) => {
  const urls = authUrls(locale);
  return (
    <ClerkProvider
      appearance={clerkAppearance}
      signInUrl={urls.signIn}
      signUpUrl={urls.signUp}
      signInFallbackRedirectUrl={urls.home}
      signUpFallbackRedirectUrl={urls.home}
      afterSignOutUrl={urls.home}
    >
      {children}
    </ClerkProvider>
  );
};

export default CustomClerkProvider;
