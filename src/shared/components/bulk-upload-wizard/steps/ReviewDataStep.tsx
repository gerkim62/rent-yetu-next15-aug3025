import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { DataPreviewTable } from '../components/DataPreviewTable';
import { ValidationErrors } from '../components/ValidationErrors';
import { StepProps, ValidationResult, ValidationError } from '../types';

interface ReviewDataStepProps<T> extends StepProps {
    validate: (data: Record<string, unknown>[]) => ValidationResult<T>;
    onUpload: (data: T[]) => void;
}

export const ReviewDataStep = <T,>({ wizardState, onBack, validate, onUpload }: ReviewDataStepProps<T>) => {
    const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
    const prevParsedDataRef = useRef(wizardState.parsedData);

    // Clear validation errors when parsedData changes (new file uploaded)
    useEffect(() => {
        if (prevParsedDataRef.current !== wizardState.parsedData) {
            // Use setTimeout to avoid direct setState in effect
            setTimeout(() => setValidationErrors([]), 0);
            prevParsedDataRef.current = wizardState.parsedData;
        }
    }, [wizardState.parsedData]);

    const handleUpload = () => {
        if (wizardState.parsedData) {
            const validationResult = validate(wizardState.parsedData);
            if (validationResult.success && validationResult.data) {
                setValidationErrors([]);
                onUpload(validationResult.data);
            } else {
                setValidationErrors(validationResult.errors || []);
            }
        }
    };

    const data = wizardState.parsedData || [];

    return (
        <div className="space-y-4">
            {/* Data Preview - only show if no validation errors */}
            {validationErrors.length === 0 && (
                <DataPreviewTable data={data} maxRows={5} />
            )}

            {/* Validation Errors */}
            {validationErrors.length > 0 && (
                <ValidationErrors
                    errors={validationErrors}
                    onDownloadErrors={() => setValidationErrors([])}
                />
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-2">
                <Button variant="outline" onClick={onBack}>
                    Back
                </Button>
                <Button
                    onClick={handleUpload}
                    className="bg-primary hover:bg-primary/90"
                    disabled={!data.length}
                >
                    Upload Data
                </Button>
            </div>
        </div>
    );
};