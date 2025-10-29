import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Plus, FileText, Database, Users, Building } from "lucide-react";
import Link from "next/link";

import { getDocuments } from "@/features/document-management/server/get-documents";
import { loadDocumentsFiltersSearchParams } from "@/features/document-management/search-params/filters";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import Pagination from "@/shared/components/pagination";
import { ErrorLoading, StatsGrid, StatCard } from "@/shared/components";
import DocumentsFilters from "@/features/document-management/components/filters";
import { ExportDocuments } from "@/features/document-management/components/export-documents";
import { DocumentTable } from "@/features/document-management/components/document-table";
import { AddDocumentModal } from "@/features/document-management/components/add-document-modal";
import { formatBytes } from "@/lib/format";

export default async function DocumentsPage({
  searchParams,
}: PageProps<"/documents">) {
  const awaitedSearchParams = await searchParams;
  const { q } = loadSearchQuerySearchParams(awaitedSearchParams);
  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);

  // Filter out undefined values for filters function
  const filteredSearchParams: Record<string, string | string[]> = {};
  Object.entries(awaitedSearchParams).forEach(([key, value]) => {
    if (value !== undefined) {
      filteredSearchParams[key] = value;
    }
  });

  const filters = loadDocumentsFiltersSearchParams(filteredSearchParams);

  const documentsRes = await getDocuments({
    page,
    limit,
    q,
    ...filters,
  });

  if (!documentsRes?.data?.success || !documentsRes?.data?.payload) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
          </div>
        </div>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading documents"
              subtitle={documentsRes?.data?.message || "Failed to load documents"}
              icon={<FileText />}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const documents = documentsRes.data.payload;
  const pagination = documentsRes.data.pagination;
  const stats = documentsRes.data.stats;
  const tenantOptions = documentsRes.data.tenantOptions || [];

  return (
    <div className="min-h-full bg-background">
      <div className="space-y-8">
        {/* Header */}
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Documents</h1>
            <AddDocumentModal tenantOptions={tenantOptions}>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Document
              </Button>
            </AddDocumentModal>
          </div>
          <p className="hidden md:block text-muted-foreground mt-1 w-full">
            Manage uploaded files and documents.
          </p>
        </div>

        {/* Summary Cards */}
        <StatsGrid>
          <StatCard
            title="Total Documents"
            value={stats.totalDocuments}
            description="files uploaded"
            icon={FileText}
          />
          <StatCard
            title="Total Storage Used"
            value={formatBytes(stats.totalStorage)}
            description="across all files"
            icon={Database}
          />
          <StatCard
            title="Uploading Users"
            value={stats.uploadingUsers}
            description="unique users"
            icon={Users}
          />
          <StatCard
            title="Active Tenants"
            value={stats.activeTenants}
            description="with documents"
            icon={Building}
          />
        </StatsGrid>

        {/* Filters and Table */}
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border py-0">
          <div className="sm:p-6 lg:p-8">
            <CardHeader className="px-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <CardTitle>Document Library</CardTitle>
                  <CardDescription>Search and filter your documents</CardDescription>
                </div>
                <ExportDocuments
                  visibleData={documents.map((doc) => ({
                    "Document ID": doc.id,
                    "Document Name": doc.name,
                    "Document URL": doc.url,
                    "Tenant Name": doc.tenant?.name || "",
                    "Uploaded By": doc.uploadedBy.name,
                    "File Size (bytes)": doc.sizeBytes,
                    "Upload Date": doc.createdAt.toISOString().split("T")[0],
                  }))}
                />
              </div>
            </CardHeader>
            <CardContent className="px-0">
              <DocumentsFilters tenantOptions={tenantOptions} />

              {/* Results Count */}
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-muted-foreground">
                  Showing {documents.length} of {pagination.total} documents
                </p>
              </div>

              {/* Documents Table */}
              {documents.length === 0 ? (
                <div className="py-8">
                  <Empty>
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <FileText />
                      </EmptyMedia>
                      <EmptyTitle>No documents found</EmptyTitle>
                      <EmptyDescription>
                        {q || filters.tenantId
                          ? "Try adjusting your search or filters."
                          : "Get started by uploading your first document."}
                      </EmptyDescription>
                    </EmptyHeader>
                    <EmptyContent>
                      {q || filters.tenantId ? (
                        <Button asChild variant="link" size="sm">
                          <Link href="/documents">Clear Filters</Link>
                        </Button>
                      ) : (
                        <AddDocumentModal tenantOptions={tenantOptions}>
                          <Button>
                            <Plus className="mr-2 h-4 w-4" />
                            Upload Document
                          </Button>
                        </AddDocumentModal>
                      )}
                    </EmptyContent>
                  </Empty>
                </div>
              ) : (
                <DocumentTable documents={documents} />
              )}

              {pagination.totalPages > 1 && (
                <div className="mt-6 border-t pt-4">
                  <Pagination
                    {...pagination}
                    existingSearchParams={awaitedSearchParams}
                  />
                </div>
              )}
            </CardContent>
          </div>
        </Card>
      </div>
    </div>
  );
}