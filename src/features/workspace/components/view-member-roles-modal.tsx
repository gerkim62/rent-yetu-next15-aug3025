// ViewMemberRolesModal.tsx
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaBody,
} from "@/components/credenza";
import { roleMetadata, getRoleBadgeVariant } from "@/lib/permissions";

interface ViewMemberRolesModalProps {
  member: {
    name: string;
    roles: string[];
  } | null;
  onClose: () => void;
}

export function ViewMemberRolesModal({
  member,
  onClose,
}: ViewMemberRolesModalProps) {
  return (
    <Credenza
      open={member !== null}
      onOpenChange={(open) => !open && onClose()}
    >
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Member Roles</CredenzaTitle>
          <CredenzaDescription>
            All roles assigned to {member?.name}
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {member?.roles.map((role) => (
              <Badge key={role} variant={getRoleBadgeVariant(role)}>
                {role}
              </Badge>
            ))}
          </div>
          {member?.roles && member.roles.length > 0 && (
            <div className="text-sm text-muted-foreground border-t pt-3 mt-3">
              <p className="font-medium mb-2">Role Descriptions:</p>
              <ul className="space-y-2">
                {member.roles.map((role) => {
                  const roleInfo = roleMetadata.find((r) => r.id === role);
                  return roleInfo ? (
                    <li key={role} className="text-xs">
                      <span className="font-medium">{roleInfo.label}:</span>{" "}
                      {roleInfo.description}
                    </li>
                  ) : null;
                })}
              </ul>
            </div>
          )}
        </CredenzaBody>
        <CredenzaFooter>
          <Button onClick={onClose}>Close</Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}
