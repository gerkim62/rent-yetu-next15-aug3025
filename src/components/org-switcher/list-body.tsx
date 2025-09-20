import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import { Organization } from "better-auth/plugins";

interface ListBodyProps {
  organizations: Organization[];
  savingStoreId: string | null;
  onSelect: (id: string) => void;
}

export function ListBody({
  organizations,
  savingStoreId,
  onSelect,
}: ListBodyProps) {
  return (
    <div className="space-y-4 py-4">
      {organizations.map((org) => {
        const isSavingThisStore = savingStoreId === org.id;
        return (
          <Button
            key={org.id}
            variant="outline"
            className="w-full justify-start h-auto py-2 relative"
            onClick={() => onSelect(org.id)}
            disabled={!!savingStoreId}
          >
            {isSavingThisStore && (
              <div className="absolute inset-0 flex items-center justify-center z-10 rounded-md">
                <Loader2 className="h-5 w-5 animate-spin text-primary" />
              </div>
            )}
            {org.logo ? (
              <Image
                src={org.logo}
                alt={`${org.name} logo`}
                width={24}
                height={24}
                className="mr-2 rounded-sm flex-shrink-0"
              />
            ) : (
              <div className="w-6 h-6 mr-2 bg-muted rounded-sm flex-shrink-0" />
            )}
            <div className="flex flex-col items-start overflow-hidden">
              <span className="truncate font-medium">{org.name}</span>
              <span className="text-muted-foreground text-sm font-normal truncate">
                @{org.slug}
              </span>
            </div>
          </Button>
        );
      })}
    </div>
  );
}
