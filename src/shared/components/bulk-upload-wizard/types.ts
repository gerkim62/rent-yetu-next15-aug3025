export type TemplateHeader = {
  label: string;
  description: string;
};

export interface ValidationResult<T = Record<string, unknown>> {
  success: boolean;
  data?: T[];
  error?: string;
  errors?: ValidationError[];
}

export interface BulkUploadWizardProps<T = Record<string, unknown>> {
  headers: TemplateHeader[];
  title: string;
  description: string;
  templatename: string;
  children: React.ReactNode;
  validate: (data: Record<string, unknown>[]) => ValidationResult<T>;
  onUpload: (data: T[]) => void;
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
}

export interface StepIndicatorProps {
  currentStep: WizardStep;
  completedSteps: WizardStep[];
  onStepClick?: (step: WizardStep) => void;
}

export interface RequiredHeadersProps {
  headers: TemplateHeader[];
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
  headers?: TemplateHeader[];
  templatename?: string;
  wizardState: WizardState;
  onNext: () => void;
  onBack: () => void;
  onUpdateState: (updates: Partial<WizardState>) => void;
}
