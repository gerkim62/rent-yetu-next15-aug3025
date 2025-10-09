"use client";

import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageTextarea } from '@/features/sms/components/ui/message-textarea';
import { cn } from '@/lib/utils';
import { zodResolver } from '@hookform/resolvers/zod';
import { SmsTemplate, Tenant } from '@prisma/client';
import { Check, ChevronLeft, ChevronRight, ChevronsUpDown, Filter, MessageSquare, Send, User, Users } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';

const formSchema = z.object({
  recipientMode: z.enum(['single', 'multiple']),
  selectedTenantId: z.number().optional(),
  selectionType: z.enum(['filter', 'manual']).optional(),
  property: z.string().optional(),
  arrearsOp: z.string().optional(),
  arrearsAmount: z.string().optional(),
  daysJoined: z.string().optional(),
  selectedTenantIds: z.array(z.number()).optional(),
  templateId: z.number().optional(),
  message: z.string().min(1, "Message cannot be empty").max(1000, "Message is too long"),
});

type FormData = z.infer<typeof formSchema>;

type TenantWithUnitNameAndPropertyName = Tenant & {
  unitName: string;
  propertyName: string;
};

interface SendMessageDialogProps {
  children: React.ReactNode;
  templates: SmsTemplate[];
  tenants: TenantWithUnitNameAndPropertyName[];
}

// Searchable Manual Tenant Selector Component
function ManualTenantSelector({
  tenants,
  selectedTenantIds,
  onToggleSelection
}: {
    tenants: TenantWithUnitNameAndPropertyName[];
    selectedTenantIds: number[];
    onToggleSelection: (id: number) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTenants = tenants.filter(tenant => {
    const query = searchQuery.toLowerCase();
    return (
      tenant.name.toLowerCase().includes(query) ||
      tenant.unitName.toLowerCase().includes(query) ||
      tenant.propertyName.toLowerCase().includes(query)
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
                  {tenant.unitName} • {tenant.propertyName}
                </div>
              </div>
            </label>
          ))
        )}
      </div>
    </div>
  );
}

