import { Controller, Control, FieldErrors } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MessageTextarea } from '@/features/sms/components/ui/message-textarea';
import { FormData, Template } from './schema/form-schema';

interface StepComposeMessageProps {
    control: Control<FormData>;
    templates: Template[];
    message: string;
    errors: FieldErrors<FormData>;
}

export function StepComposeMessage({ control, templates, message, errors }: StepComposeMessageProps) {
    return (
        <div className="space-y-3">
            <div className="space-y-1">
                <Label htmlFor="template" className="text-xs text-muted-foreground">
                    Use Template (Optional)
                </Label>
                <Controller
                    name="templateId"
                    control={control}
                    render={({ field }) => (
                        <Select value={field.value?.toString() || "none"} onValueChange={field.onChange}>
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
                    <p className="text-xs text-destructive mt-1">{errors.message.message}</p>
                )}
            </div>

            <div className="rounded-md bg-muted/50 p-3 text-sm">
                {message.length} characters
            </div>
        </div>
    );
}