"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { authClient } from "@/lib/auth-client";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import { Building2, LogOut, RefreshCw, User, Moon, Sun, Monitor } from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState, Suspense } from "react";
import { toast } from "sonner";
import { usePathname, useSearchParams } from "next/navigation";
import { useTheme } from "next-themes";
import { cn } from "@/lib/utils";

interface UserButtonProps {
  className?: string;
}

function UserButtonContent({ className }: UserButtonProps) {
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const {
    data: orgs,
    isPending: isOrgsPending,
    error: orgError,
    refetch: refetchOrgs,
  } = authClient.useListOrganizations();
  const { theme, setTheme } = useTheme();

  const loading = isPending || isOrgsPending;
  const user = session?.user;

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const initials = useMemo(() => {
    if (!user) return "?";
    const name = user.name || user.email || "?";
    return (
      name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase())
        .join("") || "?"
    );
  }, [user]);

  const handleSignOut = useCallback(async () => {
    setIsSigningOut(true);
    // Keep dropdown open during sign out
    try {
      const res = await authClient.signOut({});
      if (res.error) {
        toast.error(res.error.message || "Failed to sign out");
      } else {
        window.location.href = "/auth";

        toast.success("Signed out");
      }
    } finally {
      setIsSigningOut(false);
      setDropdownOpen(false); // Close dropdown after sign out
    }
  }, []);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open && isSigningOut) return; // Prevent closing during sign out
      setDropdownOpen(open);
    },
    [isSigningOut]
  );

  const anyError = error || orgError;

  if (loading) {
    return <Skeleton className="h-8 w-8 rounded-full" />;
  }

  if (anyError) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          refetch();
          refetchOrgs();
        }}
        className={className}
      >
        <RefreshCw className="size-4" />
      </Button>
    );
  }

  if (!user) {
    // Build the current URL with query params for redirect after sign in
    const currentUrl = searchParams.toString()
      ? `${pathname}?${searchParams.toString()}`
      : pathname;

    // Only add redirect if not already on /auth
    const authUrl =
      pathname !== "/auth"
        ? `/auth?${REDIRECT_URL_PARAM_NAME}=${encodeURIComponent(currentUrl)}`
        : "/auth";

    return (
      <Button asChild size="sm" variant="outline" className={className}>
        <Link href={authUrl}>Sign in</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu open={dropdownOpen} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`p-1 h-auto ${className}`}
          aria-label="User menu"
        >
          <Avatar className="size-8 hover:ring-2 hover:ring-primary/20 transition-all">
            {user.image && (
              <AvatarImage
                src={user.image}
                alt={user.name || user.email || "User"}
              />
            )}
            <AvatarFallback>{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="flex flex-col gap-0.5">
          <span className="text-sm font-medium truncate">
            {user.name || user.email}
          </span>
          {user.email && (
            <span className="text-xs text-muted-foreground truncate">
              {user.email}
            </span>
          )}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuItem asChild>
            <Link href="/profile" className="flex items-center gap-2">
              <User className="size-4" /> Profile
            </Link>
          </DropdownMenuItem>
          {orgs && orgs.length > 1 && (
            <DropdownMenuItem asChild>
              <Link
                href="/switch-workspace"
                className="flex items-center gap-2"
              >
                <Building2 className="size-4" /> Switch Workspace
              </Link>
            </DropdownMenuItem>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel className="text-xs text-muted-foreground">
            Theme
          </DropdownMenuLabel>
          <DropdownMenuItem
            onClick={() => setTheme("light")}
            className={cn(theme === "light" && "bg-accent")}
          >
            <Sun className="size-4" /> Light
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTheme("dark")}
            className={cn(theme === "dark" && "bg-accent")}
          >
            <Moon className="size-4" /> Dark
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => setTheme("system")}
            className={cn(theme === "system" && "bg-accent")}
          >
            <Monitor className="size-4" /> System
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleSignOut}
          disabled={isSigningOut}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="size-4" />{" "}
          {isSigningOut ? "Signing out..." : "Sign out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default function UserButton(props: UserButtonProps) {
  return (
    <Suspense fallback={<Skeleton className="h-8 w-8 rounded-full" />}>
      <UserButtonContent {...props} />
    </Suspense>
  );
}
