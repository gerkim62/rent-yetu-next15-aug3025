import React, { useCallback } from 'react';
import { Check } from 'lucide-react';
import { StepIndicatorProps, WizardStep } from '../types';

const STEP_CONFIG = {
    download: { label: 'Download Template', number: 1 },
    upload: { label: 'Upload File', number: 2 },
    review: { label: 'Review Data', number: 3 },
} as const;

export const StepIndicator = ({ currentStep, completedSteps, onStepClick }: StepIndicatorProps) => {
    const steps: WizardStep[] = ['download', 'upload', 'review'];

    const handleKeyDown = useCallback((event: React.KeyboardEvent, step: WizardStep) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            const isCompleted = completedSteps.includes(step);
            const isClickable = onStepClick && (isCompleted || step === currentStep);
            if (isClickable) {
                onStepClick(step);
            }
        }
    }, [currentStep, completedSteps, onStepClick]);

    return (
        <nav aria-label="Upload wizard steps" className="w-full mb-4">
            <div className="flex flex-col items-center">
                <div className="flex items-center justify-between w-full max-w-md mx-auto" role="tablist" aria-label="Wizard steps">
                    {steps.map((step, index) => {
                        const config = STEP_CONFIG[step];
                        const isCompleted = completedSteps.includes(step);
                        const isCurrent = currentStep === step;
                        const isClickable = onStepClick && (isCompleted || isCurrent);

                        return (
                            <React.Fragment key={step}>
                                {index > 0 && (
                                    <div
                                        className={`
                                            flex-1 h-0.5 transition-colors duration-200
                                            ${isCompleted || isCurrent ? 'bg-primary' : 'bg-muted'}
                                        `}
                                        aria-hidden="true"
                                    />
                                )}
                                <button
                                    onClick={() => isClickable && onStepClick(step)}
                                    onKeyDown={(e) => handleKeyDown(e, step)}
                                    disabled={!isClickable}
                                    role="tab"
                                    aria-selected={isCurrent}
                                    aria-controls={`step-${step}-panel`}
                                    aria-label={`${config.label} step ${isCompleted ? '(completed)' : isCurrent ? '(current)' : '(pending)'}`}
                                    tabIndex={isClickable ? 0 : -1}
                                    className={`
                                        flex items-center justify-center w-6 h-6 rounded-full border-2 transition-all duration-200
                                        ${isCompleted
                                            ? 'bg-primary border-primary text-primary-foreground'
                                            : isCurrent
                                                ? 'border-primary bg-primary/10 text-primary'
                                                : 'border-border bg-background text-muted-foreground'
                                        }
                                        ${isClickable ? 'cursor-pointer hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2' : 'cursor-not-allowed'}
                                    `}
                                >
                                    {isCompleted ? (
                                        <Check className="w-3 h-3" aria-hidden="true" />
                                    ) : (
                                        <span className="text-xs font-medium" aria-hidden="true">{config.number}</span>
                                    )}
                                </button>
                            </React.Fragment>
                        );
                    })}
                </div>
                <div className="flex items-center justify-between w-full max-w-md mx-auto mt-2">
                    {steps.map((step) => {
                        const config = STEP_CONFIG[step];
                        const isCompleted = completedSteps.includes(step);
                        const isCurrent = currentStep === step;

                        return (
                            <div key={step} className="flex-1 text-center">
                                <div
                                    className={`
                                        text-center text-xs font-medium
                                        ${isCompleted || isCurrent ? 'text-foreground' : 'text-muted-foreground'}
                                    `}
                                    aria-hidden="true"
                                >
                                    {config.label}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </nav>
    );
};