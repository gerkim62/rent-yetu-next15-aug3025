import { Controller, Control } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { User, Users } from 'lucide-react';
import { FormData } from './schema/form-schema';

interface StepRecipientModeProps {
    control: Control<FormData>;
}

export function StepRecipientMode({ control }: StepRecipientModeProps) {
    return (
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
    );
}