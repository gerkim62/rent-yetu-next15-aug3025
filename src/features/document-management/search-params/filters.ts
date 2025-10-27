import { DocumentsFiltersSchema } from "../schemas/filters";

export function loadDocumentsFiltersSearchParams(searchParams: Record<string, string | string[]>) {
  const filters: Record<string, string | undefined> = {};

  Object.keys(searchParams).forEach(key => {
    const value = searchParams[key];
    filters[key] = Array.isArray(value) ? value[0] : value;
  });

  return DocumentsFiltersSchema.parse(filters);
}