export function SendMessageDialog({ children, templates, tenants }: SendMessageDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [comboboxOpen, setComboboxOpen] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
    trigger,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    mode: 'onChange',
    defaultValues: {
      recipientMode: 'single',
      selectedTenantId: undefined,
      selectionType: 'filter',
      property: undefined,
      arrearsOp: '',
      arrearsAmount: '',
      daysJoined: '',
      selectedTenantIds: [],
      templateId: undefined,
      message: '',
    },
  });

  const watchedFields = watch();
  const { recipientMode, templateId, message, arrearsOp, selectionType, selectedTenantIds, selectedTenantId } = watchedFields;

  // Handle template selection
  useEffect(() => {
    if (templateId) {
      const selected = templates.find(t => t.id === templateId);
      if (selected) {
        setValue('message', selected.content, { shouldValidate: true });
      }
    } else {
      setValue('message', '', { shouldValidate: true });
    }
  }, [templateId, templates, setValue]);

  const handleNextFromStep0 = async () => {
    const isValid = await trigger(['recipientMode']);
    if (isValid) {
      setStep(1);
    }
  };

  const handleNextFromStep1 = async () => {
    let isValid = false;

    if (recipientMode === 'single') {
      isValid = await trigger(['selectedTenantId']);
    } else {
      if (selectionType === 'filter') {
        isValid = await trigger(['property', 'arrearsOp', 'arrearsAmount', 'daysJoined']);
      } else {
        isValid = await trigger(['selectedTenantIds']);
      }
    }

    if (isValid) {
      setStep(2);
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    }
  };

  const onSubmit = (data: FormData) => {
    console.log('Form data:', data);
    setOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setStep(0);
    reset();
  };

  const toggleTenantSelection = (tenantId: number) => {
    const current = selectedTenantIds || [];
    const updated = current.includes(tenantId)
      ? current.filter(id => id !== tenantId)
      : [...current, tenantId];
    setValue('selectedTenantIds', updated, { shouldValidate: true });
  };

  const canProceedFromStep0 = recipientMode !== undefined;
  const canProceedFromStep1 =
    (recipientMode === 'single' && !errors.selectedTenantId) ||
    (recipientMode === 'multiple' && selectionType === 'filter' && !errors.arrearsAmount) ||
    (recipientMode === 'multiple' && selectionType === 'manual' && (selectedTenantIds?.length || 0) > 0);
  const canSend = message.trim().length > 0 && !errors.message;

  const getStepTitle = () => {
    if (step === 0) return 'Choose Recipients';
    if (step === 1) {
      if (recipientMode === 'single') return 'Select Tenant';
      return selectionType === 'filter' ? 'Filter Recipients' : 'Select Tenants';
    }
    return 'Compose Message';
  };

  const getStepDescription = () => {
    if (step === 0) return 'Send to one tenant or multiple tenants';
    if (step === 1) {
      if (recipientMode === 'single') return 'Choose which tenant will receive the message';
      return selectionType === 'filter'
        ? 'Filter tenants by criteria'
        : 'Select specific tenants from the list';
    }
    return 'Write or select a template message';
  };

  const getStepIcon = () => {
    if (step === 0) return <Users className="h-4 w-4" />;
    if (step === 1) {
      return recipientMode === 'single' ? <User className="h-4 w-4" /> : <Filter className="h-4 w-4" />;
    }
    return <MessageSquare className="h-4 w-4" />;
  };

  const selectedTenant = tenants.find(t => t.id === selectedTenantId);

  return (
    <Dialog open={open} onOpenChange={(isOpen) => {
      setOpen(isOpen);
      if (!isOpen) resetForm();
    }}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {getStepIcon()}
            {getStepTitle()}
          </DialogTitle>
          <DialogDescription>
            {getStepDescription()}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="py-3">
            {/* Step 0: Choose recipient mode */}
            {step === 0 && (
              <div className="space-y-3">
                <Label className="text-xs text-muted-foreground">Send message to</Label>
                <Controller
                  name="recipientMode"
                  control={control}
                  render={({ field }) => (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => field.onChange('single')}
                        className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${field.value === 'single'
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                          }`}
                      >
                        <User className="h-6 w-6" />
                        <div className="text-sm font-medium">One Tenant</div>
                        <div className="text-xs text-muted-foreground text-center">
                          Send to a single tenant
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => field.onChange('multiple')}
                        className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${field.value === 'multiple'
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                          }`}
                      >
                        <Users className="h-6 w-6" />
                        <div className="text-sm font-medium">Multiple Tenants</div>
                        <div className="text-xs text-muted-foreground text-center">
                          Filter or select many
                        </div>
                      </button>
                    </div>
                  )}
                />
              </div>
            )}

            {/* Step 1: Single tenant selection with Combobox */}
            {step === 1 && recipientMode === 'single' && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="tenant" className="text-xs text-muted-foreground">
                    Select Tenant
                  </Label>
                  <Controller
                    name="selectedTenantId"
                    control={control}
                    render={({ field }) => (
                      <Popover open={comboboxOpen} onOpenChange={setComboboxOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={comboboxOpen}
                            className="w-full justify-between h-9"
                          >
                            {field.value && selectedTenant
                              ? `${selectedTenant.name} - ${selectedTenant.unitName} (${selectedTenant.propertyName})`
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
                                    value={`${tenant.name} ${tenant.unitName} ${tenant.propertyName}`}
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
                                        {tenant.unitName} • {tenant.propertyName}
                                      </span>
                                    </div>
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                  {errors.selectedTenantId && (
                    <p className="text-xs text-red-500 mt-1">{errors.selectedTenantId.message}</p>
                  )}
                </div>
              </div>
            )}

            {/* Step 1: Multiple tenant selection */}
            {step === 1 && recipientMode === 'multiple' && (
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
                            <Select value={field.value} onValueChange={field.onChange}>
                              <SelectTrigger className="w-36 h-9">
                                <SelectValue placeholder="Any" />
                              </SelectTrigger>
                              <SelectContent>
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
                              placeholder="Amount (optional)"
                              value={field.value}
                              onChange={field.onChange}
                              className="flex-1 h-9"
                              disabled={!arrearsOp}
                            />
                          )}
                        />
                      </div>
                      {errors.arrearsAmount && (
                        <p className="text-xs text-red-500 mt-1">{errors.arrearsAmount.message}</p>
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
                  <ManualTenantSelector
                    tenants={tenants}
                    selectedTenantIds={selectedTenantIds || []}
                    onToggleSelection={toggleTenantSelection}
                  />
                )}
              </div>
            )}

            {/* Step 2: Compose message */}
            {step === 2 && (
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="template" className="text-xs text-muted-foreground">
                    Use Template (Optional)
                  </Label>
                  <Controller
                    name="templateId"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value ? field.value.toString() : 'none'} onValueChange={(value) => {
                        if (value === 'none') {
                          field.onChange(undefined);
                        } else {
                          field.onChange(parseInt(value));
                        }
                      }}>
                        <SelectTrigger id="template" className="h-9 w-full">
                          <SelectValue placeholder="None - write custom message" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          {templates.map((template) => (
                            <SelectItem key={template.id} value={template.id.toString()}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>

                <div className="space-y-1">
                  <Label htmlFor="message" className="text-xs text-muted-foreground">
                    Message Content
                  </Label>
                  <Controller
                    name="message"
                    control={control}
                    render={({ field }) => (
                      <MessageTextarea
                        event='general'
                        id="message"
                        placeholder="Type your message here..."
                        value={field.value}
                        onChange={field.onChange}
                        className="min-h-[120px] resize-none text-sm"
                      />
                    )}
                  />
                  {errors.message && (
                    <p className="text-xs text-red-500 mt-1">{errors.message.message}</p>
                  )}
                </div>

                <div className="rounded-md bg-muted/50 p-3 text-sm">
                  {message.length} characters
                </div>
              </div>
            )}
          </div>

          <DialogFooter>
            {step === 0 ? (
              <>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="button" onClick={handleNextFromStep0} disabled={!canProceedFromStep0}>
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </>
            ) : step === 1 ? (
              <>
                <Button type="button" variant="outline" onClick={handleBack}>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Back
                </Button>
                <Button type="button" onClick={handleNextFromStep1} disabled={!canProceedFromStep1}>
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={handleBack}>
                  <ChevronLeft className="mr-1 h-4 w-4" />
                  Back
                </Button>
                <Button type="submit" disabled={!canSend}>
                  <Send className="mr-1.5 h-3.5 w-3.5" />
                  Send Message
                </Button>
              </>
            )}
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}