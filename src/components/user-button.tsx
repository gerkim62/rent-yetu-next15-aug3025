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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { useIsMobile } from "@/hooks/use-mobile";
import { authClient } from "@/lib/auth-client";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import {
  ArrowRight,
  Building2,
  LogOut,
  RefreshCw,
  User
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import { usePathname, useSearchParams } from "next/navigation";

interface UserButtonProps {
  className?: string;
}

export default function UserButton({ className }: UserButtonProps) {
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const { data: activeOrg, refetch: refetchActiveOrg } =
    authClient.useActiveOrganization();
  const {
    data: orgs,
    isPending: isOrgsPending,
    error: orgError,
    refetch: refetchOrgs,
  } = authClient.useListOrganizations();

  const loading = isPending || isOrgsPending;
  const user = session?.user;

  const [isSigningOut, setIsSigningOut] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const isMobile = useIsMobile();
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

  const handleSwitchOrg = useCallback(
    async (id: string) => {
      if (!id) return;
      const r = await authClient.organization.setActive({ organizationId: id });
      if (r.error) {
        toast.error(r.error.message || "Could not switch workspace");
      } else {
        toast.success("Workspace switched");
        await Promise.all([refetchActiveOrg(), refetch()]);
      }
    },
    [refetchActiveOrg, refetch]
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
    const authUrl = pathname !== "/auth"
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
          {isMobile && orgs && orgs.length > 1 && (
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
        {!isMobile && (
          <>
            <DropdownMenuSub>
              <DropdownMenuSubTrigger className="flex items-center gap-2">
                <Building2 className="size-4" />
                <span className="truncate">Workspace</span>
              </DropdownMenuSubTrigger>
              <DropdownMenuSubContent className="w-64">
                {orgs && orgs.length > 0 ? (
                  orgs.map((o) => {
                    const isActive = o.id === activeOrg?.id;
                    return (
                      <DropdownMenuItem
                        key={o.id}
                        onClick={() => !isActive && handleSwitchOrg(o.id)}
                        className="flex items-start gap-2"
                      >
                        <div className="flex flex-col text-xs">
                          <span className="font-medium leading-tight flex items-center gap-1">
                            {o.name}
                            {isActive && (
                              <span className="text-[10px] bg-primary/10 text-primary px-1 rounded">
                                Active
                              </span>
                            )}
                          </span>
                          <span className="text-muted-foreground leading-tight">
                            @{o.slug}
                          </span>
                        </div>
                      </DropdownMenuItem>
                    );
                  })
                ) : (
                  <DropdownMenuItem asChild>
                    <Link href="/" className="flex items-center gap-2">
                      <ArrowRight className="size-4" /> Create workspace
                    </Link>
                  </DropdownMenuItem>
                )}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
            <DropdownMenuSeparator />
          </>
        )}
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