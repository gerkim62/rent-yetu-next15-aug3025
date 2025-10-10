import { FileText } from 'lucide-react';
import { useCallback } from 'react';
import { Button } from '@/components/ui/button';
import {
    FileUpload,
    FileUploadDropzone,
    FileUploadItem,
    FileUploadItemDelete,
    FileUploadItemMetadata,
    FileUploadItemPreview,
    FileUploadList,
    FileUploadTrigger,
} from '@/components/ui/file-upload';
import { useFileProcessor } from '../hooks/useFileProcessor';
import { StepProps } from '../types';

export const UploadFileStep = ({ wizardState, onNext, onBack, onUpdateState }: StepProps) => {
    const { processFile } = useFileProcessor();

    const handleValueChange = useCallback(async (newFiles: File[]): Promise<void> => {
        // Prevent processing if already processing
        if (wizardState.isProcessing) return;

        // If multiple files are selected, only keep the last one
        const fileToProcess = newFiles.length > 1 ? newFiles[newFiles.length - 1] : newFiles[0];

        if (fileToProcess) {
            onUpdateState({ isProcessing: true, files: [fileToProcess], errorMessage: undefined });

            const result = await processFile(fileToProcess);

            if (result.success && result.data) {
                onUpdateState({
                    parsedData: result.data,
                    isProcessing: false,
                    canProceed: true,
                    errorMessage: undefined,
                });
            } else {
                const userFriendlyError = result.error

                onUpdateState({
                    parsedData: null,
                    isProcessing: false,
                    canProceed: false,
                    errorMessage: userFriendlyError,
                });
            }
        } else {
            onUpdateState({
                files: [],
                parsedData: null,
                canProceed: false,
                errorMessage: undefined,
            });
        }
    }, [processFile, onUpdateState, wizardState.isProcessing]);

    const handleFileReject = useCallback((file: File, message: string): void => {
        // Only show errors for actual file issues, not max files limit
        if (!message.includes('Maximum') && !message.includes('maximum')) {
            console.error(`File rejected: ${file.name} - ${message}`);
            const userFriendlyMessage = message;
            onUpdateState({
                files: [],
                parsedData: null,
                isProcessing: false,
                canProceed: false,
                errorMessage: userFriendlyMessage,
            });
        }
    }, [onUpdateState]);

    return (
        <div className="space-y-4">
            {/* File Upload */}
            <div>
                <FileUpload
                    value={wizardState.files}
                    onValueChange={handleValueChange}
                    onFileReject={handleFileReject}
                    accept=".csv,.xlsx,.xls"
                    maxFiles={10}
                    maxSize={10 * 1024 * 1024} // 10MB
                    disabled={wizardState.isProcessing}
                >
                    <FileUploadDropzone>
                        <div className="flex flex-col items-center gap-3 text-center">
                            <div className="flex items-center justify-center rounded-full border-2 border-dashed border-border p-4">
                                <FileText className="w-8 h-8 text-muted-foreground" />
                            </div>
                            <div>
                                <p className="font-medium text-sm">
                                    {wizardState.isProcessing ? 'Processing...' : 'Drop file here or click to browse'}
                                </p>
                                <p className="text-muted-foreground text-xs mt-1">
                                    CSV or Excel, max 10MB
                                </p>
                            </div>
                        </div>
                        <FileUploadTrigger asChild>
                            <Button
                                variant="outline"
                                size="sm"
                                className="mt-4"
                                disabled={wizardState.isProcessing}
                            >
                                Browse Files
                            </Button>
                        </FileUploadTrigger>
                    </FileUploadDropzone>

                    <FileUploadList>
                        {wizardState.files.map((file, index) => (
                            <FileUploadItem key={index} value={file}>
                                <FileUploadItemPreview />
                                <FileUploadItemMetadata />
                                <FileUploadItemDelete asChild>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-7 w-7"
                                        disabled={wizardState.isProcessing}
                                    >
                                        ×
                                    </Button>
                                </FileUploadItemDelete>
                            </FileUploadItem>
                        ))}
                    </FileUploadList>
                </FileUpload>
            </div>

            {/* Processing Status */}
            {wizardState.isProcessing && (
                <div className="text-center py-2">
                    <div className="inline-flex items-center gap-2 text-primary text-sm">
                        <div className="animate-spin rounded-full h-3 w-3 border-2 border-primary border-t-transparent"></div>
                        Processing...
                    </div>
                </div>
            )}

            {/* Error Message */}
            {wizardState.errorMessage && (
                <div className="bg-destructive/10 border border-destructive rounded p-3">
                    <div className="flex items-center gap-2">
                        <svg className="w-4 h-4 text-destructive flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                        </svg>
                        <p className="text-destructive text-sm">{wizardState.errorMessage}</p>
                    </div>
                </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between pt-4">
                <Button variant="outline" onClick={onBack}>
                    Back
                </Button>
                <Button
                    onClick={onNext}
                    disabled={!wizardState.canProceed || wizardState.isProcessing}
                >
                    Next: Review Data
                </Button>
            </div>
        </div>
    );
};