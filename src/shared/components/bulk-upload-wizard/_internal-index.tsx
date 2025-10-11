import { useState, Component, ReactNode } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { useWizardState } from './hooks/useWizardState';
import { StepIndicator } from './components/StepIndicator';
import { DownloadTemplateStep } from './steps/DownloadTemplateStep';
import { UploadFileStep } from './steps/UploadFileStep';
import { ReviewDataStep } from './steps/ReviewDataStep';
import { BulkUploadWizardProps } from './types';

class WizardErrorBoundary extends Component<
    { children: ReactNode; onError?: (error: Error) => void },
    { hasError: boolean; error?: Error }
> {
    constructor(props: { children: ReactNode; onError?: (error: Error) => void }) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    override componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error('Wizard error:', error, errorInfo);
        this.props.onError?.(error);
    }

    override render() {
        if (this.state.hasError) {
            return (
                <div className="p-4 text-center">
                    <div className="text-destructive mb-2">Something went wrong with the upload wizard.</div>
                    <div className="text-sm text-muted-foreground">
                        Please try refreshing the page or contact support if the problem persists.
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export const BulkUploadWizardInternal = <T = Record<string, unknown>>({
    headers,
    title,
    description,
    templatename,
    children,
    validate,
    onUpload
}: BulkUploadWizardProps<T>) => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const {
        state: wizardState,
        updateState,
        goToStep,
        goToNext,
        goToPrevious,
        getCompletedSteps,
        canNavigateToStep,
    } = useWizardState();

    const handleClose = () => {
        setIsOpen(false);
        // Reset wizard state when closing
        updateState({
            currentStep: 'download',
            files: [],
            parsedData: null,
            isProcessing: false,
            canProceed: false,
            errorMessage: undefined,
        });
    };

    const handleUpload = async (data: T[]) => {
        try {
            await onUpload(data);
            handleClose();
        } catch (error) {
            console.error('Upload failed:', error);
            // Still close the dialog even on error, but don't reset state
            // so user can see what went wrong and try again
            setIsOpen(false);
        }
    };

    const renderCurrentStep = () => {
        const stepProps = {
            headers,
            templatename,
            wizardState,
            onNext: goToNext,
            onBack: goToPrevious,
            onUpdateState: updateState,
        };

        switch (wizardState.currentStep) {
            case 'download':
                return <DownloadTemplateStep {...stepProps} />;
            case 'upload':
                return <UploadFileStep {...stepProps} />;
            case 'review':
                return <ReviewDataStep {...stepProps} validate={validate} onUpload={handleUpload} />;
            default:
                return null;
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        {description}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 max-h-[calc(90vh-8rem)] overflow-y-auto overflow-x-hidden">
                    {/* Step Indicator */}
                    <StepIndicator
                        currentStep={wizardState.currentStep}
                        completedSteps={getCompletedSteps()}
                        onStepClick={(step) => canNavigateToStep(step) && goToStep(step)}
                    />

                    {/* Current Step Content */}
                    <div className="min-h-[300px]">
                        <WizardErrorBoundary>
                            {renderCurrentStep()}
                        </WizardErrorBoundary>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export type BulkUploadWizardType = typeof BulkUploadWizardInternal;