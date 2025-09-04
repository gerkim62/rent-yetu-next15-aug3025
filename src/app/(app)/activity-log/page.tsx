import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ActivityItemWrapper } from "@/features/activity-log/components/activity-item-wrapper";
import { ActivityLogFilters } from "@/features/activity-log/components/activity-log-filters";
import { getActivities } from "@/features/activity-log/helpers/get-activities";
import Pagination from "@/features/shared/components/pagination";
import { loadPaginationSearchParams } from "@/features/shared/search-params/pagination";
import { getReadableActionResult } from "@/lib/safe-action";
import { ActivityStatus } from "@/prisma.gen/enums";
import { History } from "lucide-react";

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
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <History className="h-6 w-6" />
          <div>
            <h1 className="text-2xl font-bold">Activity Log</h1>
            <p className="text-gray-600">
              Track all workspace activities and user actions
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="hidden sm:flex">
            {totalActivities} total activities
          </Badge>
        </div>
      </div>

      {/* Filters */}
      <ActivityLogFilters uniqueEntityTypes={uniqueEntityTypes} />

      {/* Error Message */}
      {error && (
        <Card>
          <CardContent className="py-4">
            Error
            <div className="text-red-600">{error}</div>
          </CardContent>
        </Card>
      )}

      {/* Activities List */}
      <div className="space-y-4">
        {activities.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center">
              <History className="h-12 w-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No activities found
              </h3>
              <p className="text-gray-600">
                {search || status || entity
                  ? "Try adjusting your filters to see more activities."
                  : "Activities will appear here as users perform actions in the workspace."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activities.map((activity) => (
              <ActivityItemWrapper key={activity.id} activity={activity} />
            ))}
          </div>
        )}

        {pagination && <Pagination {...pagination} />}
      </div>
    </div>
  );
}
