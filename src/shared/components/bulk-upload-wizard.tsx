import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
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
import { AlertCircle, CheckCircle2, Download, FileText, X } from 'lucide-react';
import Papa from 'papaparse';
import { useCallback, useState, ReactNode } from 'react';
import * as XLSX from 'xlsx';

const isRecord = (value: unknown): value is Record<string, unknown> => {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
};

interface BulkUploadWizardProps {
    headers: string[];
    title: string;
    children: ReactNode;
    onUpload: (data: Record<string, unknown>[]) => void;
}

interface ValidationResult {
    valid: boolean;
    message: string;
}

interface Status {
    type: 'idle' | 'loading' | 'success' | 'error';
    message: string;
}

export const BulkUploadWizard = ({
    headers,
    title,
    children,
    onUpload
}: BulkUploadWizardProps) => {
    const [isOpen, setIsOpen] = useState<boolean>(false);
    const [files, setFiles] = useState<File[]>([]);
    const [data, setData] = useState<Record<string, unknown>[] | null>(null);
    const [status, setStatus] = useState<Status>({ type: 'idle', message: '' });

    const downloadTemplate = (): void => {
        const csvContent = headers.join(',') + '\n';
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${title.replace(/\s+/g, '_')}_template.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const validateData = (parsedData: unknown[]): ValidationResult => {
        if (!parsedData || parsedData.length === 0) {
            return { valid: false, message: 'No data in the uploaded file' };
        }

        if (!isRecord(parsedData[0])) {
            return { valid: false, message: 'Invalid data format' };
        }

        const firstRow = parsedData[0];
        const uploadedHeaders = Object.keys(firstRow);
        const normalizedUploadedHeaders = uploadedHeaders.map(h => h.trim().toLowerCase());
        const normalizedTemplateHeaders = headers.map(h => h.trim().toLowerCase());

        const extraHeaders = uploadedHeaders.filter(
            h => !normalizedTemplateHeaders.includes(h.trim().toLowerCase())
        );
        const missingHeaders = headers.filter(
            h => !normalizedUploadedHeaders.includes(h.trim().toLowerCase())
        );

        if (extraHeaders.length > 0 && missingHeaders.length > 0) {
            return {
                valid: false,
                message: `Headers don't match template. Extra columns: ${extraHeaders.join(', ')}. Missing columns: ${missingHeaders.join(', ')}`
            };
        }

        if (extraHeaders.length > 0) {
            return {
                valid: false,
                message: `Extra columns found: ${extraHeaders.join(', ')}`
            };
        }

        if (missingHeaders.length > 0) {
            return {
                valid: false,
                message: `Missing required columns: ${missingHeaders.join(', ')}`
            };
        }

        return { valid: true, message: 'Ready to upload' };
    };

    const processFile = useCallback((file: File): void => {
        setStatus({ type: 'loading', message: 'Processing file...' });

        const fileExtension = file.name.split('.').pop()?.toLowerCase();

        if (fileExtension === 'csv') {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    const data = results.data.filter(isRecord);
                    if (data.length !== results.data.length) {
                        setStatus({ type: 'error', message: 'Invalid data format' });
                        return;
                    }
                    const validation = validateData(data);
                    setData(data);
                    setStatus({
                        type: validation.valid ? 'success' : 'error',
                        message: validation.message
                    });
                },
                error: (error) => {
                    setStatus({ type: 'error', message: `Error parsing CSV: ${error.message}` });
                }
            });
        } else if (fileExtension === 'xlsx' || fileExtension === 'xls') {
            const reader = new FileReader();
            reader.onload = (evt: ProgressEvent<FileReader>) => {
                try {
                    const bstr = evt.target?.result;
                    const workbook = XLSX.read(bstr, { type: 'binary' });

                    if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
                        setStatus({ type: 'error', message: 'No sheets found in the Excel file' });
                        return;
                    }

                    const sheetName = workbook.SheetNames[0];
                    if (!sheetName) {
                        setStatus({ type: 'error', message: 'Sheet not found' });
                        return;
                    }
                    const firstSheet = workbook.Sheets[sheetName];
                    if (!firstSheet) {
                        setStatus({ type: 'error', message: 'Sheet not found' });
                        return;
                    }
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet)

                    const data = jsonData.filter(isRecord);
                    if (data.length !== jsonData.length) {
                        setStatus({ type: 'error', message: 'Invalid data format' });
                        return;
                    }
                    const validation = validateData(data);
                    setData(data);
                    setStatus({
                        type: validation.valid ? 'success' : 'error',
                        message: validation.message
                    });
                } catch (error) {
                    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
                    setStatus({ type: 'error', message: `Error parsing Excel: ${errorMessage}` });
                }
            };
            reader.readAsArrayBuffer(file);
        }
    }, [headers]);

    const handleValueChange = useCallback((newFiles: File[]): void => {
        setFiles(newFiles);
        if (newFiles.length > 0 && newFiles[0]) {
            processFile(newFiles[0]);
        } else {
            setData(null);
            setStatus({ type: 'idle', message: '' });
        }
    }, [processFile]);

    const handleUpload = (): void => {
        if (data && status.type === 'success') {
            onUpload(data);
            setIsOpen(false);
            setFiles([]);
            setData(null);
            setStatus({ type: 'idle', message: '' });
        }
    };

    const handleFileReject = (file: File, message: string): void => {
        setStatus({ type: 'error', message: `${file.name}: ${message}` });
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                {children}
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>
                        Download the template, fill it with your data, and upload it back
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Step 1: Download Template */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                        <div className="flex items-start gap-3">
                            <Download className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
                            <div className="flex-1">
                                <h3 className="font-medium text-blue-900 mb-1">Step 1: Download Template</h3>
                                <p className="text-sm text-blue-700 mb-3">
                                    Download the CSV template with the required headers
                                </p>
                                <Button
                                    onClick={downloadTemplate}
                                    variant="default"
                                    size="sm"
                                    className="bg-blue-600 hover:bg-blue-700"
                                >
                                    <Download className="w-4 h-4 mr-2" />
                                    Download Template
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Required Headers */}
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                        <h4 className="font-medium text-gray-900 mb-2">Required Headers:</h4>
                        <div className="flex flex-wrap gap-2">
                            {headers.map((header, idx) => (
                                <span
                                    key={idx}
                                    className="bg-white px-3 py-1 rounded-md text-sm border border-gray-300 text-gray-700"
                                >
                                    {header}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Step 2: Upload File */}
                    <div>
                        <h3 className="font-medium text-gray-900 mb-3">Step 2: Upload Your File</h3>
                        <FileUpload
                            value={files}
                            onValueChange={handleValueChange}
                            onFileReject={handleFileReject}
                            accept=".csv,.xlsx,.xls"
                            maxFiles={1}
                            maxSize={10 * 1024 * 1024}
                        >
                            <FileUploadDropzone>
                                <div className="flex flex-col items-center gap-2 text-center">
                                    <div className="flex items-center justify-center rounded-full border p-3">
                                        <FileText className="w-6 h-6 text-muted-foreground" />
                                    </div>
                                    <p className="font-medium text-sm">Drag & drop your file here</p>
                                    <p className="text-muted-foreground text-xs">
                                        Or click to browse (CSV or Excel files, max 10MB)
                                    </p>
                                </div>
                                <FileUploadTrigger asChild>
                                    <Button variant="outline" size="sm" className="mt-2">
                                        Browse Files
                                    </Button>
                                </FileUploadTrigger>
                            </FileUploadDropzone>

                            <FileUploadList>
                                {files.map((file, index) => (
                                    <FileUploadItem key={index} value={file}>
                                        <FileUploadItemPreview />
                                        <FileUploadItemMetadata />
                                        <FileUploadItemDelete asChild>
                                            <Button variant="ghost" size="icon" className="h-7 w-7">
                                                <X className="w-4 h-4" />
                                            </Button>
                                        </FileUploadItemDelete>
                                    </FileUploadItem>
                                ))}
                            </FileUploadList>
                        </FileUpload>
                    </div>

                    {/* Status Alert */}
                    {status.message && (
                        <Alert variant={status.type === 'error' ? 'destructive' : 'default'}>
                            {status.type === 'success' && <CheckCircle2 className="h-4 w-4" />}
                            {status.type === 'error' && <AlertCircle className="h-4 w-4" />}
                            <AlertDescription>
                                {status.message}
                                {data && status.type === 'success' && (
                                    <span className="block text-xs mt-1">
                                        {data.length} row{data.length !== 1 ? 's' : ''} detected
                                    </span>
                                )}
                            </AlertDescription>
                        </Alert>
                    )}
                </div>

                {/* Footer Actions */}
                <div className="flex items-center justify-end gap-3 pt-4 border-t">
                    <Button
                        variant="outline"
                        onClick={() => setIsOpen(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleUpload}
                        disabled={!data || status.type !== 'success'}
                    >
                        Upload Data
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
};