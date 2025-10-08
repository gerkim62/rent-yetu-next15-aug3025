"use client";

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageTextarea } from '@/features/sms/components/ui/message-textarea';
import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronLeft, ChevronRight, Filter, MessageSquare, Send } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import * as z from 'zod';

// Define Zod schemas for each step
const step1Schema = z.object({
  property: z.string(),
  arrearsOp: z.string().optional(),
  arrearsAmount: z.string().optional(),
  daysJoined: z.string().optional(),
}).refine(
  (data) => {
    // If arrearsOp is set, arrearsAmount should be provided
    if (data.arrearsOp && data.arrearsOp !== '' && (!data.arrearsAmount || data.arrearsAmount === '')) {
      return false;
    }
    return true;
  },
  {
    message: "Amount is required when operator is selected",
    path: ["arrearsAmount"],
  }
);

const step2Schema = z.object({
  templateId: z.string().optional(),
  message: z.string().min(1, "Message cannot be empty").max(1000, "Message is too long"),
});

const formSchema = step1Schema.safeExtend(step2Schema.shape);

type FormData = z.infer<typeof formSchema>;

interface SendMessageDialogProps {
  children: React.ReactNode;
  templates: Array<{ id: number; name: string; content: string }>;
}

export function SendMessageDialog({ children, templates }: SendMessageDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);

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
      property: 'all',
      arrearsOp: '',
      arrearsAmount: '',
      daysJoined: '',
      templateId: '',
      message: '',
    },
  });

  const watchedFields = watch();
  const { templateId, message, arrearsOp } = watchedFields;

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

  const handleNext = async () => {
    const isStepValid = await trigger(['property', 'arrearsOp', 'arrearsAmount', 'daysJoined']);
    if (isStepValid) {
      setStep(2);
    }
  };

  const onSubmit = (data: FormData) => {
    console.log('Form data:', data);
    setOpen(false);
    resetForm();
  };

  const resetForm = () => {
    setStep(1);
    reset();
  };

  const canProceedToStep2 = !errors.arrearsAmount;
  const canSend = message.trim().length > 0 && !errors.message;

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
            {step === 1 ? (
              <>
                <Filter className="h-4 w-4" />
                Filter Recipients
              </>
            ) : (
              <>
                <MessageSquare className="h-4 w-4" />
                Compose Message
              </>
            )}
          </DialogTitle>
          <DialogDescription>
            {step === 1 ? 'Select which tenants will receive the message' : 'Write or select a template message'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="py-3">
            {step === 1 ? (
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
              <div className="space-y-3">
                <div className="space-y-1">
                  <Label htmlFor="template" className="text-xs text-muted-foreground">
                    Use Template (Optional)
                  </Label>
                  <Controller
                    name="templateId"
                    control={control}
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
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
            {step === 1 ? (
              <>
                <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button type="button" onClick={handleNext} disabled={!canProceedToStep2}>
                  Next
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={() => setStep(1)}>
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