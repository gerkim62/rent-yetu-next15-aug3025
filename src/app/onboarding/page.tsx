import { Building2, Home } from "lucide-react";
import ContinueButton, {
  ContinueButtonSkeleton,
} from "@/features/onboarding/components/continue-button";
import RoleSelectCard, {
  RoleSelectCardSkeleton,
} from "@/features/onboarding/components/role-select-card";
import { Suspense } from "react";

export default function OnboardingMain() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="container mx-auto max-w-4xl">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-center">
          First things first — are you a...
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl text-center mx-auto leading-relaxed mt-4">
          Pick an option to continue to the app.
        </p>

        <div className="grid gap-6 md:grid-cols-2 mt-8 mb-8">
          <Suspense fallback={<RoleSelectCardSkeleton />}>
            <RoleSelectCard
              title="Tenant"
              description="Select this if you rent a unit and want to view your balance, pay rent, and track maintenance updates."
              icon={<Home className="size-6" />}
              value="tenant"
            />
          </Suspense>
          <Suspense fallback={<RoleSelectCardSkeleton />}>
            <RoleSelectCard
              title="Landlord / Caretaker / Manager"
              description="Select this if you manage properties, units, tenants, rent collection, or maintenance operations."
              icon={<Building2 className="size-6" />}
              value="manager"
            />
          </Suspense>
        </div>

        <div className="flex items-center justify-center md:justify-between gap-4 py-6 border-t">
          <div className="hidden md:flex items-center gap-2 text-muted-foreground text-sm">
            <span>Choose your role to continue</span>
          </div>
          <Suspense fallback={<ContinueButtonSkeleton />}>
            <ContinueButton />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
