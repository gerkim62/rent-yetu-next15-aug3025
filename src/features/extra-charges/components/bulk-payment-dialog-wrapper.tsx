"use client";

import { useRouter } from "next/navigation";
import { BulkPaymentDialog } from "./bulk-payment-dialog";
import { Button } from "@/components/ui/button";
import { DollarSign } from "lucide-react";

interface ChargeOption {
    id: number;
    name: string;
    unit: {
        id: number;
        name: string;
        propertyName: string;
    };
    currentAmount: number;
}

interface BulkPaymentDialogWrapperProps {
    charges: ChargeOption[];
}

export function BulkPaymentDialogWrapper({
    charges,
}: BulkPaymentDialogWrapperProps) {
    const router = useRouter();

    const handleSuccess = () => {
        router.refresh();
    };

    return (
        <BulkPaymentDialog charges={charges} onSuccess={handleSuccess}>
            <Button>
                <DollarSign className="mr-2 h-4 w-4" />
                Record Bulk Payments
            </Button>
        </BulkPaymentDialog>
    );
}
