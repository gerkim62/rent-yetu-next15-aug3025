import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { TenantWithPropertyAndUnit } from './schema/form-schema';

interface ManualTenantSelectorProps {
    tenants: TenantWithPropertyAndUnit[];
    selectedTenantIds: number[];
    onToggleSelection: (id: number) => void;
}

export function ManualTenantSelector({
    tenants,
    selectedTenantIds,
    onToggleSelection
}: ManualTenantSelectorProps) {
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTenants = tenants.filter(tenant => {
        const query = searchQuery.toLowerCase();
        return (
            tenant.name.toLowerCase().includes(query) ||
            (tenant.email || "").toLowerCase().includes(query) ||
            tenant.phone.includes(query)
        );
    });

    return (
        <div className="space-y-2">
            <Label className="text-xs text-muted-foreground">
                Select Tenants ({selectedTenantIds.length} selected)
            </Label>
            <Input
                type="text"
                placeholder="Search by name, unit, or property..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-9"
            />
            <div className="border rounded-lg max-h-[240px] overflow-y-auto">
                {filteredTenants.length === 0 ? (
                    <div className="p-4 text-center text-sm text-muted-foreground">
                        No tenants found
                    </div>
                ) : (
                    filteredTenants.map((tenant) => (
                        <label
                            key={tenant.id}
                            className="flex items-center gap-3 p-3 hover:bg-muted/50 cursor-pointer border-b last:border-b-0"
                        >
                            <input
                                type="checkbox"
                                checked={selectedTenantIds.includes(tenant.id)}
                                onChange={() => onToggleSelection(tenant.id)}
                                className="h-4 w-4"
                            />
                            <div className="flex-1 text-sm">
                                <div className="font-medium">{tenant.name}</div>
                                <div className="text-xs text-muted-foreground">
                                    {tenant.email} • {tenant.phone}
                                </div>
                            </div>
                        </label>
                    ))
                )}
            </div>
        </div>
    );
}