const REDIRECT_URL_PARAM_NAME = "next";
import { Route } from "next";
import { useRouter, useSearchParams } from "next/navigation";

function useRedirectUrl() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // @ts-expect-error redirect url can be anything so yeah, let's lie to ourselves for today 
  const redirectUrl:Route = searchParams.get(REDIRECT_URL_PARAM_NAME) || "/";
  const goToRedirectUrl = () => router.push(redirectUrl);
  return { redirectUrl, goToRedirectUrl };
}

export default useRedirectUrl;

