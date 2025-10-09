export interface BulkUploadWizardProps {
  headers: string[];
  title: string;
  description: string;
  templatename: string;
  children: React.ReactNode;
  onUpload: (data: Record<string, unknown>[]) => void;
}

export interface ValidationResult {
  valid: boolean;
  message: string;
  errors?: ValidationError[];
}

export interface ValidationError {
  type:
    | "missing_header"
    | "extra_header"
    | "invalid_data"
    | "empty_row"
    | "duplicate";
  message: string;
  row?: number;
  column?: string;
  value?: unknown;
}

export interface Status {
  type: "idle" | "loading" | "success" | "error";
  message: string;
}

export interface FileProcessingResult {
  success: boolean;
  data?: Record<string, unknown>[];
  error?: string;
}

export type WizardStep = "download" | "upload" | "review";

export interface WizardState {
  currentStep: WizardStep;
  files: File[];
  parsedData: Record<string, unknown>[] | null;
  isProcessing: boolean;
  canProceed: boolean;
  errorMessage?: string;
  validationResult?: ValidationResult;
}

export interface StepIndicatorProps {
  currentStep: WizardStep;
  completedSteps: WizardStep[];
  onStepClick?: (step: WizardStep) => void;
}

export interface RequiredHeadersProps {
  headers: string[];
}

export interface DataPreviewTableProps {
  data: Record<string, unknown>[];
  maxRows?: number;
}

export interface ValidationErrorsProps {
  errors: ValidationError[];
  onDownloadErrors?: () => void;
}

export interface StepProps {
  headers?: string[];
  templatename?: string;
  wizardState: WizardState;
  onNext: () => void;
  onBack: () => void;
  onUpdateState: (updates: Partial<WizardState>) => void;
}
