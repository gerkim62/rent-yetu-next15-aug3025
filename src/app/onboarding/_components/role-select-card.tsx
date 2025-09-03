"use client";

import React from "react";
import { useQueryState } from "nuqs";
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { cn } from "@/lib/utils";

type Role = "tenant" | "manager";

interface Props {
  title: string;
  description: string;
  icon: React.ReactNode;
  value: Role;
}

export default function RoleSelectCard({ title, description, icon, value }: Props) {
  const [role, setRole] = useQueryState<Role | null>("role", {
    parse: (val) =>
      val && (["tenant", "manager"] as const).includes(val as Role) ? (val as Role) : null,
  });

  const selected = role === value;

  return (
    <button
      type="button"
      onClick={() => setRole(value)}
      aria-pressed={selected}
      className={cn(
        "text-left group w-full",
        "rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
        "transition-all duration-200 ease-in-out"
      )}
    >
      <Card
        className={cn(
          "h-full border-2 transition-all duration-200",
          selected
            ? "border-primary shadow-lg shadow-primary/10 bg-primary/5"
            : "border-border hover:border-primary/50 hover:shadow-md group-hover:bg-accent/50"
        )}
      >
        <CardHeader className="space-y-4 p-6">
          <div
            className={cn(
              "inline-flex items-center justify-center rounded-lg size-12 transition-colors duration-200",
              selected
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
            )}
          >
            {icon}
          </div>
          <div className="space-y-2">
            <CardTitle className="text-xl font-semibold">{title}</CardTitle>
            <CardDescription className="text-base leading-relaxed">
              {description}
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="px-6 pb-6">
          <div
            className={cn(
              "text-sm font-medium flex items-center gap-2 transition-colors duration-200",
              selected
                ? "text-primary"
                : "text-muted-foreground group-hover:text-foreground"
            )}
          >
            <div
              className={cn(
                "size-2 rounded-full transition-colors duration-200",
                selected ? "bg-primary" : "bg-muted-foreground group-hover:bg-primary"
              )}
            />
            {selected ? "Selected" : "Select this option"}
          </div>
        </CardContent>
      </Card>
    </button>
  );
}
