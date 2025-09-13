import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ActivityLogFilters } from "@/features/activity-log/components/activity-log-filters";
import { getActivities } from "@/features/activity-log/server/get-activities";
import Pagination from "@/features/shared/components/pagination";
import { loadPaginationSearchParams } from "@/features/shared/search-params/pagination";
import { getReadableActionResult } from "@/lib/safe-action";
import { ActivityStatus } from "@/prisma.gen/enums";
import { formatDistanceToNow } from "date-fns";
import { Database, History, User } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogTrigger,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export default async function ActivityLogPage({
  searchParams,
}: PageProps<"/activity-log">) {
  const { page, limit } = loadPaginationSearchParams(await searchParams);

  const result = await getActivities({
    limit,
    page,

    // entity,
    // status,
    // userId
  });

  const { message, success } = getReadableActionResult(result);

  console.log(result);

  const activities = result.data?.success ? result.data.payload.activities : [];
  const totalActivities = result.data?.success
    ? result.data.pagination.total
    : 0;

  const pagination = result.data?.pagination;

  const error = success ? null : message;
  console.log(message);

  // Get unique entity types for filters
  const uniqueEntityTypes = activities.reduce((acc: string[], activity) => {
    if (activity.entityType && !acc.includes(activity.entityType)) {
      acc.push(activity.entityType);
    }
    return acc;
  }, []);

  const search = "";
  const entity = "";
  const status: ActivityStatus = "FAILED";

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Activity Log</h1>
          <p className="text-muted-foreground mt-1">
            Track all workspace activities and user actions
          </p>
        </div>
        <Badge variant="outline" className="hidden sm:inline-flex">
          {totalActivities} total
        </Badge>
      </div>

      {/* Filters + Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div>
              <CardTitle>Recent Activities</CardTitle>
              <CardDescription>Latest user and system actions</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <ActivityLogFilters uniqueEntityTypes={uniqueEntityTypes} />
          </div>

          {error && <div className="text-sm text-red-600 mb-4">{error}</div>}

          <div className="rounded-md border">
            <div className="w-full overflow-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-[110px]">Status</TableHead>
                    <TableHead className="min-w-[140px]">Entity</TableHead>
                    <TableHead className="min-w-[160px]">User</TableHead>
                    <TableHead className="min-w-[220px]">Action</TableHead>
                    <TableHead className="min-w-[160px]">When</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activities.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center">
                        <div className="flex flex-col items-center gap-2 text-muted-foreground">
                          <History className="h-8 w-8" />
                          <p className="text-sm">
                            {search || status || entity
                              ? "No matching activities"
                              : "No activities yet"}
                          </p>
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
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Database className="h-3 w-3 text-muted-foreground" />
                              <span className="font-medium text-sm">
                                {activity.entityType || "—"}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <User className="h-3 w-3 text-muted-foreground" />
                              <div className="flex flex-col">
                                <span>{activity.user?.name || "Unknown"}</span>
                                <span className="text-xs text-muted-foreground">
                                  {activity.user?.email || "—"}
                                </span>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-start gap-2 max-w-[320px]">
                              <p
                                className="text-sm leading-snug line-clamp-2 flex-1"
                                title={activity.action}
                              >
                                {activity.action?.length > 120
                                  ? activity.action.slice(0, 120) + "..."
                                  : activity.action}
                              </p>
                              {activity.action &&
                                activity.action.length > 120 && (
                                  <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-6 px-2 text-xs"
                                      >
                                        View
                                      </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent className="max-w-lg">
                                      <AlertDialogHeader>
                                        <AlertDialogTitle>
                                          Full Action Message
                                        </AlertDialogTitle>
                                        <AlertDialogDescription asChild>
                                          <div className="whitespace-pre-wrap break-words text-left text-sm max-h-[60vh] overflow-auto border rounded-md p-3 bg-muted/40 font-mono">
                                            {activity.action}
                                          </div>
                                        </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                        <AlertDialogCancel>
                                          Close
                                        </AlertDialogCancel>
                                      </AlertDialogFooter>
                                    </AlertDialogContent>
                                  </AlertDialog>
                                )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex flex-col text-xs text-muted-foreground gap-1">
                              <span>
                                {formatDistanceToNow(
                                  new Date(activity.createdAt),
                                  {
                                    addSuffix: true,
                                  }
                                )}
                              </span>
                              <span className="font-mono opacity-70">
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

          {pagination && (
            <div className="mt-4">
              <Pagination {...pagination} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
