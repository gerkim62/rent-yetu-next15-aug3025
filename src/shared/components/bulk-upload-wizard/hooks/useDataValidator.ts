import { useCallback } from "react";
import { ValidationResult, ValidationError } from "../types";

export const useDataValidator = (requiredHeaders: string[]) => {
  const validateData = useCallback(
    (data: Record<string, unknown>[]): ValidationResult => {
      const errors: ValidationError[] = [];

      // Check if data exists
      if (!data || data.length === 0) {
        return {
          valid: false,
          message: "No data found in the uploaded file",
          errors: [
            {
              type: "invalid_data",
              message: "The file appears to be empty or contains no valid data",
            },
          ],
        };
      }

      // Validate headers
      if (data[0]) {
        const headerValidation = validateHeaders(data[0], requiredHeaders);
        if (!headerValidation.valid) {
          errors.push(...(headerValidation.errors || []));
        }
      } else {
        errors.push({
          type: "invalid_data",
          message: "No data rows found to validate headers",
        });
      }

      // Validate each row
      data.forEach((row, index) => {
        const rowErrors = validateRow(row, index + 1); // +1 because data is 0-indexed but rows are 1-indexed
        errors.push(...rowErrors);
      });

      // Check for duplicates if needed (optional enhancement)
      const duplicateErrors = checkForDuplicates(data);
      errors.push(...duplicateErrors);

      const isValid = errors.length === 0;

      return {
        valid: isValid,
        message: isValid
          ? `Data validation successful. ${data.length} rows ready for upload.`
          : `Found ${errors.length} validation error${
              errors.length !== 1 ? "s" : ""
            }. Please fix the issues and re-upload.`,
        errors,
      };
    },
    [requiredHeaders]
  );

  return { validateData };
};

const validateHeaders = (
  firstRow: Record<string, unknown>,
  requiredHeaders: string[]
): ValidationResult => {
  const errors: ValidationError[] = [];
  const uploadedHeaders = Object.keys(firstRow);
  const normalizedUploadedHeaders = uploadedHeaders.map((h) =>
    h.trim().toLowerCase()
  );
  const normalizedRequiredHeaders = requiredHeaders.map((h) =>
    h.trim().toLowerCase()
  );

  // Check for extra headers
  const extraHeaders = uploadedHeaders.filter(
    (h) => !normalizedRequiredHeaders.includes(h.trim().toLowerCase())
  );

  // Check for missing headers
  const missingHeaders = requiredHeaders.filter(
    (h) => !normalizedUploadedHeaders.includes(h.trim().toLowerCase())
  );

  if (extraHeaders.length > 0) {
    errors.push({
      type: "extra_header",
      message: `Extra columns found: ${extraHeaders.join(", ")}`,
    });
  }

  if (missingHeaders.length > 0) {
    errors.push({
      type: "missing_header",
      message: `Missing required columns: ${missingHeaders.join(", ")}`,
    });
  }

  return {
    valid: errors.length === 0,
    message:
      errors.length === 0 ? "Headers are valid" : "Header validation failed",
    errors,
  };
};

const validateRow = (
  row: Record<string, unknown>,
  rowNumber: number
): ValidationError[] => {
  const errors: ValidationError[] = [];

  // Check for empty rows
  const hasData = Object.values(row).some(
    (value) =>
      value !== null && value !== undefined && String(value).trim() !== ""
  );

  if (!hasData) {
    errors.push({
      type: "empty_row",
      message: "Row appears to be empty",
      row: rowNumber,
    });
  }

  // Additional row-level validations can be added here
  // For example: data type validation, required field validation, etc.

  return errors;
};

const checkForDuplicates = (
  data: Record<string, unknown>[]
): ValidationError[] => {
  const errors: ValidationError[] = [];
  const seen = new Map<string, number>();

  data.forEach((row, index) => {
    const key = JSON.stringify(row);
    const firstRow = seen.get(key);
    if (firstRow !== undefined) {
      errors.push({
        type: "duplicate",
        message: `Duplicate row found. This row is identical to row ${firstRow + 1}`,
        row: index + 1,
      });
    } else {
      seen.set(key, index);
    }
  });

  return errors;
};
