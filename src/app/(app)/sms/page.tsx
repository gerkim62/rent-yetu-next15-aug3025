import { Button } from "@/components/ui/button";
import { MessageCard } from "@/features/sms/components/message/message-card";
import { SendMessageDialog } from "@/features/sms/components/send-message-dialog";
import { SmsFilters } from "@/features/sms/components/sms-filters";
import { getSentMessages } from "@/features/sms/server/get-sent-messages";
import { getTemplates } from "@/features/sms/server/get-templates";
import getTenants from "@/features/sms/server/get-tenants";
import { getProperties } from "@/shared/server/properties";
import Pagination from "@/shared/components/pagination";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { loadSearchQuerySearchParams } from "@/shared/search-params/search-query";
import SearchInput from "@/shared/components/search-input";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { MessageSquare, Plus } from "lucide-react";

import Link from "next/link";

export default async function SMSManagement({
  searchParams,
}: PageProps<"/sms">) {
  const awaitedSearchParams = await searchParams;
  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);
  const { q: search } = loadSearchQuerySearchParams(awaitedSearchParams);
  const statusParam = awaitedSearchParams["status"];
  const status = (typeof statusParam === "string" && (statusParam === "sent" || statusParam === "failed")) ? statusParam : null;

  // Fetch data on the server
  const [templatesResult, messagesResult, propertiesResult, tenantsResult, sentCountResult, failedCountResult] = await Promise.all([
    getTemplates(),
    getSentMessages({ page, limit, search, status: status || undefined }),
    getProperties(),
    getTenants(),
    getSentMessages({ page: 1, limit: 1, search, status: "sent" }),
    getSentMessages({ page: 1, limit: 1, search, status: "failed" }),
  ]);

  const templates = templatesResult.data?.success
    ? templatesResult.data?.payload
    : [];
  const messages = messagesResult.data?.success
    ? messagesResult.data?.payload
    : [];
  const pagination = messagesResult?.data?.pagination;
  const properties = propertiesResult.data?.success
    ? propertiesResult.data?.payload
    : [];

  const sentCount = sentCountResult.data?.success ? sentCountResult.data?.pagination?.total || 0 : 0;
  const failedCount = failedCountResult.data?.success ? failedCountResult.data?.pagination?.total || 0 : 0;
  const totalMessages = sentCount + failedCount;

  const hasFilters = search || status || (pagination && pagination.page > 1);

  return (
    <div className="min-h-full bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-start gap-3">
            <MessageSquare className="w-8 h-8 text-primary mt-1.5" />
            <div>
              <h1 className="text-2xl xs:text-3xl font-bold text-foreground">Messages</h1>
              <p className="text-sm text-muted-foreground">SMS to tenants</p>
            </div>
          </div>
          <SendMessageDialog
            tenants={tenantsResult.data?.success ? tenantsResult.data?.payload : []}
            properties={properties}
            templates={templates.filter(t => t.event === "general")}>
            <Button variant="default" size="sm" className="shadow-sm">
              <Plus className="w-4 h-4 mr-2" />
              Send SMS
            </Button>
          </SendMessageDialog>
        </div>

        <div className="mb-6">
          <SearchInput placeholder="Search messages, senders, recipients..." />
        </div>

        <SmsFilters
          hasFailedMessages={failedCount > 0}
          totalMessages={totalMessages}
          failedCount={failedCount}
          sentCount={sentCount}
        />

        <div className="space-y-4">
          {pagination && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1}-
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{" "}
                {pagination.total} messages
              </p>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="py-8">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <MessageSquare />
                  </EmptyMedia>
                  <EmptyTitle>No messages found</EmptyTitle>
                  <EmptyDescription>
                    {hasFilters
                      ? "Try adjusting your search or filters."
                      : status === "sent"
                        ? "No successful messages found."
                        : status === "failed"
                          ? "No failed messages found."
                          : "No SMS messages have been sent yet."}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  {hasFilters ? (
                    <Button asChild variant="link" size="sm">
                      <Link scroll={false} href={"/sms"}>
                        Clear Filters
                      </Link>
                    </Button>
                  ) : null}
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            messages.map((message) => (
              <MessageCard key={message.id} message={message} />
            ))
          )}
        </div>

        {pagination && (
          <div className="mt-8">
            <Pagination
              {...pagination}
              existingSearchParams={awaitedSearchParams}
            />
          </div>
        )}
      </div>
    </div>
  );
}
