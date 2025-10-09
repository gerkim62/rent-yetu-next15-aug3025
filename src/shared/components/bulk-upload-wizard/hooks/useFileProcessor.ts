import { useCallback } from "react";
import Papa from "papaparse";
import * as XLSX from "xlsx";
import { FileProcessingResult } from "../types";

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

export const useFileProcessor = () => {
  const processFile = useCallback(
    async (file: File): Promise<FileProcessingResult> => {
      const fileExtension = file.name.split(".").pop()?.toLowerCase();

      try {
        if (fileExtension === "csv") {
          return await processCSV(file);
        } else if (fileExtension === "xlsx" || fileExtension === "xls") {
          return await processExcel(file);
        } else {
          return {
            success: false,
            error:
              "Unsupported file format. Please upload a CSV or Excel file.",
          };
        }
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error occurred";
        return {
          success: false,
          error: `Error processing file: ${errorMessage}`,
        };
      }
    },
    []
  );

  return { processFile };
};

const processCSV = (file: File): Promise<FileProcessingResult> => {
  return new Promise((resolve) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const data = results.data.filter(isRecord);
        if (data.length !== results.data.length) {
          resolve({
            success: false,
            error: "Invalid data format - some rows are not valid records",
          });
          return;
        }

        if (data.length === 0) {
          resolve({
            success: false,
            error: "No valid data found in the CSV file",
          });
          return;
        }

        resolve({
          success: true,
          data,
        });
      },
      error: (error) => {
        resolve({
          success: false,
          error: `Error parsing CSV: ${error.message}`,
        });
      },
    });
  });
};

const processExcel = (file: File): Promise<FileProcessingResult> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (evt: ProgressEvent<FileReader>) => {
      try {
        const bstr = evt.target?.result;
        const workbook = XLSX.read(bstr, { type: "binary" });

        if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
          resolve({
            success: false,
            error: "No sheets found in the Excel file",
          });
          return;
        }

        const sheetName = workbook.SheetNames[0];
        if (!sheetName) {
          resolve({
            success: false,
            error: "Sheet not found",
          });
          return;
        }

        const firstSheet = workbook.Sheets[sheetName];
        if (!firstSheet) {
          resolve({
            success: false,
            error: "Sheet not found",
          });
          return;
        }

        const jsonData = XLSX.utils.sheet_to_json(firstSheet);
        const data = jsonData.filter(isRecord);

        if (data.length !== jsonData.length) {
          resolve({
            success: false,
            error: "Invalid data format - some rows are not valid records",
          });
          return;
        }

        if (data.length === 0) {
          resolve({
            success: false,
            error: "No valid data found in the Excel file",
          });
          return;
        }

        resolve({
          success: true,
          data,
        });
      } catch (error) {
        const errorMessage =
          error instanceof Error ? error.message : "Unknown error";
        resolve({
          success: false,
          error: `Error parsing Excel: ${errorMessage}`,
        });
      }
    };

    reader.onerror = () => {
      resolve({
        success: false,
        error: "Error reading the file",
      });
    };

    reader.readAsArrayBuffer(file);
  });
};
