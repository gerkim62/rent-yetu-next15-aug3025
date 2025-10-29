"use client";

import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateDocument } from "../actions/update-document";
import { getReadableActionResult } from "@/lib/safe-action";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Check, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { getTenantsForSelection } from "../server/get-tenants-for-selection";
import { useAction as useServerAction } from "next-safe-action/hooks";

interface Document {
    id: number;
    name: string;
    url: string;
    sizeBytes: number;
    createdAt: Date;
    tenant?: {
        id: number;
        name: string;
        phone: string;
        email?: string;
        emergencyContact?: string;
    } | null;
    uploadedBy: {
        id: string;
        name: string;
        email: string;
    };
}

interface Tenant {
    id: number;
    name: string;
    phone: string;
    email?: string | null;
}

interface EditDocumentDialogProps {
    document: Document;
    children: React.ReactNode;
}

export function EditDocumentDialog({
    document,
    children,
}: EditDocumentDialogProps) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState(document.name);
    const [selectedTenantId, setSelectedTenantId] = useState<number | null>(document.tenant?.id || null);
    const [comboboxOpen, setComboboxOpen] = useState(false);
    const [tenants, setTenants] = useState<Tenant[]>([]);

    const { execute: executeUpdate, isPending } = useAction(updateDocument, {
        onSuccess: (data) => {
            const { message, success } = getReadableActionResult(data);
            if (success) {
                toast.success(message || "Document updated successfully");
                setOpen(false);
            } else {
                toast.error(message || "Failed to update document");
            }
        },
        onError: (error) => {
            console.error(error);
            toast.error("Failed to update document");
        },
    });

    const { execute: executeGetTenants } = useServerAction(getTenantsForSelection, {
        onSuccess: (data) => {
            if (data.data.success) {
                setTenants(data.data.payload);
            }
        },
        onError: (error) => {
            console.error("Failed to fetch tenants:", error);
        },
    });

    useEffect(() => {
        if (open) {
            executeGetTenants();
        }
    }, [open, executeGetTenants]);

    const handleUpdate = () => {
        executeUpdate({ documentId: document.id, name, tenantId: selectedTenantId });
    };

    const selectedTenant = tenants.find(t => t.id === selectedTenantId);

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Edit Document</DialogTitle>
                    <DialogDescription>
                        Update the document name and associated tenant.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="name">Document Name</Label>
                        <Input
                            id="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter document name"
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="tenant">Associated Tenant (Optional)</Label>
                        <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    role="combobox"
                                    aria-expanded={comboboxOpen}
                                    className="w-full justify-between h-9"
                                >
                                    {selectedTenantId && selectedTenant
                                        ? `${selectedTenant.name} (${selectedTenant.phone})`
                                        : "Select tenant..."}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[400px] p-0">
                                <Command>
                                    <CommandInput placeholder="Search tenants..." />
                                    <CommandList>
                                        <CommandEmpty>No tenant found.</CommandEmpty>
                                        <CommandGroup>
                                            <CommandItem
                                                value="none"
                                                onSelect={() => {
                                                    setSelectedTenantId(null);
                                                    setComboboxOpen(false);
                                                }}
                                            >
                                                <Check
                                                    className={cn(
                                                        "mr-2 h-4 w-4",
                                                        selectedTenantId === null ? "opacity-100" : "opacity-0"
                                                    )}
                                                />
                                                <span>No tenant</span>
                                            </CommandItem>
                                            {tenants.map((tenant) => (
                                                <CommandItem
                                                    key={tenant.id}
                                                    value={`${tenant.name} ${tenant.phone} ${tenant.email}`}
                                                    onSelect={() => {
                                                        setSelectedTenantId(tenant.id);
                                                        setComboboxOpen(false);
                                                    }}
                                                >
                                                    <Check
                                                        className={cn(
                                                            "mr-2 h-4 w-4",
                                                            selectedTenantId === tenant.id ? "opacity-100" : "opacity-0"
                                                        )}
                                                    />
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">{tenant.name}</span>
                                                        <span className="text-xs text-muted-foreground">
                                                            {tenant.phone} {tenant.email && `• ${tenant.email}`}
                                                        </span>
                                                    </div>
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleUpdate} disabled={!name.trim() || isPending}>
                        <LoadingSwap isLoading={isPending}>
                            Update
                        </LoadingSwap>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}