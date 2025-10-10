"use client";

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { 
    Credenza, 
    CredenzaContent, 
    CredenzaDescription, 
    CredenzaFooter, 
    CredenzaHeader, 
    CredenzaTitle, 
    CredenzaTrigger,
    CredenzaBody 
} from '@/components/credenza';
import { ChevronLeft, ChevronRight, Send } from 'lucide-react';
import { FormData, formSchema, Template, TenantWithPropertyAndUnit } from './schema/form-schema';
import { StepHeader } from './step-header';
import { StepRecipientMode } from './step-recipient-mode';
import { StepSingleTenant } from './step-single-tenant';
import { StepMultipleTenants } from './step-multiple-tenants';
import { StepComposeMessage } from './step-compose-message';
import sendMessage from '@/features/sms/actions/send-message';
import { transformFormDataToMessageInput } from './utils';
import { Property } from '@prisma/client';
import { useAction } from 'next-safe-action/hooks';
import { toast } from 'sonner';

interface SendMessageDialogProps {
    children: React.ReactNode;
    templates: Template[];
    tenants: TenantWithPropertyAndUnit[];
    properties: Pick<Property, 'id' | 'name'>[];
}

export function SendMessageDialog({ children, templates, tenants, properties }: SendMessageDialogProps) {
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
            recipientMode: 'multiple',
            selectionType: 'filter',
            property: undefined,
            daysJoined: undefined,
            selectedTenantIds: [],
            templateId: undefined,
            message: '',
        },
    });

    const {
        execute,
        isPending: isLoading
    } = useAction(sendMessage, {
        onSuccess({ data }) {
            console.log('Message sent successfully:', data);
            setOpen(false);
            resetForm();

            if (data.success) {
                toast.success("Success", { description: data.message || "Message sent successfully." });
            } else {
                toast.error("Error", { description: data.message || "Failed to send message." });
            }
        },
        onError(error) {
            console.error('Error sending message:', error);
            toast.error("Error", { description: "An unexpected error occurred while sending the message." });
        }
    });

    const watchedFields = watch();
    const { recipientMode, templateId, message, selectionType, selectedTenantIds } = watchedFields;

    // Determine if we can send the message
    const canSend = message && message.trim().length > 0;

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
                isValid = await trigger(['property', 'daysJoined']);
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

    const onSubmit = async (data: FormData) => {
        console.log('Form data:', data);

        const messageInput = transformFormDataToMessageInput(data);

        console.log('Sending message:', messageInput);

        execute(messageInput);
    };

    const resetForm = () => {
        setStep(0);
        reset();
    };

    const toggleTenantSelection = (tenantId: number) => {
        const current = selectedTenantIds || [];
        const updated = current.includes(tenantId)
            ? current.filter((id: number) => id !== tenantId)
            : [...current, tenantId];
        setValue('selectedTenantIds', updated, { shouldValidate: true });
    };

    const header = StepHeader({ step, recipientMode, selectionType });

    return (
        <Credenza open={open} onOpenChange={(isOpen) => {
            if (isLoading) return;
            setOpen(isOpen);
            if (!isOpen) resetForm();
        }}>
            <CredenzaTrigger asChild>
                {children}
            </CredenzaTrigger>
            <CredenzaContent className="sm:max-w-[480px]">
                <CredenzaHeader>
                    <CredenzaTitle
                    className='flex sm:block items-center justify-center'
                    >
                        {header.title}
                    </CredenzaTitle>
                    <CredenzaDescription>
                        {header.description}
                    </CredenzaDescription>
                </CredenzaHeader>

                <form onSubmit={(e) => { e.preventDefault(); handleSubmit(onSubmit)(e); }}>
                    <CredenzaBody className="py-3">
                        {/* Step 0: Choose recipient mode */}
                        {step === 0 && (
                            <StepRecipientMode control={control} />
                        )}

                        {/* Step 1: Single tenant selection */}
                        {step === 1 && recipientMode === 'single' && (
                            <StepSingleTenant control={control} tenants={tenants} errors={errors} />
                        )}

                        {/* Step 1: Multiple tenant selection */}
                        {step === 1 && recipientMode === 'multiple' && (
                            <StepMultipleTenants
                                properties={properties}
                                control={control}
                                tenants={tenants}
                                selectionType={selectionType}
                                selectedTenantIds={selectedTenantIds || []}
                                onToggleSelection={toggleTenantSelection}
                                errors={errors}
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
                    </CredenzaBody>

                    <CredenzaFooter>
                        {step === 0 ? (
                            <>
                                <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
                                    Cancel
                                </Button>
                                <Button type="button" onClick={handleNextFromStep0}>
                                    Next
                                    <ChevronRight className="ml-1 h-4 w-4" />
                                </Button>
                            </>
                        ) : step === 1 ? (
                            <>
                                <Button type="button" variant="outline" onClick={handleBack} disabled={isLoading}>
                                    <ChevronLeft className="mr-1 h-4 w-4" />
                                    Back
                                </Button>
                                <Button type="button" onClick={handleNextFromStep1}>
                                    Next
                                    <ChevronRight className="ml-1 h-4 w-4" />
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button type="button" variant="outline" onClick={handleBack} disabled={isLoading}>
                                    <ChevronLeft className="mr-1 h-4 w-4" />
                                    Back
                                </Button>
                                <Button type="submit" disabled={!canSend || isLoading}>
                                    <Send className="mr-1.5 h-3.5 w-3.5" />
                                    {isLoading ? "Sending..." : "Send Message"}
                                </Button>
                            </>
                        )}
                    </CredenzaFooter>
                </form>
            </CredenzaContent>
        </Credenza>
    );
}