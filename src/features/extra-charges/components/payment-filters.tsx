"use client";

import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { CalendarIcon, X } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { PaymentMethod } from "@prisma/client";

interface FilterOption {
    units: Array<{
        id: number;
        name: string;
        property: {
            name: string;
        };
    }>;
    charges: Array<{
        id: number;
        name: string;
    }>;
    tenancies: Array<{
        id: number;
        assignedAt: Date;
        removedAt: Date | null;
        tenant: {
            id: number;
            name: string;
        };
        unit: {
            name: string;
        };
    }>;
}

interface PaymentFiltersProps {
    filterOptions: FilterOption;
    selectedUnitId: string;
    selectedChargeId: string;
    selectedTenancyId: string;
    selectedMethod: string;
    dateFrom: Date | undefined;
    dateTo: Date | undefined;
    onUnitChange: (value: string) => void;
    onChargeChange: (value: string) => void;
    onTenancyChange: (value: string) => void;
    onMethodChange: (value: string) => void;
    onDateFromChange: (date: Date | undefined) => void;
    onDateToChange: (date: Date | undefined) => void;
    onClearFilters: () => void;
}

export function PaymentFilters({
    filterOptions,
    selectedUnitId,
    selectedChargeId,
    selectedTenancyId,
    selectedMethod,
    dateFrom,
    dateTo,
    onUnitChange,
    onChargeChange,
    onTenancyChange,
    onMethodChange,
    onDateFromChange,
    onDateToChange,
    onClearFilters,
}: PaymentFiltersProps) {
    const hasActiveFilters =
        selectedUnitId !== "all" ||
        selectedChargeId !== "all" ||
        selectedTenancyId !== "all" ||
        selectedMethod !== "all" ||
        dateFrom ||
        dateTo;

    return (
        <div className="space-y-4 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">Filters</h3>
                {hasActiveFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClearFilters}
                        className="h-8 px-2"
                    >
                        <X className="h-4 w-4 mr-1" />
                        Clear All
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Unit Filter */}
                <div className="space-y-2">
                    <Label htmlFor="unit-filter">Unit</Label>
                    <Select value={selectedUnitId} onValueChange={onUnitChange}>
                        <SelectTrigger id="unit-filter">
                            <SelectValue placeholder="All units" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Units</SelectItem>
                            {filterOptions.units.map((unit) => (
                                <SelectItem key={unit.id} value={unit.id.toString()}>
                                    {unit.name} ({unit.property.name})
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Charge Filter */}
                <div className="space-y-2">
                    <Label htmlFor="charge-filter">Extra Charge</Label>
                    <Select value={selectedChargeId} onValueChange={onChargeChange}>
                        <SelectTrigger id="charge-filter">
                            <SelectValue placeholder="All charges" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Charges</SelectItem>
                            {filterOptions.charges.map((charge) => (
                                <SelectItem key={charge.id} value={charge.id.toString()}>
                                    {charge.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Tenant Filter */}
                <div className="space-y-2">
                    <Label htmlFor="tenant-filter">Tenant</Label>
                    <Select value={selectedTenancyId} onValueChange={onTenancyChange}>
                        <SelectTrigger id="tenant-filter">
                            <SelectValue placeholder="All tenants" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Tenants</SelectItem>
                            {filterOptions.tenancies.map((tenancy) => {
                                const isActive =
                                    !tenancy.removedAt || tenancy.removedAt > new Date();
                                return (
                                    <SelectItem key={tenancy.id} value={tenancy.id.toString()}>
                                        {tenancy.tenant.name} - {tenancy.unit.name}
                                        {isActive && " (Active)"}
                                    </SelectItem>
                                );
                            })}
                        </SelectContent>
                    </Select>
                </div>

                {/* Payment Method Filter */}
                <div className="space-y-2">
                    <Label htmlFor="method-filter">Payment Method</Label>
                    <Select value={selectedMethod} onValueChange={onMethodChange}>
                        <SelectTrigger id="method-filter">
                            <SelectValue placeholder="All methods" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Methods</SelectItem>
                            {Object.values(PaymentMethod).map((method) => (
                                <SelectItem key={method} value={method}>
                                    {method.replace(/_/g, " ")}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>

                {/* Date From Filter */}
                <div className="space-y-2">
                    <Label>Date From</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !dateFrom && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateFrom ? format(dateFrom, "PPP") : "Pick a date"}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={dateFrom}
                                onSelect={onDateFromChange}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>

                {/* Date To Filter */}
                <div className="space-y-2">
                    <Label>Date To</Label>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                variant="outline"
                                className={cn(
                                    "w-full justify-start text-left font-normal",
                                    !dateTo && "text-muted-foreground"
                                )}
                            >
                                <CalendarIcon className="mr-2 h-4 w-4" />
                                {dateTo ? format(dateTo, "PPP") : "Pick a date"}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                            <Calendar
                                mode="single"
                                selected={dateTo}
                                onSelect={onDateToChange}
                                initialFocus
                            />
                        </PopoverContent>
                    </Popover>
                </div>
            </div>
        </div>
    );
}
