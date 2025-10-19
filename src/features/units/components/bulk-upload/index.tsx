"use client";

import { Button } from "@/components/ui/button";
import { BulkUploadWizard } from "@/shared/components/bulk-upload-wizard";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UploadCloud, ChevronDown } from "lucide-react";
import { useState } from "react";
import { bulkAddUnit, type CreatedUnitResult, type SkippedUnitResult } from "../../actions/bulk-add-unit";
import { getReadableActionResult } from "@/lib/safe-action";
import LoadingProgress from "@/shared/components/loading-progress";

import { toast } from "sonner";
import { unitWithTenantSchema } from "../../schemas/bulk-upload-validator";
import BulkAddResultsDialog from "@/features/units/components/bulk-upload/results-dialog";

type UnitData = {
    name: string;
    rentAmount: number;
    propertyId: number;
    tenant?: {
        name: string;
        email?: string;
        phone: string;
        balance: number;
    };
};

type Props = {
    properties: Array<{ id: number; name: string }>;
};



export default function BulkUpload({ properties }: Props) {
    const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);
    const selectedProperty = properties.find(p => p.id === selectedPropertyId);

    const [isUploading, setIsUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);
    const [uploadMessage, setUploadMessage] = useState("");

    const [resultsDialogOpen, setResultsDialogOpen] = useState(false);
    const [createdUnits, setCreatedUnits] = useState<CreatedUnitResult[]>([]);
    const [skippedUnits, setSkippedUnits] = useState<SkippedUnitResult[]>([]);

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
                            {
                                label: "tenant_balance",
                                description: `Current balance (if applicable):
                                 Positive – paid for this or future months (e.g 500). 
                                 Negative – owes for past months (e.g -500). 
                                 Zero – neither owes nor paid this month.
                                 `
                            }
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
                            const errors: Array<{
                                type: "invalid_data";
                                message: string;
                                row?: number;
                                column?: string;
                            }> = [];

                            data.forEach((row, index) => {
                                const result = unitWithTenantSchema.safeParse(row);

                                if (!result.success) {
                                    result.error.issues.forEach((err) => {
                                        const path = err.path.join('.');

                                        errors.push({
                                            type: "invalid_data",
                                            message: err.message,
                                            row: index + 1,
                                            column: path
                                        });
                                    });
                                } else {
                                    validatedData.push({
                                        name: result.data.unit_name,
                                        rentAmount: result.data.rent_amount,
                                        propertyId: selectedPropertyId,
                                        tenant: result.data.tenant ? {
                                            name: result.data.tenant.name || '',
                                            email: result.data.tenant.email || undefined,
                                            phone: result.data.tenant.phone,
                                            balance: result.data.tenant.balance,
                                        } : undefined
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
                            const allCreated: CreatedUnitResult[] = [];
                            const allSkipped: SkippedUnitResult[] = [];

                            try {
                                // Process chunks sequentially to avoid overwhelming the server
                                for (const chunk of chunks) {
                                    // eslint-disable-next-line no-await-in-loop
                                    const result = await bulkAddUnit({
                                        units: chunk.map(u => ({
                                            name: u.name,
                                            propertyId: u.propertyId,
                                            rent: { amount: u.rentAmount },
                                            tenant: u.tenant
                                        }))
                                    });
                                    const readable = getReadableActionResult(result);

                                    if (!readable.success) {
                                        toast.error("Upload failed", {
                                            description: readable.message
                                        });
                                        hasError = true;
                                        break;
                                    }

                                    // Collect results from this chunk
                                    if (result.data?.payload) {
                                        allCreated.push(...result.data?.payload.created);
                                        allSkipped.push(...result.data?.payload.skipped);
                                    }

                                    processed += chunk.length;
                                    setUploadProgress((processed / validatedUnits.length) * 100);
                                    setUploadMessage(`Uploaded ${processed} of ${validatedUnits.length} units...`);
                                }

                                if (!hasError) {
                                    // Show results dialog
                                    setCreatedUnits(allCreated);
                                    setSkippedUnits(allSkipped);
                                    setResultsDialogOpen(true);
                                }
                            } finally {
                                setIsUploading(false);
                            }
                        }}
                    >
                        <Button variant="outline" disabled={!selectedPropertyId} className="rounded-l-none">
                            <UploadCloud className="mr-2 h-4 w-4" />
                            {
                                selectedPropertyId
                                    ? `Import to ${selectedProperty?.name?.slice(0, 5)}${selectedProperty?.name && selectedProperty.name.length > 5 ? '...' : ''}`
                                    : "Import Units"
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
            <BulkAddResultsDialog
                open={resultsDialogOpen}
                close={() => setResultsDialogOpen(false)}
                created={createdUnits}
                skipped={skippedUnits}
            />
        </div>
    );
}