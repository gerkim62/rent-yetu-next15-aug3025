"use client";

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[] | ReadonlyArray<string>;
  readonly userChoice: Promise<{
    outcome: "accepted" | "dismissed";
    platform: string;
  }>;
  prompt(): Promise<void>;
}

declare global {
  interface WindowEventMap {
    beforeinstallprompt: BeforeInstallPromptEvent;
  }

  interface Window {
    deferredInstallPrompt?: BeforeInstallPromptEvent;
  }
}

import { useEffect, useState, useRef } from "react";
import { Download, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useLocalStorage } from "@uidotdev/usehooks";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

const INSTALL_PROMPT_KEY = "_install_prompt_dismissed_until";
const PROMPT_MANUALLY_CLOSED_KEY = "_install_prompt_manually_closed";
const ASK_LATER_DELAY = 7 * 24 * 60 * 60 * 1000; // 7 days in milliseconds

export function InstallPrompt() {
  console.log("InstallPrompt component function called");

  const [isVisible, setIsVisible] = useState(false);
  const [deferredEvent, setDeferredEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const deferredEventRef = useRef<BeforeInstallPromptEvent | null>(null);
  const [installPromptDismissedUntil, setInstallPromptDismissedUntil] =
    useLocalStorage<number | null>(INSTALL_PROMPT_KEY, null);
  const [promptManuallyClosed, setPromptManuallyClosed] =
    useLocalStorage<boolean>(PROMPT_MANUALLY_CLOSED_KEY, false);
  const [dontAskAgain, setDontAskAgain] = useState(false);

  // Handle beforeinstallprompt event and update visibility
  useEffect(() => {
    const handleBeforeInstallPrompt = (event: BeforeInstallPromptEvent) => {
      console.log("beforeinstallprompt event fired!", event);
      event.preventDefault();
      console.log("preventDefault called");

      // Store the event in both ref and window for backward compatibility
      deferredEventRef.current = event;
      window.deferredInstallPrompt = event;
      setDeferredEvent(event);

      // Only auto-show if user hasn't manually closed it before
      if (!promptManuallyClosed) {
        const now = Date.now();
        if (!installPromptDismissedUntil || now >= installPromptDismissedUntil) {
          console.log("Setting isVisible to true");
          setIsVisible(true);
        } else {
          console.log("Install prompt was dismissed recently, not showing");
        }
      } else {
        console.log("User manually closed prompt before, not auto-showing");
      }
    };

    console.log("Adding beforeinstallprompt listener");
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Check if event already fired before component mounted
    if (window.deferredInstallPrompt && !deferredEventRef.current) {
      console.log("Found existing deferredInstallPrompt");
      deferredEventRef.current = window.deferredInstallPrompt;
      // Use callback to avoid direct setState in effect
      setTimeout(() => {
        if (window.deferredInstallPrompt) {
          setDeferredEvent(window.deferredInstallPrompt);
        }
      }, 0);

      // Only auto-show if user hasn't manually closed it before
      if (!promptManuallyClosed) {
        const now = Date.now();
        if (!installPromptDismissedUntil || now >= installPromptDismissedUntil) {
          console.log("Setting isVisible to true from existing event");
          setTimeout(() => setIsVisible(true), 0);
        }
      }
    }

    // Cleanup listener on unmount
    return () => {
      console.log("Removing beforeinstallprompt listener");
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, [installPromptDismissedUntil, promptManuallyClosed]);

  useEffect(() => {
    async function registerSw() {
      if (!("serviceWorker" in navigator)) {
        console.warn("Service workers are not supported.");
        return;
      }

      try {
        const registration = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        console.log("Service worker registration succeeded:", registration);
      } catch (error) {
        console.error(
          `Service worker registration failed: ${JSON.stringify(error)}`
        );
      }
    }
    registerSw();
  }, []);

  const install = async () => {
    if (!deferredEvent) return;
    try {
      await deferredEvent.prompt();
      const { outcome } = await deferredEvent.userChoice;
      if (outcome === "accepted") {
        window.deferredInstallPrompt = undefined;
        setDeferredEvent(null);
      } else {
        // toast.error("You cancelled the installation");
      }
    } catch (error) {
      console.error(error);
      toast.error("Installation encountered an error. ");
    }
    setIsVisible(false);
  };

  const handleClose = () => {
    // Mark that user manually closed the prompt
    setPromptManuallyClosed(true);
    
    if (dontAskAgain) {
      // If "Don't ask again" is checked, set a far future date
      const farFuture = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days from now
      setInstallPromptDismissedUntil(farFuture);
    } else {
      // Otherwise, use the standard 7-day delay
      const now = Date.now();
      setInstallPromptDismissedUntil(now + ASK_LATER_DELAY);
    }
    setIsVisible(false);
    setDontAskAgain(false); // Reset the checkbox for next time
  };

  console.log("InstallPrompt component rendered", { isVisible, deferredEvent, installPromptDismissedUntil, promptManuallyClosed });

  if (!deferredEvent) {
    console.log("No deferredEvent, returning null");
    return null;
  }

  return (
    <>
      {/* Full screen overlay that appears when the prompt is visible */}
      {isVisible && (
        <div className="fixed inset-0 bg-black/40 z-40 animate-in fade-in duration-200 pointer-events-none" />
      )}

      <div className="fixed bottom-16 right-4 sm:bottom-4 z-50">
        {isVisible ? (
          <div className="border border-primary/20 rounded-lg bg-background shadow-lg w-full min-w-[250px] max-w-[90vw] sm:max-w-[min(320px,90vw)] md:max-w-[min(350px,90vw)] animate-in fade-in duration-200">
            <div className="p-3 sm:p-4 md:p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0 items-center justify-center rounded-full text-primary-foreground">
                    <Image
                      alt="App logo"
                      height={32}
                      width={32}
                      src={"/logo.png"}
                      className="h-full w-full object-contain rounded border"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-sm sm:text-base font-medium truncate">
                      Install Our App
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      For a better, faster experience
                    </p>
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 sm:h-8 sm:w-8 flex-shrink-0"
                  onClick={handleClose}
                >
                  <X className="h-3 w-3 sm:h-4 sm:w-4" />
                  <span className="sr-only">Close</span>
                </Button>
              </div>
              <Button onClick={install} className="mt-3 w-full " size="sm">
                <Download className="mr-2 h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">Install Now</span>
              </Button>
              <div hidden className="flex items-center space-x-2 mt-3">
                <Checkbox
                  id="dont-ask-again"
                  checked={dontAskAgain}
                  onCheckedChange={(checked) => setDontAskAgain(!!checked)}
                />
                <Label htmlFor="dont-ask-again" className="text-xs">
                  Don&apos;t ask me again
                </Label>
              </div>
            </div>
          </div>
        ) : (
          <Button
            variant="outline"
            size="icon"
            className="h-10 w-10 rounded-full shadow-md border-primary/20 bg-background hover:bg-background/80
                          animate-in fade-in 
                          hover:scale-105 transition-transform duration-150"
            onClick={() => setIsVisible(true)}
            title="Install Our App"
          >
            <Download className="h-5 w-5 text-primary" />
            <span className="sr-only">Show install prompt</span>
          </Button>
        )}
      </div>
    </>
  );
}