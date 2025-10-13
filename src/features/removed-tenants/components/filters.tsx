"use client";

import SearchInput from "@/shared/components/search-input";

export default function RemovedTenantsFilters() {
    return (
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <SearchInput />
        </div>
    );
}