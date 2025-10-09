"use client";

import { Button } from "@/components/ui/button";
import { BulkUploadWizard } from "@/shared/components/bulk-upload-wizard";
import { UploadCloud } from "lucide-react";

export default function BulkUpload() {
    return (
        <BulkUploadWizard
            headers={['Property Name', 'Unit Name', 'Unit Type', 'Bedrooms', 'Bathrooms', 'Square Footage', 'Rent Amount', 'Lease Start Date', 'Lease End Date', 'Tenant First Name', 'Tenant Last Name', 'Tenant Email', 'Tenant Phone']}
            title="Bulk Upload Units"

            onUpload={(data) => { console.log(data); }}

        >
            <Button variant="secondary">
                <UploadCloud className="mr-2" />
                Import Units
            </Button>
        </BulkUploadWizard>
    );
}
