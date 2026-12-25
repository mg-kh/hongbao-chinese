import { useAuth } from "@clerk/nextjs";
import useApiQuery from "@/hooks/fetching/useApiQuery";

export type TProfileRes = {
  id: string;
  name: string;
  imageUrl: string | null;
  bio: string | null;
  clerkId: string;
  email: string;
  role: string;
  createdAt: string;
};

/**
 * The signed-in user's own profile (`me`). Signed-out visitors get no profile
 * without a request (it would only 401). Mounted by the navbar and by every
 * product card; it changes through Settings, which invalidates it.
 */
const useProfile = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { data, isLoading } = useApiQuery<TProfileRes>({
    url: `me`,
    key: "profile",
    enabled: !!isSignedIn,
    staleTime: 5 * 60_000,
  });

  return {
    data,
    isLoading: !isLoaded || isLoading,
  };
};

export default useProfile;
