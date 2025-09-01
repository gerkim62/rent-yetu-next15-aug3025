import { useSessionStorage } from "@uidotdev/usehooks";
import { usePathname, useSearchParams } from "next/navigation";
import { useRouter } from "nextjs-toploader/app";
import { useEffect, useState } from "react";

const DEFAULT_INITIAL_PAGE_PARAM = "___lander";

type UseBackOptions = {
  // example: you are on home page. does not make much sense to provide a back button (depends on your app)
  // visiting a route in this array will disable the back button
  // optional, default is []
  cantBackAfterPaths?: string[];

  // in case you have multiple instances of this hook, and to avoid confilcts with other keys in your app
  // optional, default is ""
  storageKeyPrefix?: string;

  // optional, default is "___lander", to avoid conflicts with other query params in your app
  initialPageParam?: string;
};

const useBack = ({
  cantBackAfterPaths = [],
  storageKeyPrefix = "",
  initialPageParam = DEFAULT_INITIAL_PAGE_PARAM,
}: UseBackOptions = {}) => {
  const [canGoBack, setCanGoBack] = useState(false);
  const [navigating, setNavigating] = useState(false);

  const [initialPageQueryWasAdded, setInitialPageQueryWasAdded] =
    useSessionStorage(`${storageKeyPrefix}query-was-added`, false);

  const pathname = usePathname();
  const { back, replace } = useRouter();
  const searchParams = useSearchParams();

  const [initialPath] = useSessionStorage(
    `${storageKeyPrefix}initial-path`,
    pathname
  );

  // Add query param on first visit
  useEffect(() => {
    const isInitialPageParamPresent = searchParams.has(initialPageParam);

    if (
      !isInitialPageParamPresent &&
      pathname === initialPath &&
      !initialPageQueryWasAdded
    ) {
      const currentUrl = new URL(window.location.href);

      // Update query parameters
      currentUrl.searchParams.set(initialPageParam, "true");

      // Replace the URL while preserving all components
      replace(currentUrl.toString());

      // Mark that the initial page query was added
      setInitialPageQueryWasAdded(true);
    }
  }, [
    initialPageParam,
    initialPath,
    pathname,
    initialPageQueryWasAdded,
    replace,
    searchParams,
    setInitialPageQueryWasAdded,
  ]);

  useEffect(() => {
    const isCantBackPath = cantBackAfterPaths.includes(pathname);
    const isInitialPageParamPresent = searchParams.has(initialPageParam);
    const isInitialPath = pathname === initialPath;

    // Can't go back if:
    // 1. Current path is in cantBackAfterPaths, OR
    // 2. We're on initial path AND the initial page param is present
    setCanGoBack(
      !(isCantBackPath || (isInitialPath && isInitialPageParamPresent))
    );
  }, [
    cantBackAfterPaths,
    initialPageParam,
    initialPath,
    pathname,
    searchParams,
  ]);

  // listen navigation changes
  useEffect(() => {
    setNavigating(false);
  }, [pathname]);
  const handleBack = () => {
    back();
    setNavigating(true);
  };

  return {
    canGoBack: !navigating && canGoBack,
    goBack: handleBack,
  };
};

export default useBack;
