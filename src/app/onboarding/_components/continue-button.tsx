"use client";

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useQueryState } from "nuqs";

type Role = "tenant" | "manager";

export default function ContinueButton() {
  const [role] = useQueryState<Role | null>("role", {
    parse: (val) =>
      val && (["tenant", "manager"] as const).includes(val as Role)
        ? (val as Role)
        : null,
  });

  return (
    <Button asChild size="lg" disabled={!role} className="min-w-[120px]">
      <Link
        href={
          !role
            ? "#"
            : role === "manager"
            ? "/onboarding/initial-workspace"
            : "/tenant-dashboard"
        }
      >
        Continue <ArrowRight />
      </Link>
    </Button>
  );
}
