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
import { format } from "date-fns";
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
            <h1 className="text-3xl font-bold tracking-tight">
               Requests
            </h1>
            <div className="flex items-center gap-2">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Request
              </Button>
            </div>
          </div>
          <p className="text-muted-foreground mt-1 w-full">
            {result?.data?.success
              ? "Manage your maintenance requests"
              : result?.data?.message || "Failed to load maintenance requests"}
          </p>
        </div>
        <Card>
          <CardContent className="py-8">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Wrench />
                </EmptyMedia>
                <EmptyTitle>
                  {result?.data?.success
                    ? "No maintenance requests found"
                    : "Error loading maintenance requests"}
                </EmptyTitle>
                <EmptyDescription>
                  {result?.data?.success
                    ? "Get started by adding your first maintenance request."
                    : result?.data?.message ||
                      "Failed to load maintenance requests"}
                </EmptyDescription>
              </EmptyHeader>
              {result?.data?.success && (
                <EmptyContent>
                  <Button>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Request
                  </Button>
                </EmptyContent>
              )}
            </Empty>
          </CardContent>
        </Card>
      </div>
    );
  }

  const maintenanceRequests = result.data.payload.maintenanceRequests;

  return (
    <div className="flex-1 space-y-4">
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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Requests</CardTitle>
              <CardDescription>
                Maintenance requests
              </CardDescription>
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
                  "Cost (Ksh)": request.cost ? request.cost.toFixed(2) : "",
                  "Affected Properties": affectedPropertiesNames || "None",
                  "Affected Units": affectedUnitsNames || "None",
                };
              })}
            />
          </div>
        </CardHeader>
        <CardContent>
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
                        <div className="truncate">{request.description}</div>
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
                        {format(new Date(request.createdAt), "PPP")}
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
          )}
        </CardContent>
      </Card>

      {/* Pagination */}
      <Pagination
        {...result.data.pagination}
        existingSearchParams={awaitedSearchParams}
      />
    </div>
  );
}
