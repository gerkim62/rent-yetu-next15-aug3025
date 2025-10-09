import { useState } from 'react';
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

export const BulkUploadWizard = ({
    headers,
    title,
    description,
    templatename,
    children,
    onUpload
}: BulkUploadWizardProps) => {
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

    const handleUpload = (data: Record<string, unknown>[]) => {
        onUpload(data);
        handleClose();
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
                return <ReviewDataStep {...stepProps} onUpload={handleUpload} />;
            default:
                return null;
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        {description}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4">
                    {/* Step Indicator */}
                    <StepIndicator
                        currentStep={wizardState.currentStep}
                        completedSteps={getCompletedSteps()}
                        onStepClick={(step) => canNavigateToStep(step) && goToStep(step)}
                    />

                    {/* Current Step Content */}
                    <div className="min-h-[300px]">
                        {renderCurrentStep()}
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
};