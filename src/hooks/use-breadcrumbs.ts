import { resolveBreadcrumbs } from "@/lib/breadcrumbs/resolver";
import { Route } from "next";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const useBreadcrumbs = () => {
  const [breadcrumbs, setBreadcrumbs] = useState<Array<{
    path: Route;
    label: string;
  }> | null>(null);
  const [loading, setLoading] = useState(true);
  const pathname = usePathname();

  useEffect(() => {
    const fetchBreadcrumbs = async () => {
      setLoading(true);
      try {
        const result = await resolveBreadcrumbs(pathname);
        setBreadcrumbs(result);
      } catch (error) {
        console.error("Error resolving breadcrumbs:", error);
        setBreadcrumbs([]);
      } finally {
        setLoading(false);
      }
    };

    fetchBreadcrumbs();
  }, [pathname]);

  return {
    breadcrumbs,
    loading,
    count: pathname.split("/").filter(Boolean).length,
  };
};

export default useBreadcrumbs;