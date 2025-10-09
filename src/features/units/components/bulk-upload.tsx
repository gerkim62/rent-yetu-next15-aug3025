"use client";

import { Button } from "@/components/ui/button";
import { BulkUploadWizard } from "@/shared/components/bulk-upload-wizard";
import { UploadCloud } from "lucide-react";

export default function BulkUpload() {
    return (
        <BulkUploadWizard
            headers={[
                "test1", "test2"
            ]}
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
