import { Building2 } from "lucide-react";

export default function Loading() {
  return (
    <div className="min-h-full w-full bg-background">
      <div
        role="status"
        aria-live="polite"
        aria-busy="true"
        className="grid h-dvh place-items-center px-6"
      >
        <div className="flex flex-col items-center gap-6">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="rounded-md border border-border bg-card p-2 shadow-sm">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-semibold text-foreground">
                RentYetu
              </span>
              <span className="text-xs text-muted-foreground">
                Property Management
              </span>
            </div>
          </div>

          {/* Spinner */}
          <div className="flex flex-col items-center gap-3">
            <div className="h-10 w-10 rounded-full border-2 border-muted-foreground/20 border-t-primary animate-spin" />
            <p className="text-sm text-muted-foreground">
              Loading your workspace…
            </p>
          </div>

          {/* Subtle progress hint */}
          <div className="flex items-center gap-1 opacity-80">
            <span className="h-1 w-12 rounded-full bg-primary/20" />
            <span className="h-1 w-16 rounded-full bg-primary/30" />
            <span className="h-1 w-8 rounded-full bg-primary/20" />
          </div>

          <span className="sr-only">Loading</span>
        </div>
      </div>
    </div>
  );
}
