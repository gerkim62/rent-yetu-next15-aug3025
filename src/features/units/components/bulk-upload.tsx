"use client";

import { Button } from "@/components/ui/button";
import { BulkUploadWizard } from "@/shared/components/bulk-upload-wizard";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { UploadCloud, ChevronDown } from "lucide-react";
import { useState } from "react";

type Props = {
    properties: Array<{ id: number; name: string }>;
};
export default function BulkUpload({ properties }: Props) {

    const [selectedPropertyId, setSelectedPropertyId] = useState<number | null>(null);

    const selectedProperty = properties.find(p => p.id === selectedPropertyId)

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

                    <BulkUploadWizard
                        headers={[
                            "unit_name", "rent_amount"
                        ]}
                        title="Bulk Upload Units"
                        description={`Upload units for ${selectedProperty?.name || "selected property"}`}
                        templatename={`${selectedProperty?.name?.toLowerCase().replace(/\s+/g, '-') || "property"}-units-template`}

                        onUpload={(data) => { console.log(data, selectedPropertyId); }}

                    >
                        <Button variant="outline" disabled={!selectedPropertyId} className="rounded-l-none">
                            <UploadCloud className="mr-2 h-4 w-4" />
                            {
                                selectedPropertyId
                                    ? `Upload to ${selectedProperty?.name?.slice(0, 15)}${selectedProperty?.name && selectedProperty.name.length > 15 ? '...' : ''}`
                                    : "Select Property"
                            }
                        </Button>
                    </BulkUploadWizard>
                </div>
            </div>
        </div>
    );
}
