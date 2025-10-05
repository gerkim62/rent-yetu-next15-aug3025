// hooks/use-back-support.ts
import * as React from "react";

interface UseBackSupportOptions {
  open: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function useModalBackSupport({ open, onOpenChange }: UseBackSupportOptions) {
  // Push state when component opens
  React.useEffect(() => {
    if (open) {
      window.history.pushState({ modalOpen: true }, '');
    }
  }, [open]);

  // Listen for back button
  React.useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      if (open && !event.state?.modalOpen) {
        onOpenChange?.(false);
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [open, onOpenChange]);

  // Cleanup on unmount
  React.useEffect(() => {
    return () => {
      if (window.history.state?.modalOpen) {
        window.history.back();
      }
    };
  }, []);

  // Return wrapped onOpenChange handler
  const handleOpenChange = React.useCallback((newOpen: boolean) => {
    if (!newOpen && window.history.state?.modalOpen) {
      window.history.back();
    }
    onOpenChange?.(newOpen);
  }, [onOpenChange]);

  return handleOpenChange;
}
