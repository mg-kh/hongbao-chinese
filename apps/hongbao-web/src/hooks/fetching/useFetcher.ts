import createHttpService from "@/utils/createHttpService";
import { useAuth } from "@clerk/nextjs";

const useFetcher = () => {
  const { getToken } = useAuth();

  // The default Clerk session token: short-lived (about a minute, refreshed
  // by Clerk) and carries the `metadata.role` claim the API uses to repair
  // role drift. No custom JWT template to keep in step per Clerk instance.
  const HttpService = createHttpService(() => getToken());

  return { HttpService };
};

export default useFetcher;
