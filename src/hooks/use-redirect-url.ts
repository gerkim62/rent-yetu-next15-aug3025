const REDIRECT_URL_PARAM_NAME = "next";
import { useRouter, useSearchParams } from "next/navigation";

function useRedirectUrl() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const redirectUrl = searchParams.get(REDIRECT_URL_PARAM_NAME) || "/";
  const goToRedirectUrl = () => router.push(redirectUrl);
  return { redirectUrl, goToRedirectUrl };
}

export default useRedirectUrl;
