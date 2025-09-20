import { ReactNode } from "react";

interface StatsGridProps {
  children: ReactNode;
  className?: string;
}

export function StatsGrid({ children, className = "" }: StatsGridProps) {
  return (
    <div
      className={`grid gap-4 grid-cols-1 xs:grid-cols-2 lg:grid-cols-4 ${className}`}
    >
      {children}
    </div>
  );
}
