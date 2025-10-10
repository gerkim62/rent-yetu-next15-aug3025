import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormData, TenantWithPropertyAndUnit } from './schema/form-schema';
import { ManualTenantSelector } from '@/features/sms/components/send-message-dialog/manual-tenant-selector';
import { Property } from '@prisma/client';
interface StepMultipleTenantsProps {
    control: Control<FormData>;
    tenants: TenantWithPropertyAndUnit[];
    properties: Pick<Property, 'id' | 'name'>[];
    selectionType?: 'filter' | 'manual';
    selectedTenantIds: number[];
    onToggleSelection: (id: number) => void;
    errors: FieldErrors<FormData>;
}

export function StepMultipleTenants({
    control,
    tenants,
    selectionType,
    selectedTenantIds,
    onToggleSelection,
    errors,
    properties
}: StepMultipleTenantsProps) {
    return (
        <div className="space-y-3">
            <Controller
                name="selectionType"
                control={control}
                render={({ field }) => (
                    <div className="flex gap-2 p-1 bg-muted rounded-lg">
                        <button
                            type="button"
                            onClick={() => field.onChange('filter')}
                            className={`flex-1 px-3 py-1.5 text-sm rounded transition-colors ${field.value === 'filter'
                                ? 'bg-background shadow-sm'
                                : 'hover:bg-background/50'
                                }`}
                        >
                            Filter by Criteria
                        </button>
                        <button
                            type="button"
                            onClick={() => field.onChange('manual')}
                            className={`flex-1 px-3 py-1.5 text-sm rounded transition-colors ${field.value === 'manual'
                                ? 'bg-background shadow-sm'
                                : 'hover:bg-background/50'
                                }`}
                        >
                            Select Specific
                        </button>
                    </div>
                )}
            />

            {selectionType === 'filter' ? (
                <div className="space-y-3">
                    <div className="space-y-1">
                        <Label htmlFor="property" className="text-xs text-muted-foreground">
                            Filter by Property
                        </Label>
                        <Controller
                            name="property"
                            control={control}
                            render={({ field }) => (
                                <Select value={field.value?.toString()} onValueChange={(value) => field.onChange(value === 'all' ? undefined : parseInt(value))}>
                                    <SelectTrigger id="property" className="h-9 w-full">
                                        <SelectValue placeholder="All properties" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All properties</SelectItem>
                                        {properties.map((property) => (
                                            <SelectItem key={property.id} value={property.id.toString()}>
                                                {property.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </div>

                    <div className="space-y-1">
                        <Label htmlFor="days" className="text-xs text-muted-foreground">
                            Minimum Days as Tenant
                        </Label>
                        <Controller
                            name="daysJoined"
                            control={control}
                            render={({ field }) => (
                                <Input
                                    id="days"
                                    type="number"
                                    placeholder="Leave blank for all"
                                    value={field.value || ''}
                                    onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                                    className="h-9"
                                />
                            )}
                        />
                    </div>
                </div>
            ) : (
                <div className="space-y-1">
                    <ManualTenantSelector
                        tenants={tenants}
                        selectedTenantIds={selectedTenantIds}
                        onToggleSelection={onToggleSelection}
                    />
                    {errors.selectedTenantIds && (
                            <p className="text-destructive text-xs">{errors.selectedTenantIds.message}</p>
                    )}
                </div>
            )}
        </div>
    );
}