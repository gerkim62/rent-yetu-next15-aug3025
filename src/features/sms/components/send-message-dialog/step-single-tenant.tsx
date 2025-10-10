import { useState } from 'react';
import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Check, ChevronsUpDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { FormData, TenantWithPropertyAndUnit } from './schema/form-schema';

interface StepSingleTenantProps {
    control: Control<FormData>;
    tenants: TenantWithPropertyAndUnit[];
    errors: FieldErrors<FormData>;
}

export function StepSingleTenant({ control, tenants, errors }: StepSingleTenantProps) {
    const [comboboxOpen, setComboboxOpen] = useState(false);

    return (
        <div className="space-y-3">
            <div className="space-y-1">
                <Label htmlFor="tenant" className="text-xs text-muted-foreground">
                    Select Tenant
                </Label>
                <Controller
                    name="selectedTenantId"
                    control={control}
                    render={({ field }) => {
                        const selectedTenant = tenants.find(t => t.id === field.value);
                        return (
                            <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant="outline"
                                        role="combobox"
                                        aria-expanded={comboboxOpen}
                                        className="w-full justify-between h-9"
                                    >
                                        {field.value && selectedTenant
                                            ? `${selectedTenant.name} - ${selectedTenant.unit.name} (${selectedTenant.property.name})`
                                            : "Search and select tenant..."}
                                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-[440px] p-0">
                                    <Command>
                                        <CommandInput placeholder="Search tenants by name, unit, or property..." />
                                        <CommandList>
                                            <CommandEmpty>No tenant found.</CommandEmpty>
                                            <CommandGroup>
                                                {tenants.map((tenant) => (
                                                    <CommandItem
                                                        key={tenant.id}
                                                        value={`${tenant.name} ${tenant.unit} ${tenant.property}`}
                                                        onSelect={() => {
                                                            field.onChange(tenant.id);
                                                            setComboboxOpen(false);
                                                        }}
                                                    >
                                                        <Check
                                                            className={cn(
                                                                "mr-2 h-4 w-4",
                                                                field.value === tenant.id ? "opacity-100" : "opacity-0"
                                                            )}
                                                        />
                                                        <div className="flex flex-col">
                                                            <span className="font-medium">{tenant.name}</span>
                                                            <span className="text-xs text-muted-foreground">
                                                                {tenant.unit.name} • {tenant.property.name}
                                                            </span>
                                                        </div>
                                                    </CommandItem>
                                                ))}
                                            </CommandGroup>
                                        </CommandList>
                                    </Command>
                                </PopoverContent>
                            </Popover>
                        );
                    }}
                />
                {errors.selectedTenantId && (
                    <p className="text-destructive text-xs">{errors.selectedTenantId.message}</p>
                )}
            </div>
        </div>
    );
}