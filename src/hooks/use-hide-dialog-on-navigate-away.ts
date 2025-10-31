import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function useHideDialogOnNavigateAway(setOpen: (open: boolean) => void) {
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname, setOpen]);
}