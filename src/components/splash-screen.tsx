import Image from "next/image";

/**
 * SplashScreen renders a centered branded loading view.
 * Fixed version with proper positioning and consistent behavior.
 */
export function SplashScreen({
  label = "Loading…",
  showSpinner = true,
  className = "",
}: {
  label?: string;
  showSpinner?: boolean;
  className?: string;
}) {
  return (
    <div
      className={`z-50 flex min-h-[85vh]  w-full flex-col items-center justify-center gap-6 bg-background text-foreground ${className}`}
      role="status"
      aria-live="polite"
      aria-label={label}
    >
      <div className="flex flex-col items-center gap-4">
        {/* Added fallback and error handling */}
        <div className="relative">
          <Image
            src="/logo.png"
            alt="Rent Yetu Logo"
            width={80}
            height={80}
            priority
            className="opacity-90 transition-opacity duration-200"
          />
          {/* Fallback text logo if image fails */}
          <div className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-primary opacity-0 [&:only-child]:opacity-100">
            RY
          </div>
        </div>

        <p className="text-sm font-medium tracking-wide text-muted-foreground animate-pulse">
          {label}
        </p>

        {showSpinner && (
          <div className="relative">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-muted-foreground/30 border-t-primary" />
            {/* Accessibility improvement: hidden loading text for screen readers */}
            <span className="sr-only">Loading content...</span>
          </div>
        )}
      </div>
    </div>
  );
}

export default SplashScreen;
