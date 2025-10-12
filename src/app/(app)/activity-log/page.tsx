import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ExportActivities } from "@/features/activity-log/components/export-activities";
import { loadActivityLogFiltersSearchParams } from "@/features/activity-log/search-params/filters";
import { getActivities } from "@/features/activity-log/server/get-activities";
import { getOrganizationMembers } from "@/features/activity-log/server/get-organization-members";
import { FilterBar } from "@/shared/components/filter-bar";
import Pagination from "@/shared/components/pagination";
import SearchInput from "@/shared/components/search-input";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { formatDistanceToNow } from "date-fns";
import { Database, History, User } from "lucide-react";
import Link from "next/link";

import { ErrorLoading } from "@/shared/components";

export default async function ActivityLogPage({
  searchParams,
}: PageProps<"/activity-log">) {
  const { page, limit } = loadPaginationSearchParams(await searchParams);
  const { status, entityType, userId, q } = loadActivityLogFiltersSearchParams(
    await searchParams
  );

  const result = await getActivities({
    limit,
    page,
    status: status === "unspecified" ? undefined : status,
    entityType: entityType === "unspecified" ? undefined : entityType,
    userId: userId === "unspecified" ? undefined : userId,
    q,
  });

  const membersResult = await getOrganizationMembers();

  if (!result?.data?.success || !result?.data?.payload) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Activity Log</h1>
          </div>
        </div>
        <div className="rounded border">
          <ErrorLoading
            title="Error loading activity log"
            subtitle={result?.data?.message || "Failed to load activity log"}
            icon={<History />}
          />
        </div>
      </div>
    );
  }

  console.log(result);

  const activities = result.data.payload.activities;
  const totalActivities = result.data.pagination.total;
  const pagination = result.data.pagination;

  const members = membersResult.data?.success
    ? membersResult.data.payload.members
    : [];

  // Get unique entity types for filters
  const uniqueEntityTypes = (
    result.data?.payload?.entities.map((e) => e.entityType) || []
  ).filter(Boolean);

  // Build filter configurations with proper typing
  const statusOptions = [
    { value: "unspecified", label: "All Statuses" },
    { value: "SUCCEEDED", label: "Succeeded" },
    { value: "FAILED", label: "Failed" },
    { value: "UNAUTHORIZED", label: "Unauthorized" },
  ] satisfies [
    { value: string; label: string },
    ...{ value: string; label: string }[]
  ];

  const entityTypeOptions: [
    { value: string; label: string },
    ...{ value: string; label: string }[]
  ] = [
    { value: "unspecified", label: "All Entities" },
    ...uniqueEntityTypes.map((type) => ({
      value: type,
      label: type,
    })),
  ];

  const userIdOptions: [
    { value: string; label: string },
    ...{ value: string; label: string }[]
  ] = [
    { value: "unspecified", label: "All Members" },
    ...members.map((member) => ({
      value: member.userId,
      label: member.user.name || member.user.email,
    })),
  ];

  return (
    <div className="min-h-full bg-background">
      <div className="w-full mx-auto space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">Activity Log</h1>
          <div className="flex items-center gap-2 text-sm">
            <Badge
              variant="outline"
              className="sm:inline-flex text-xs py-0.5 px-2"
            >
              Filtered {totalActivities} logs
            </Badge>
          </div>
        </div>
        <p className="text-muted-foreground mt-1 w-full">
          Monitor system activities and user actions
        </p>
      </div>

      {/* Filters + Table */}
      <div className="space-y-4">
        <div className="space-y-3">
          <SearchInput />
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
            <FilterBar
              filters={[
                {
                  searchParam: "status",
                  placeholder: "Status",
                  options: statusOptions,
                },
                {
                  searchParam: "entityType",
                  placeholder:
                    uniqueEntityTypes.length > 0
                      ? "Select Entity"
                      : "No Entities",
                  options: entityTypeOptions,
                },
                {
                  searchParam: "userId",
                  placeholder:
                    members.length > 0 ? "Select Member" : "No Members",
                  options: userIdOptions,
                },
              ]}
            />
            <div className="ml-auto">
              <ExportActivities
                visibleData={activities.map((activity) => ({
                  "Activity ID": activity.id,
                  Action: activity.action,
                  Status: activity.status,
                  "Entity Type": activity.entityType ?? "",
                  "Entity ID": activity.entityId ?? "",
                  "User Name": activity.user?.name ?? "",
                  "User Email": activity.user?.email ?? "",
                  Timestamp: new Date(activity.createdAt).toLocaleString(),
                  "Created At": new Date(activity.createdAt).toISOString().split("T")[0],
                }))}
              />
            </div>
          </div>
        </div>

        <div className="rounded border">
          <div className="w-full overflow-x-auto">
            <Table className="text-sm">
              <TableHeader>
                <TableRow className="text-xs">
                  <TableHead className="w-[80px] md:w-[110px]">
                    Status
                  </TableHead>
                  <TableHead className="min-w-[120px] hidden sm:table-cell">
                    Entity
                  </TableHead>
                  <TableHead className="min-w-[160px] hidden md:table-cell">
                    User
                  </TableHead>
                  <TableHead className="min-w-[200px]">Action</TableHead>
                  <TableHead className="min-w-[140px] md:min-w-[160px]">
                    When
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {activities.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center">
                      <div className="flex flex-col items-center gap-2 text-muted-foreground">
                        <History className="h-8 w-8" />
                        <p className="text-sm">
                          {status !== "unspecified" ||
                          entityType !== "unspecified" ||
                          userId !== "unspecified" ||
                          q
                            ? "No matching activities"
                            : "No activities yet"}
                        </p>

                        {(status !== "unspecified" ||
                          entityType !== "unspecified" ||
                          userId !== "unspecified" ||
                          q) && (
                          <Button variant="link" size="sm" asChild>
                            <Link href="/activity-log">Clear filters</Link>
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  activities.map((activity) => {
                    const statusVariant = (s: string) => {
                      switch (s) {
                        case "SUCCEEDED":
                          return "default" as const;
                        case "FAILED":
                          return "destructive" as const;
                        case "UNAUTHORIZED":
                          return "secondary" as const;
                        default:
                          return "outline" as const;
                      }
                    };
                    return (
                      <TableRow key={activity.id} className="group">
                        <TableCell>
                          <div className="flex flex-col gap-1">
                            <Badge
                              variant={statusVariant(activity.status)}
                              className="w-min"
                            >
                              {activity.status}
                            </Badge>
                          </div>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                          <div className="flex items-center gap-2">
                            <Database className="h-3 w-3 text-muted-foreground" />
                            <span className="font-medium text-xs md:text-sm">
                              {activity.entityType || "—"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          <div className="flex items-center gap-2 text-xs md:text-sm">
                            <User className="h-3 w-3 text-muted-foreground" />
                            <div className="flex flex-col">
                              <span>{activity.user?.name || "Unknown"}</span>
                              <span className="text-[10px] md:text-xs text-muted-foreground">
                                {activity.user?.email || "—"}
                              </span>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-start gap-2 text-ellipsis max-w-[320px]">
                            <p
                              className="text-sm leading-snug line-clamp-2 flex-1"
                              title={activity.action}
                            >
                              {activity.action?.length > 120
                                ? activity.action.slice(0, 120) + "..."
                                : activity.action}
                            </p>
                            {activity.action && (
                              <Dialog>
                                <DialogTrigger asChild>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="h-6 px-2 text-xs"
                                  >
                                    View
                                  </Button>
                                </DialogTrigger>
                                <DialogContent className="max-w-lg w-[90vw]">
                                  <DialogHeader>
                                    <DialogTitle>
                                      Full Action Message
                                    </DialogTitle>
                                    <div className="text-sm text-muted-foreground">
                                      Performed by {activity.user?.name || activity.user?.email || "Unknown"} on {new Date(activity.createdAt).toLocaleString()}
                                    </div>
                                    <DialogDescription asChild>
                                      <div className="whitespace-pre-wrap break-words text-left text-sm max-h-[60vh] overflow-auto border rounded-md p-3 bg-muted/40 font-mono">
                                        {activity.action}
                                      </div>
                                    </DialogDescription>
                                  </DialogHeader>
                                  <DialogFooter>
                                    <DialogClose>Close</DialogClose>
                                  </DialogFooter>
                                </DialogContent>
                              </Dialog>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col text-[10px] md:text-xs text-muted-foreground gap-1">
                            <span className="font-medium text-xs md:text-sm text-foreground">
                              {formatDistanceToNow(
                                new Date(activity.createdAt),
                                {
                                  addSuffix: true,
                                }
                              )}
                            </span>
                            <span className="font-mono opacity-70 hidden sm:block">
                              {new Date(activity.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
          </div>

        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center">
            <Pagination
              {...pagination}
              existingSearchParams={await searchParams}
            />
          </div>
        )}
      </div>
      </div>
    </div>
  );
}
