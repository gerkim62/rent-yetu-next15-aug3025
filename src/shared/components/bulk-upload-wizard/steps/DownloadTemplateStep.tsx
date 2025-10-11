import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RequiredHeaders } from '../components/RequiredHeaders';
import { StepProps } from '../types';

export const DownloadTemplateStep = ({ headers = [], templatename, onNext }: StepProps) => {

    const downloadTemplate = (): void => {
        // This logic will be moved to a utility function or hook
        const csvContent = headers.map(h => h.label).join(',') + '\n';
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${templatename || 'template'}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="space-y-4">
            {/* Step 1: Download Template */}
            <div className="bg-primary/10 border border-primary rounded-lg p-4">
                <div className="flex items-start gap-4">
                    <div className="flex items-center justify-center rounded-full border-2 border-primary p-3 bg-primary/10">
                        <Download className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                        <h3 className="font-semibold text-primary mb-2">Step 1: Download Template</h3>
                        <p className="text-primary/90 mb-4">
                            Download the CSV template with the required headers. Fill it with your data and save it as a CSV or Excel file. <strong>Do not change the headers.</strong>
                        </p>
                        <Button
                            onClick={downloadTemplate}
                            className="bg-primary hover:bg-primary/90"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            Download Template
                        </Button>
                    </div>
                </div>
            </div>

            {/* Required Headers */}
            <RequiredHeaders headers={headers} />

            {/* Next Button */}
            <div className="flex justify-end pt-4">
                <Button onClick={onNext}>
                    Next: Upload File
                </Button>
            </div>
        </div>
    );
};