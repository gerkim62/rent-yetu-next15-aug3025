import React from 'react';
import { Check } from 'lucide-react';
import { StepIndicatorProps, WizardStep } from '../types';

const STEP_CONFIG = {
    download: { label: 'Download', number: 1 },
    upload: { label: 'Upload', number: 2 },
    review: { label: 'Review', number: 3 },
} as const;

export const StepIndicator = ({ currentStep, completedSteps, onStepClick }: StepIndicatorProps) => {
    const steps: WizardStep[] = ['download', 'upload', 'review'];

    return (
        <div className="flex items-center justify-center mb-4">
            <div className="flex flex-col items-center">
                <div className="flex items-center">
                    {steps.map((step, index) => {
                        const config = STEP_CONFIG[step];
                        const isCompleted = completedSteps.includes(step);
                        const isCurrent = currentStep === step;
                        const isClickable = onStepClick && (isCompleted || step === currentStep);

                        return (
                            <React.Fragment key={step}>
                                {index > 0 && (
                                    <div className={`
                                        w-4 h-0.5 mx-1 transition-colors duration-200
                                        ${isCompleted || isCurrent ? 'bg-primary' : 'bg-muted'}
                                    `} />
                                )}
                                <button
                                    onClick={() => isClickable && onStepClick(step)}
                                    disabled={!isClickable}
                                    className={`
                                        flex items-center justify-center w-6 h-6 rounded-full border-2 transition-all duration-200 mx-1
                                        ${isCompleted
                                            ? 'bg-primary border-primary text-primary-foreground'
                                            : isCurrent
                                                ? 'border-primary bg-primary/10 text-primary'
                                                : 'border-border bg-background text-muted-foreground'
                                        }
                                        ${isClickable ? 'cursor-pointer hover:shadow-md' : 'cursor-not-allowed'}
                                    `}
                                >
                                    {isCompleted ? (
                                        <Check className="w-3 h-3" />
                                    ) : (
                                        <span className="text-xs font-medium">{config.number}</span>
                                    )}
                                </button>
                            </React.Fragment>
                        );
                    })}
                </div>
                <div className="flex items-center mt-2">
                    {steps.map((step, index) => {
                        const config = STEP_CONFIG[step];
                        const isCompleted = completedSteps.includes(step);
                        const isCurrent = currentStep === step;

                        return (
                            <React.Fragment key={step}>
                                <div className="w-8 flex justify-center">
                                    <div className={`
                                        text-center text-xs font-medium
                                        ${isCompleted || isCurrent ? 'text-foreground' : 'text-muted-foreground'}
                                    `}>
                                        {config.label}
                                    </div>
                                </div>
                                {index < steps.length - 1 && <div className="w-6" />}
                            </React.Fragment>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};