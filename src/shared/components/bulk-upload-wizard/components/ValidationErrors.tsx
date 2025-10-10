import { AlertCircle, Download } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ValidationErrorsProps, ValidationError } from '../types';

export const ValidationErrors = ({ errors, onDownloadErrors }: ValidationErrorsProps) => {
    const [isDownloading, setIsDownloading] = useState(false);

    if (!errors || errors.length === 0) {
        return null;
    }

    // Group errors by type
    const groupedErrors = errors.reduce<Record<string, ValidationError[]>>((acc, error) => {
        const type = error.type;
        if (!acc[type]) {
            acc[type] = [];
        }
        acc[type].push(error);
        return acc;
    }, {});

    const getErrorTypeLabel = (type: string) => {
        switch (type) {
            case 'missing_header':
                return 'Missing Required Headers';
            case 'extra_header':
                return 'Extra Headers';
            case 'invalid_data':
                return 'Invalid Data';
            case 'empty_row':
                return 'Empty Rows';
            case 'duplicate':
                return 'Duplicates';
            default:
                return 'Validation Errors';
        }
    };

    const downloadErrorReport = () => {
        if (isDownloading) return; // Prevent multiple simultaneous downloads

        setIsDownloading(true);

        const csvContent = [
            'Type,Message,Row,Column,Value',
            ...errors.map(error =>
                `"${error.type}","${error.message}","${error.row || ''}","${error.column || ''}","${String(error.value || '')}"`
            )
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'validation_errors.csv';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        // Clean up the blob URL after a delay to ensure download starts
        setTimeout(() => {
            URL.revokeObjectURL(url);
            setIsDownloading(false);
        }, 1000);

        if (onDownloadErrors) {
            onDownloadErrors();
        }
    };

    return (
        <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
            <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                    <h4 className="font-medium text-destructive mb-3">
                        Validation Errors Found ({errors.length})
                    </h4>

                    <div className="space-y-4">
                        {Object.entries(groupedErrors).map(([type, typeErrors]) => (
                            <div key={type}>
                                <h5 className="font-medium text-destructive mb-2">
                                    {getErrorTypeLabel(type)} ({typeErrors.length})
                                </h5>
                                <ul className="space-y-1">
                                    {typeErrors.slice(0, 5).map((error, index) => (
                                        <li key={index} className="text-sm text-destructive/90">
                                            {error.row && `Row ${error.row}: `}
                                            {error.message}
                                            {error.column && ` (Column: ${error.column})`}
                                        </li>
                                    ))}
                                    {typeErrors.length > 5 && (
                                        <li className="text-sm text-destructive/70 italic">
                                            ... and {typeErrors.length - 5} more {type} errors
                                        </li>
                                    )}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="mt-4 flex gap-3">
                        <Button
                            onClick={downloadErrorReport}
                            variant="outline"
                            size="sm"
                            disabled={isDownloading}
                            className="border-destructive text-destructive hover:bg-destructive/10"
                        >
                            <Download className="w-4 h-4 mr-2" />
                            {isDownloading ? 'Downloading...' : 'Download Error Report'}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};