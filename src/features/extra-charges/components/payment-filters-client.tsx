"use client";

import { useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { PaymentFilters } from "./payment-filters";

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

interface PaymentFiltersClientProps {
    filterOptions: FilterOption;
}

export function PaymentFiltersClient({
    filterOptions,
}: PaymentFiltersClientProps) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [, startTransition] = useTransition();

    const [selectedUnitId, setSelectedUnitId] = useState(
        searchParams.get("unitId") || "all"
    );
    const [selectedChargeId, setSelectedChargeId] = useState(
        searchParams.get("chargeId") || "all"
    );
    const [selectedTenancyId, setSelectedTenancyId] = useState(
        searchParams.get("tenancyId") || "all"
    );
    const [selectedMethod, setSelectedMethod] = useState(
        searchParams.get("method") || "all"
    );
    const [dateFrom, setDateFrom] = useState<Date | undefined>(() => {
        const dateFromParam = searchParams.get("dateFrom");
        return dateFromParam ? new Date(dateFromParam) : undefined;
    });
    const [dateTo, setDateTo] = useState<Date | undefined>(() => {
        const dateToParam = searchParams.get("dateTo");
        return dateToParam ? new Date(dateToParam) : undefined;
    });

    const updateFilters = (updates: Record<string, string | undefined>) => {
        const params = new URLSearchParams(searchParams.toString());

        // Reset to page 1 when filters change
        params.set("page", "1");

        // Update filter params
        Object.entries(updates).forEach(([key, value]) => {
            if (value && value !== "all") {
                params.set(key, value);
            } else {
                params.delete(key);
            }
        });

        startTransition(() => {
            router.push(`?${params.toString()}`);
        });
    };

    const handleUnitChange = (value: string) => {
        setSelectedUnitId(value);
        updateFilters({ unitId: value });
    };

    const handleChargeChange = (value: string) => {
        setSelectedChargeId(value);
        updateFilters({ chargeId: value });
    };

    const handleTenancyChange = (value: string) => {
        setSelectedTenancyId(value);
        updateFilters({ tenancyId: value });
    };

    const handleMethodChange = (value: string) => {
        setSelectedMethod(value);
        updateFilters({ method: value });
    };

    const handleDateFromChange = (date: Date | undefined) => {
        setDateFrom(date);
        updateFilters({ dateFrom: date?.toISOString() });
    };

    const handleDateToChange = (date: Date | undefined) => {
        setDateTo(date);
        updateFilters({ dateTo: date?.toISOString() });
    };

    const handleClearFilters = () => {
        setSelectedUnitId("all");
        setSelectedChargeId("all");
        setSelectedTenancyId("all");
        setSelectedMethod("all");
        setDateFrom(undefined);
        setDateTo(undefined);

        const params = new URLSearchParams(searchParams.toString());
        params.delete("unitId");
        params.delete("chargeId");
        params.delete("tenancyId");
        params.delete("method");
        params.delete("dateFrom");
        params.delete("dateTo");
        params.set("page", "1");

        startTransition(() => {
            router.push(`?${params.toString()}`);
        });
    };

    return (
        <PaymentFilters
            filterOptions={filterOptions}
            selectedUnitId={selectedUnitId}
            selectedChargeId={selectedChargeId}
            selectedTenancyId={selectedTenancyId}
            selectedMethod={selectedMethod}
            dateFrom={dateFrom}
            dateTo={dateTo}
            onUnitChange={handleUnitChange}
            onChargeChange={handleChargeChange}
            onTenancyChange={handleTenancyChange}
            onMethodChange={handleMethodChange}
            onDateFromChange={handleDateFromChange}
            onDateToChange={handleDateToChange}
            onClearFilters={handleClearFilters}
        />
    );
}
