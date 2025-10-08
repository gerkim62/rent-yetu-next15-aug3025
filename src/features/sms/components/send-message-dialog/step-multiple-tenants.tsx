import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FormData, Tenant } from './schema/form-schema';
import { ManualTenantSelector } from '@/features/sms/components/send-message-dialog/manual-tenant-selector';
interface StepMultipleTenantsProps {
    control: Control<FormData>;
    tenants: Tenant[];
    selectionType?: 'filter' | 'manual';
    selectedTenantIds: string[];
    onToggleSelection: (id: string) => void;
    errors: FieldErrors<FormData>;
    arrearsOp?: string;
}

export function StepMultipleTenants({
    control,
    tenants,
    selectionType,
    selectedTenantIds,
    onToggleSelection,
    errors,
    arrearsOp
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
                                <Select value={field.value} onValueChange={field.onChange}>
                                    <SelectTrigger id="property" className="h-9 w-full">
                                        <SelectValue placeholder="Select property" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Properties</SelectItem>
                                        <SelectItem value="sunset-apartments">Sunset Apartments</SelectItem>
                                        <SelectItem value="riverside-complex">Riverside Complex</SelectItem>
                                        <SelectItem value="downtown-towers">Downtown Towers</SelectItem>
                                    </SelectContent>
                                </Select>
                            )}
                        />
                    </div>

                    <div className="space-y-1">
                        <Label className="text-xs text-muted-foreground">Filter by Arrears</Label>
                        <div className="flex gap-2">
                            <Controller
                                name="arrearsOp"
                                control={control}
                                render={({ field }) => (
                                    <Select value={field.value} onValueChange={(value) => {
                                        field.onChange(value);
                                        // Clear amount when selecting "Any"
                                        if (value === 'any') {
                                            // We could clear the amount here, but let's keep it for now
                                        }
                                    }}>
                                        <SelectTrigger className="w-36 h-9">
                                            <SelectValue placeholder="Any" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="any">Any</SelectItem>
                                            <SelectItem value="gt">Greater than(&gt;)</SelectItem>
                                            <SelectItem value="eq">Equal to(=)</SelectItem>
                                            <SelectItem value="lt">Less than(&lt;)</SelectItem>
                                        </SelectContent>
                                    </Select>
                                )}
                            />
                            <Controller
                                name="arrearsAmount"
                                control={control}
                                render={({ field }) => (
                                    <Input
                                        type="number"
                                        placeholder="Amount"
                                        value={field.value}
                                        onChange={field.onChange}
                                        disabled={!arrearsOp || arrearsOp === 'any'}
                                        className="flex-1 h-9"
                                    />
                                )}
                            />
                        </div>
                        {errors.arrearsAmount && (
                            <p className="text-red-500 text-xs">{errors.arrearsAmount.message}</p>
                        )}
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
                                    value={field.value}
                                    onChange={field.onChange}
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
                        <p className="text-red-500 text-xs">{errors.selectedTenantIds.message}</p>
                    )}
                </div>
            )}
        </div>
    );
}