import { MessageSquare, Filter, User, Users } from 'lucide-react';

interface StepHeaderProps {
    step: number;
    recipientMode?: 'single' | 'multiple';
    selectionType?: 'filter' | 'manual';
}

export function StepHeader({ step, recipientMode, selectionType }: StepHeaderProps) {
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

    return {
        title: (
            <div className="flex items-center gap-2">
                {getStepIcon()}
                {getStepTitle()}
            </div>
        ),
        description: getStepDescription()
    };
}