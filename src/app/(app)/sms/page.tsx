import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MessageCard } from "@/features/sms/components/message/message-card";
import { SendMessageDialog } from "@/features/sms/components/send-message-dialog";
import { getSentMessages } from "@/features/sms/server/get-sent-messages";
import { getTemplates } from "@/features/sms/server/get-templates";
import { Plus } from "lucide-react";

export default async function SMSManagement() {
  // Fetch data on the server
  const [templatesResult, messagesResult] = await Promise.all([
    getTemplates(),
    getSentMessages({ page: 1, limit: 20 }),
  ]);

  const templates = templatesResult.data?.success
    ? templatesResult.data?.payload
    : [];
  const messages = messagesResult.data?.success
    ? messagesResult.data?.payload
    : [];

  return (
    <div className="min-h-full bg-background">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-foreground mb-1">Messages</h1>
          <p className="text-muted-foreground text-sm">
            View sent messages and send new SMS
          </p>
        </div>

        <Card className="border-none shadow-lg">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl">Sent Messages</CardTitle>
                <CardDescription className="text-sm">
                  View message history
                </CardDescription>
              </div>
              <SendMessageDialog
                tenants={[
                  {
                    id: 0, name: "All Tenants",
                    email: "",
                    phone: "",
                    createdAt: new Date(),
                    updatedAt: new Date(),
                  }
                ]}
                templates={templates.filter(t => t.event === "general")}>
                <Button variant="secondary" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Send SMS
                </Button>
              </SendMessageDialog>
            </div>
          </CardHeader>
          <CardContent className="pt-4">
            <div className="space-y-3">
              {messages.map((message) => (
                <MessageCard key={message.id} message={message} />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
