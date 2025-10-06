"use client";

import { Info } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { roleMetadata, getAutoEnabledRoles } from "@/lib/permissions";

interface RolePopoverProps {
  roleId: string;
  children?: React.ReactNode;
}

export function RolePopover({ roleId, children }: RolePopoverProps) {
  const role = roleMetadata.find((r) => r.id === roleId);
  if (!role) return null;

  const autoEnabled = getAutoEnabledRoles(roleId);

  return (
    <Popover>
      <PopoverTrigger asChild>
        {children || (
          <Info className="h-4 w-4 text-muted-foreground cursor-pointer flex-shrink-0" />
        )}
      </PopoverTrigger>
      <PopoverContent side="left" className="max-w-xs">
        <div className="space-y-2">
          <p className="font-semibold">{role.label}</p>
          <p className="text-sm">{role.description}</p>
          {autoEnabled.length > 0 && (
            <div className="text-sm border-t pt-2 mt-2">
              <p className="font-medium mb-1">Also includes these roles:</p>
              <ul className="list-disc list-inside space-y-0.5">
                {autoEnabled.map((autoRoleId) => {
                  const autoRole = roleMetadata.find(
                    (r) => r.id === autoRoleId
                  );
                  return autoRole ? (
                    <li key={autoRoleId} className="text-xs">
                      {autoRole.label}
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
