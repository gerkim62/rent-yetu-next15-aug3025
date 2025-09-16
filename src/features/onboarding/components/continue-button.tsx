"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useQueryState } from "nuqs";

const ROLES = ["tenant", "manager"] as const;
type Role = (typeof ROLES)[number];

function isRole(val: string): val is Role {
  return (ROLES as readonly string[]).includes(val);
}
export default function ContinueButton() {
 const [role] = useQueryState<Role | null>("role", {
    parse: (val) => (val && isRole(val) ? val : null),
  });

  return (
    <Button asChild size="lg" disabled={!role} className="min-w-[120px]">
      <Link
        // TODO: change hrefs to onboarding/initial-workspace and tenant-dashboard respectively
        href={
          !role
            ? "#"
            : role === "manager"
            ? "/onboarding/initial-workspace"
            : "/"
        }
      >
        Continue <ArrowRight />
      </Link>
    </Button>
  );
}

export function ContinueButtonSkeleton() {
  return (
    <Button size="lg" disabled className="min-w-[120px]">
      <span className="opacity-0">Continue</span> <ArrowRight />
    </Button>
  );
}
