"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { FormData, formSchema, Template, Tenant } from './schema/form-schema';
import { StepHeader } from './step-header';
import { StepRecipientMode } from './step-recipient-mode';
import { StepSingleTenant } from './step-single-tenant';
import { StepMultipleTenants } from './step-multiple-tenants';
import { StepComposeMessage } from './step-compose-message';

interface SendMessageDialogProps {
    children: React.ReactNode;
    templates: Template[];
    tenants: Tenant[];
}

export function SendMessageDialog({ children, templates, tenants }: SendMessageDialogProps) {
    const [open, setOpen] = useState(false);
    const [step, setStep] = useState(0);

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
            selectedTenantId: '',
            selectionType: 'filter',
            property: 'all',
            arrearsOp: '',
            arrearsAmount: '',
            daysJoined: '',
            selectedTenantIds: [],
            templateId: '',
            message: '',
        },
    });

    const watchedFields = watch();
    const { recipientMode, templateId, message, arrearsOp, selectionType, selectedTenantIds, selectedTenantId } = watchedFields;

    // Handle template selection
    useEffect(() => {
        if (templateId && templateId !== 'none') {
            const selected = templates.find(t => t.id.toString() === templateId);
            if (selected) {
                setValue('message', selected.content, { shouldValidate: true });
            }
        } else if (templateId === 'none') {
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

    const toggleTenantSelection = (tenantId: string) => {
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

    const header = StepHeader({ step, recipientMode, selectionType });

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
                    <DialogTitle>
                        {header.title}
                    </DialogTitle>
                    <DialogDescription>
                        {header.description}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleSubmit(onSubmit)}>
                    <div className="py-3">
                        {/* Step 0: Choose recipient mode */}
                        {step === 0 && (
                            <StepRecipientMode control={control} />
                        )}

                        {/* Step 1: Single tenant selection */}
                        {step === 1 && recipientMode === 'single' && (
                            <StepSingleTenant control={control} tenants={tenants} />
                        )}

                        {/* Step 1: Multiple tenant selection */}
                        {step === 1 && recipientMode === 'multiple' && (
                            <StepMultipleTenants
                                control={control}
                                tenants={tenants}
                                selectionType={selectionType}
                                selectedTenantIds={selectedTenantIds || []}
                                onToggleSelection={toggleTenantSelection}
                            />
                        )}

                        {/* Step 2: Compose message */}
                        {step === 2 && (
                            <StepComposeMessage
                                control={control}
                                templates={templates}
                                message={message}
                                errors={errors}
                            />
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