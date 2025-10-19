import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import { useRouter, useSearchParams } from "next/navigation";

function useRedirectUrl() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const redirectUrl = searchParams.get(REDIRECT_URL_PARAM_NAME) || "/home";
  const goToRedirectUrl = () => router.push(redirectUrl);
  return { redirectUrl, goToRedirectUrl };
}

export default useRedirectUrl;
