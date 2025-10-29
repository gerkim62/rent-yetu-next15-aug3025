"use client";

import { useState } from "react";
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
import { renameDocument } from "../actions/rename-document";
import { getReadableActionResult } from "@/lib/safe-action";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";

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

interface RenameDocumentDialogProps {
    document: Document;
    children: React.ReactNode;
}

export function RenameDocumentDialog({
    document,
    children,
}: RenameDocumentDialogProps) {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState(document.name);

    const { execute, isPending } = useAction(renameDocument, {
        onSuccess: (data) => {
            const { message, success } = getReadableActionResult(data);
            if (success) {
                toast.success(message || "Document renamed successfully");
                setOpen(false);
            } else {
                toast.error(message || "Failed to rename document");
            }
        },
        onError: (error) => {
            console.error(error);
            toast.error("Failed to rename document");
        },
    });

    const handleRename = () => {
        execute({ documentId: document.id, name });
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Rename Document</DialogTitle>
                    <DialogDescription>
                        Enter a new name for the document.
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
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={() => setOpen(false)}>
                        Cancel
                    </Button>
                    <Button onClick={handleRename} disabled={!name.trim() || isPending}>
                        <LoadingSwap isLoading={isPending}>
                            Rename
                        </LoadingSwap>
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}