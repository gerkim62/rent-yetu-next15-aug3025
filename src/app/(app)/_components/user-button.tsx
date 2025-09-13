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
import { authClient } from "@/lib/auth-client";
import {
    ArrowRight,
    Building2,
    LogOut,
    RefreshCw,
    User
} from "lucide-react";
import Link from "next/link";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";

interface UserButtonProps {
  showEmail?: boolean;
  className?: string;
}

export default function UserButton({
  showEmail = true,
  className,
}: UserButtonProps) {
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
    const res = await authClient.signOut();
    if (res.error) {
      toast.error(res.error.message || "Failed to sign out");
    } else {
      toast.success("Signed out");
    }
  }, []);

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
    return <Skeleton className="h-9 w-28 flex items-center gap-2 px-2" />;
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
    return (
      <Button asChild size="sm" variant="outline" className={className}>
        <Link href="/auth">Sign in</Link>
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={className}
          aria-label="User menu"
        >
          <div className="flex items-center gap-2 max-w-[160px]">
            <Avatar className="size-7">
              {user.image && (
                <AvatarImage
                  src={user.image}
                  alt={user.name || user.email || "User"}
                />
              )}
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
            <div className="flex flex-col items-start leading-tight overflow-hidden text-left">
              <span className="text-xs font-medium truncate w-full">
                {user.name || user.email || "User"}
              </span>
              {showEmail && user.email && user.name && (
                <span className="text-[10px] text-muted-foreground truncate w-full">
                  {user.email}
                </span>
              )}
            </div>
          </div>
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
            <Link href="/settings/profile" className="flex items-center gap-2">
              <User className="size-4" /> Profile
            </Link>
          </DropdownMenuItem>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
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
                <Link
                  href="/onboarding/initial-workspace"
                  className="flex items-center gap-2"
                >
                  <ArrowRight className="size-4" /> Create workspace
                </Link>
              </DropdownMenuItem>
            )}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleSignOut}
          className="text-destructive focus:text-destructive"
        >
          <LogOut className="size-4" /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
