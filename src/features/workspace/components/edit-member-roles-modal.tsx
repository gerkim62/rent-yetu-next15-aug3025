// EditMemberRolesModal.tsx
"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaBody,
} from "@/components/credenza";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Info, Loader2 } from "lucide-react";
import {
  roleMetadata,
  type RoleName,
  getAutoEnabledRoles,
} from "@/lib/permissions";

interface EditMemberRolesModalProps {
  member: {
    id: string;
    name: string;
    currentRoles: string[];
  } | null;
  onClose: () => void;
  onSave: (roles: RoleName[]) => Promise<void>;
  isLoading: boolean;
}

export function EditMemberRolesModal({
  member,
  onClose,
  onSave,
  isLoading,
}: EditMemberRolesModalProps) {
  const [selectedRoles, setSelectedRoles] = React.useState<RoleName[]>([]);

  React.useEffect(() => {
    if (member) {
      const validRoles = member.currentRoles.filter((role): role is RoleName =>
        roleMetadata.some((r) => r.id === role)
      );
      setSelectedRoles(validRoles);
    }
  }, [member]);

  const toggleRole = (roleId: RoleName) => {
    setSelectedRoles((prev) => {
      if (prev.includes(roleId)) {
        return prev.filter((r) => r !== roleId);
      } else {
        const autoEnabled = getAutoEnabledRoles(roleId);
        const rolesToRemove = new Set(autoEnabled);
        return [...prev.filter((r) => !rolesToRemove.has(r)), roleId];
      }
    });
  };

  const handleSave = async () => {
    await onSave(selectedRoles);
  };

  return (
    <Credenza
      open={member !== null}
      onOpenChange={(open) => !open && onClose()}
    >
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Edit Member Roles</CredenzaTitle>
          <CredenzaDescription>
            Update the roles for {member?.name}. Select one or more roles.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody>
          <TooltipProvider>
            <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
              {roleMetadata.map((role) => {
                const isExplicitlySelected = selectedRoles.includes(role.id);

                const autoEnabledRoles = new Set<string>();
                selectedRoles.forEach((selectedRole) => {
                  const autoEnabled = getAutoEnabledRoles(selectedRole);
                  autoEnabled.forEach((roleId) => autoEnabledRoles.add(roleId));
                });

                const isAutoEnabled =
                  !isExplicitlySelected && autoEnabledRoles.has(role.id);
                const isDisabled = isAutoEnabled;
                const autoEnabled = getAutoEnabledRoles(role.id);

                return (
                  <div key={role.id} className="flex items-center space-x-3">
                    <Checkbox
                      id={role.id}
                      checked={isExplicitlySelected || isAutoEnabled}
                      disabled={isDisabled}
                      onCheckedChange={() => {
                        if (!isDisabled) {
                          toggleRole(role.id);
                        }
                      }}
                    />
                    <Label
                      htmlFor={role.id}
                      className={`text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1 ${
                        isAutoEnabled ? "text-muted-foreground italic" : ""
                      }`}
                    >
                      {role.label}
                      {isAutoEnabled && (
                        <span className="ml-1.5 text-xs">
                          (included)
                        </span>
                      )}
                    </Label>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Info className="h-4 w-4 text-muted-foreground cursor-help flex-shrink-0" />
                      </TooltipTrigger>
                      <TooltipContent side="left" className="max-w-xs">
                        <div className="space-y-2">
                          <p className="font-semibold">{role.label}</p>
                          <p className="text-sm">{role.description}</p>
                          {autoEnabled.length > 0 && (
                            <div className="text-sm border-t pt-2 mt-2">
                              <p className="font-medium mb-1">
                                Also includes these roles:
                              </p>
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
                      </TooltipContent>
                    </Tooltip>
                  </div>
                );
              })}
            </div>
          </TooltipProvider>
          {selectedRoles.length === 0 && (
            <p className="text-sm text-destructive mt-4">
              At least one role must be selected
            </p>
          )}
        </CredenzaBody>
        <CredenzaFooter>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={selectedRoles.length === 0 || isLoading}
          >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Save Changes
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}
