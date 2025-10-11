"use client";

import { Button } from "@/components/ui/button";
import { BulkUploadWizard } from "@/shared/components/bulk-upload-wizard";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UploadCloud, ChevronDown } from "lucide-react";
import { useState } from "react";
import { bulkAddUnit } from "../actions/bulk-add-unit";
import { getReadableActionResult } from "@/lib/safe-action";
import LoadingProgress from "@/shared/components/loading-progress";
import { ValidationError } from "@/shared/components/bulk-upload-wizard/types";

type UnitData = {
    name: string;
    propertyId: number;
    rent: { amount: number };
};

type Props = {
    properties: Array<{ id: number; name: string }>;
};
export default function BulkUpload({ properties }: Props) {

    const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);

    const selectedProperty = properties.find(p => p.id === selectedPropertyId)

    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadMessage, setUploadMessage] = useState("");


    return (
        <div className="space-y-4 hidden sm:block">
            <div className="flex items-center gap-4">
                <div className="flex">
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline" size="icon" className="rounded-r-none border-r-0">
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            {properties.map((property) => (
                                <DropdownMenuItem
                                    key={property.id}
                                    onClick={() => setSelectedPropertyId(property.id)}
                                >
                                    {property.name}
                                </DropdownMenuItem>
                            ))}
                        </DropdownMenuContent>
                    </DropdownMenu>

                    <BulkUploadWizard<UnitData>
                        headers={[
                            { label: "unit_name", description: "The name or identifier of the unit" },
                            { label: "rent_amount", description: "The monthly rent amount for the unit" },
                            { label: "tenant_name", description: "The name of the tenant, if applicable" },
                            { label: "tenant_email", description: "The email address of the tenant, if applicable" },
                            { label: "tenant_phone", description: "The phone number of the tenant, if applicable" },
                            { label: "tenant_balance", description: "The current balance for the tenant, if applicable" }
                        ]}
                        title="Bulk Upload Units"
                        description={`Upload units for ${selectedProperty?.name || "selected property"}`}
                        templatename={`${selectedProperty?.name?.toLowerCase().replace(/\s+/g, '-') || "property"}-units-template`}
                        validate={(data) => {
                            if (!selectedPropertyId) {
                                return {
                                    success: false,
                                    error: "No property selected",
                                    errors: [{
                                        type: "invalid_data",
                                        message: "No property selected",
                                    }]
                                };
                            }

                            const validatedData: UnitData[] = [];
                            const errors: ValidationError[] = [];

                            data.forEach((row, index) => {
                                const rowNumber = index + 1;
                                const unitName = String(row['unit_name'] || '').trim();
                                const rentAmountStr = String(row['rent_amount'] || '').trim();
                                const rentAmount = parseFloat(rentAmountStr);

                                if (!unitName) {
                                    errors.push({
                                        type: "invalid_data",
                                        message: "Unit name is required",
                                        row: rowNumber,
                                        column: "unit_name",
                                        value: row['unit_name']
                                    });
                                }

                                if (isNaN(rentAmount) || rentAmount <= 0) {
                                    errors.push({
                                        type: "invalid_data",
                                        message: "Rent amount must be a positive number",
                                        row: rowNumber,
                                        column: "rent_amount",
                                        value: row['rent_amount']
                                    });
                                }

                                if (unitName && !isNaN(rentAmount) && rentAmount > 0) {
                                    validatedData.push({
                                        name: unitName,
                                        propertyId: selectedPropertyId,
                                        rent: { amount: rentAmount }
                                    });
                                }
                            });

                            if (errors.length > 0) {
                                return {
                                    success: false,
                                    error: `Found ${errors.length} validation error${errors.length !== 1 ? "s" : ""}`,
                                    errors
                                };
                            }

                            return { success: true, data: validatedData };
                        }}
                        onUpload={async (validatedUnits) => {
                            const chunkSize = 20;
                            const chunks = [];
                            for (let i = 0; i < validatedUnits.length; i += chunkSize) {
                                chunks.push(validatedUnits.slice(i, i + chunkSize));
                            }

                            setIsUploading(true);
                            setUploadProgress(0);
                            setUploadMessage("Uploading units...");

                            let processed = 0;
                            let hasError = false;
                            for (const chunk of chunks) {
                                const result = await bulkAddUnit({ units: chunk });
                                const readable = getReadableActionResult(result);
                                if (!readable.success) {
                                    setUploadMessage(readable.message);
                                    hasError = true;
                                    break;
                                }
                                processed += chunk.length;
                                setUploadProgress((processed / validatedUnits.length) * 100);
                            }

                            if (!hasError) {
                                setUploadMessage("Upload complete!");
                                setTimeout(() => setIsUploading(false), 2000);
                            } else {
                                setIsUploading(false);
                            }
                        }}

                    >
                        <Button variant="outline" disabled={!selectedPropertyId} className="rounded-l-none">
                            <UploadCloud className="mr-2 h-4 w-4" />
                            {
                                selectedPropertyId
                                    ? `Import to ${selectedProperty?.name?.slice(0, 5)}${selectedProperty?.name && selectedProperty.name.length > 5 ? '...' : ''}`
                                    : "Select Property"
                            }
                        </Button>
                    </BulkUploadWizard>
                </div>
            </div>
            <LoadingProgress
                isOpen={isUploading}
                percentage={uploadProgress}
                message={uploadMessage}
            />
        </div>
    );
}
