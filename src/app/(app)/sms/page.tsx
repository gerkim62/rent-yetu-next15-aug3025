import { Button } from "@/components/ui/button";
import { MessageCard } from "@/features/sms/components/message/message-card";
import { SendMessageDialog } from "@/features/sms/components/send-message-dialog";
import { getSentMessages } from "@/features/sms/server/get-sent-messages";
import { getTemplates } from "@/features/sms/server/get-templates";
import getTenants from "@/features/sms/server/get-tenants";
import { getProperties } from "@/shared/server/properties";
import Pagination from "@/shared/components/pagination";
import { loadPaginationSearchParams } from "@/shared/search-params/pagination";
import { MessageSquare, Plus } from "lucide-react";

export default async function SMSManagement({
  searchParams,
}: PageProps<"/sms">) {
  const awaitedSearchParams = await searchParams;
  const { page, limit } = loadPaginationSearchParams(awaitedSearchParams);

  // Fetch data on the server
  const [templatesResult, messagesResult, propertiesResult, tenantsResult] = await Promise.all([
    getTemplates(),
    getSentMessages({ page, limit }),
    getProperties(),
    getTenants()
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

        <div className="space-y-4">
          {messages.map((message) => (
            <MessageCard key={message.id} message={message} />
          ))}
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
