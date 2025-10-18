import { Badge } from "@/components/ui/badge";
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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ActionButton } from "@/components/ui/action-button";
import MaintenanceRequestsFilters from "@/features/maintenance-requests/components/filters";
import { ExportMaintenanceRequests } from "@/features/maintenance-requests/components/export-maintenance-requests";
import { StatusBadge } from "@/features/maintenance-requests/components/status-badge";
import { UpsertMaintenanceRequestModal } from "@/features/maintenance-requests/components/upsert";
import { loadMaintenanceRequestsFiltersSearchParams } from "@/features/maintenance-requests/search-params";
import { getMaintenanceRequests } from "@/features/maintenance-requests/server/get-maintenance-requests";
import { deleteMaintenanceRequest } from "@/features/maintenance-requests/actions/delete-maintenance-request";
import Pagination from "@/shared/components/pagination";
import { ErrorLoading } from "@/shared/components";
import DetailsViewDialog from "@/shared/components/details-view-dialog";
import { format } from "date-fns-tz";
import { formatCurrency } from "@/lib/format";
import { LOCAL_TIMEZONE } from "@/shared/constants/date";
import { Wrench, Pencil, Plus, Trash2 } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function MaintenanceRequestsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[]>>;
}) {
  const awaitedSearchParams = await searchParams;
  const filters =
    loadMaintenanceRequestsFiltersSearchParams(awaitedSearchParams);

  const result = await getMaintenanceRequests(filters);

  if (!result?.data?.success || !result?.data?.payload) {
    return (
      <div className="flex-1 space-y-4">
        <div className="flex flex-col items-center justify-between">
          <div className="flex items-center justify-between gap-4 w-full">
            <h1 className="text-3xl font-bold tracking-tight">Requests</h1>
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            {result?.data?.message || "Failed to load maintenance requests"}
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <ErrorLoading
              title="Error loading maintenance requests"
              subtitle={
                result?.data?.message || "Failed to load maintenance requests"
              }
              icon={<Wrench />}
            />
          </CardContent>
        </Card>
      </div>
    );
  }

  const maintenanceRequests = result.data.payload.maintenanceRequests;

  return (
    <div className="min-h-full bg-background">
      <div className="space-y-8">
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">
            Maintenance <span className="hidden sm:inline">Requests</span>
          </h1>
          <div className="flex items-center gap-2">
            <UpsertMaintenanceRequestModal>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Request
              </Button>
            </UpsertMaintenanceRequestModal>
          </div>
        </div>
        <p className="text-muted-foreground mt-1 w-full">
          Maintenance requests for your properties
        </p>
      </div>

      {/* Filters */}
      <MaintenanceRequestsFilters />

      {/* Maintenance Requests Table */}
        <Card className="bg-card rounded-xl shadow-none border-0 sm:shadow-sm sm:border  py-0">
        <div className="sm:p-6 lg:p-8">
        <CardHeader className="px-0">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Requests</CardTitle>
              <CardDescription>Maintenance requests</CardDescription>
            </div>
            <ExportMaintenanceRequests
              visibleData={maintenanceRequests.map((request) => {
                const affectedPropertiesNames = request.affectedProperties
                  .map((p) => p.name)
                  .join(", ");

                const affectedUnitsNames = request.affectedUnits
                  .map((u) => `${u.property.name} - ${u.name}`)
                  .join(", ");

                return {
                  "Request ID": request.id,
                  Title: request.title,
                  Description: request.description,
                  Status: String(request.status).replaceAll("_", " "),
                  "Cost (Ksh)": request.cost ? formatCurrency(request.cost, "Ksh").replace("Ksh ", "") : "",
                  "Affected Properties": affectedPropertiesNames || "None",
                  "Affected Units": affectedUnitsNames || "None",
                };
              })}
            />
          </div>
        </CardHeader>
        <CardContent className="px-0">
          {maintenanceRequests.length === 0 ? (
            <div className="py-8">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <Wrench />
                  </EmptyMedia>
                  <EmptyTitle>No maintenance requests found</EmptyTitle>
                  <EmptyDescription>
                    {filters.q ||
                    (filters.status && filters.status !== "unspecified") ||
                    filters.propertyId ||
                    filters.unitId
                      ? "No maintenance requests match your current filters."
                      : "Get started by adding your first maintenance request."}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  {filters.q ||
                  (filters.status && filters.status !== "unspecified") ||
                  filters.propertyId ||
                  filters.unitId ? (
                    <Button asChild variant="link" size="sm">
                      <Link href="/maintenance-requests">Clear filters</Link>
                    </Button>
                  ) : (
                    <UpsertMaintenanceRequestModal>
                      <Button>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Request
                      </Button>
                    </UpsertMaintenanceRequestModal>
                  )}
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <div className="rounded border sm:border-0">
              <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Affected Properties</TableHead>
                    <TableHead>Affected Units</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {maintenanceRequests.map((request) => (
                    <TableRow key={request.id}>
                      <TableCell className="font-medium">
                        {request.title}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={request.status} />
                      </TableCell>
                      <TableCell className="max-w-xs">
                        <DetailsViewDialog
                          title="Maintenance Request Description"
                          description={request.description}
                        >
                          <button className="text-left text-primary hover:text-primary/80 underline decoration-dotted cursor-pointer truncate max-w-full">
                            {request.description.length > 20
                              ? `${request.description.slice(0, 20)}...`
                              : request.description}
                          </button>
                        </DetailsViewDialog>
                      </TableCell>
                      <TableCell>
                        {request.affectedProperties.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {request.affectedProperties.map((prop) => (
                              <Badge key={prop.id} variant="secondary">
                                {prop.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {request.affectedUnits.length > 0 ? (
                          <div className="flex flex-wrap gap-1">
                            {request.affectedUnits.map((unit) => (
                              <Badge key={unit.id} variant="outline">
                                {unit.property.name} - {unit.name}
                              </Badge>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">None</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {format(new Date(request.createdAt), "PPP", { timeZone: LOCAL_TIMEZONE })}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <UpsertMaintenanceRequestModal
                            maintenanceRequest={request}
                          >
                            <Button variant="ghost" size="sm">
                              <Pencil className="h-4 w-4" />
                            </Button>
                          </UpsertMaintenanceRequestModal>
                          <ActionButton
                            action={deleteMaintenanceRequest.bind(null, {
                              id: request.id,
                            })}
                            requireAreYouSure
                            areYouSureDescription="The selected maintenance request will be permanently deleted. This action cannot be undone."
                            yesText="Yes, delete"
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">
                              Delete maintenance request
                            </span>
                          </ActionButton>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            </div>
          )}
        </CardContent>
        </div>
      </Card>

      {/* Pagination */}
      <Pagination
        {...result.data.pagination}
        existingSearchParams={awaitedSearchParams}
      />
      </div>
    </div>
  );
}
