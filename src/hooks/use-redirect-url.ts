const REDIRECT_URL_PARAM_NAME = "next";
import { useRouter, useSearchParams } from "next/navigation";

function useRedirectUrl() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectUrl = searchParams.get(REDIRECT_URL_PARAM_NAME) || "/";
  //@ts-expect-error searchParams can't be validated as safe URL, they could be changed manually anyways
  const goToRedirectUrl = () => router.push(redirectUrl);
  return { redirectUrl, goToRedirectUrl };
}

export default useRedirectUrl;
