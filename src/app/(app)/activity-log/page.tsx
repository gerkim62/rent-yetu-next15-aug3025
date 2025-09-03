import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ActivityItemWrapper } from "@/features/activity-log/components/activity-item-wrapper";
import { RefreshButton } from "@/features/activity-log/components/activity-log-actions";
import { ActivityLogFilters } from "@/features/activity-log/components/activity-log-filters";
import { RevokeAccessProvider } from "@/features/activity-log/components/revoke-access-provider";
import { loadPaginationSearchParams } from "@/features/shared/search-params/pagination";
import { History } from "lucide-react";

export default async function ActivityLogPage({
  searchParams,
}: PageProps<"/activity-log">) {
  const { page, limit, offset } = loadPaginationSearchParams(
    await searchParams
  );

  return (
    <RevokeAccessProvider>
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
            <RefreshButton />
          </div>
        </div>

        {/* Filters */}
        <ActivityLogFilters uniqueEntityTypes={uniqueEntityTypes} />

        {/* Error Message */}
        {error && (
          <Card>
            <CardContent className="py-4">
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
                  {search || status || entityType
                    ? "Try adjusting your filters to see more activities."
                    : "Activities will appear here as users perform actions in the workspace."}
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {activities.map((activity) => (
                <ActivityItemWrapper key={activity.id} activity={activity} />
              ))}
            </div>
          )}
        </div>
      </div>
    </RevokeAccessProvider>
  );
}
