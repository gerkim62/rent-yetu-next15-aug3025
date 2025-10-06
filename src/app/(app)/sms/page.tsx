import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreateTemplateDialog } from "@/features/sms/components/create-template-dialog";
import { EditTemplateDialog } from "@/features/sms/components/edit-template-dialog";
import { MessageCard } from "@/features/sms/components/message-card";
import { RecipientsDialog } from "@/features/sms/components/recipients-dialog";
import { SendMessageDialog } from "@/features/sms/components/send-message-dialog";
import { TemplateCard } from "@/features/sms/components/template-card";
import { getSentMessages } from "@/features/sms/server/get-sent-messages";
import { getTemplates } from "@/features/sms/server/get-templates";
import { Copy, Edit2, MessageSquare, Plus } from "lucide-react";

export default async function SMSManagement() {
  // Fetch data on the server
  const [templatesResult, messagesResult] = await Promise.all([
    getTemplates({ page: 1, limit: 50 }),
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
          <h1 className="text-3xl font-bold text-foreground mb-1">
            SMS Management
          </h1>
          <p className="text-muted-foreground text-sm">
            Send messages and manage templates
          </p>
        </div>

        <Tabs defaultValue="messages" className="w-full space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="messages">
              <MessageSquare className="w-4 h-4 mr-2" />
              Messages
            </TabsTrigger>
            <TabsTrigger value="templates">
              <Copy className="w-4 h-4 mr-2" />
              Templates
            </TabsTrigger>
          </TabsList>

          {/* Messages Tab */}
          <TabsContent value="messages" className="mt-0">
            <Card className="border-none shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">Sent Messages</CardTitle>
                    <CardDescription className="text-sm">
                      View message history
                    </CardDescription>
                  </div>
                  <SendMessageDialog templates={templates}>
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
                    <RecipientsDialog key={message.id} message={message}>
                      <MessageCard message={message} />
                    </RecipientsDialog>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Templates Tab */}
          <TabsContent value="templates" className="mt-0">
            <Card className="border-none shadow-lg">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">SMS Templates</CardTitle>
                    <CardDescription className="text-sm">
                      Manage reusable templates
                    </CardDescription>
                  </div>
                  <CreateTemplateDialog>
                    <Button variant="secondary" size="sm">
                      <Plus className="w-4 h-4 mr-2" />
                      New Template
                    </Button>
                  </CreateTemplateDialog>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="grid gap-3 md:grid-cols-2">
                  {templates.map((template) => (
                    <EditTemplateDialog key={template.id} template={template}>
                      <TemplateCard template={template}>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <Edit2 className="w-3.5 h-3.5" />
                        </Button>
                      </TemplateCard>
                    </EditTemplateDialog>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
