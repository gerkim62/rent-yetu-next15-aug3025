import { Button } from '@/components/ui/button';
import { DataPreviewTable } from '../components/DataPreviewTable';
import { StepProps } from '../types';

interface ReviewDataStepProps extends StepProps {
    onUpload: (data: Record<string, unknown>[]) => void;
}

export const ReviewDataStep = ({ wizardState, onBack, onUpload }: ReviewDataStepProps) => {
    const handleUpload = () => {
        if (wizardState.parsedData) {
            onUpload(wizardState.parsedData);
        }
    };

    const data = wizardState.parsedData || [];

    return (
        <div className="space-y-2">
            {/* Data Preview */}
            <DataPreviewTable data={data} maxRows={5} />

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