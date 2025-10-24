"use client";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { app } from "@/shared/constants/app";

interface LipaNaMpesaModalProps {
    children: React.ReactNode;
    accountNumber: string;
}

export function LipaNaMpesaModal({
    children,
    accountNumber: _accountNumber,
}: LipaNaMpesaModalProps) {
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Lipa Na Mpesa</DialogTitle>
                    <DialogDescription>
                        This feature will be implemented soon. Kindly call{" "}
                        <a
                            href={`tel:${app.contact.phoneNumbers.support}`}
                            className="text-blue-600 underline"
                        >
                            {app.contact.phoneNumbers.support}
                        </a>{" "}
                        or email{" "}
                        <a
                            href={`mailto:${app.contact.emails.support}`}
                            className="text-blue-600 underline"
                        >
                            {app.contact.emails.support}
                        </a>{" "}
                        for payment help.
                    </DialogDescription>
                </DialogHeader>
            </DialogContent>
        </Dialog>
    );
}