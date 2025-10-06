"use client";

import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MessageSquare, Plus, Copy } from 'lucide-react';
import { SendMessageDialog } from '@/features/sms/components/send-message-dialog';
import { CreateTemplateDialog } from '@/features/sms/components/create-template-dialog';
import { EditTemplateDialog } from '@/features/sms/components/edit-template-dialog';
import { RecipientsDialog } from '@/features/sms/components/recipients-dialog';
import { MessageCard } from '@/features/sms/components/message-card';
import { TemplateCard } from '@/features/sms/components/template-card';
import { deleteTemplate } from '@/features/sms/actions/delete-template';
import { getTemplates } from '@/features/sms/server/get-templates';
import { getSentMessages } from '@/features/sms/server/get-sent-messages';
import { TemplateWithDetails, MessageWithDetails } from '@/features/sms/types';
import { useToast } from '@/hooks/use-toast';

interface SMSManagementClientProps {
  initialTemplates: TemplateWithDetails[];
  initialMessages: MessageWithDetails[];
  initialPagination: any;
}

export function SMSManagementClient({
  initialTemplates,
  initialMessages,
  initialPagination
}: SMSManagementClientProps) {
  const { toast } = useToast();
  const [templates, setTemplates] = useState(initialTemplates);
  const [messages, setMessages] = useState(initialMessages);
  const [pagination, setPagination] = useState(initialPagination);

  // Dialog states
  const [sendDialogOpen, setSendDialogOpen] = useState(false);
  const [createTemplateDialogOpen, setCreateTemplateDialogOpen] = useState(false);
  const [editTemplateDialogOpen, setEditTemplateDialogOpen] = useState(false);
  const [recipientsDialogOpen, setRecipientsDialogOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateWithDetails | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<MessageWithDetails | null>(null);

  const refreshTemplates = async () => {
    const result = await getTemplates();
    if (result.success) {
      setTemplates(result.payload);
    }
  };

  const refreshMessages = async () => {
    const result = await getSentMessages({ page: 1, limit: 20 });
    if (result.success) {
      setMessages(result.payload);
      setPagination(result.pagination);
    }
  };

  const handleDeleteTemplate = async (id: number) => {
    try {
      const result = await deleteTemplate({ id });
      if (result.success) {
        toast({
          title: "Success",
          description: result.message,
        });
        await refreshTemplates();
      } else {
        toast({
          title: "Error",
          description: result.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete template",
        variant: "destructive",
      });
    }
  };

  const handleEditTemplate = (template: TemplateWithDetails) => {
    setSelectedTemplate(template);
    setEditTemplateDialogOpen(true);
  };

  const handleViewRecipients = (message: MessageWithDetails) => {
    setSelectedMessage(message);
    setRecipientsDialogOpen(true);
  };

  return (
    <>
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
                  <CardDescription className="text-sm">View message history</CardDescription>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setSendDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  Send SMS
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {messages.map((message) => (
                  <MessageCard
                    key={message.id}
                    message={message}
                    onViewRecipients={handleViewRecipients}
                  />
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
                  <CardDescription className="text-sm">Manage reusable templates</CardDescription>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setCreateTemplateDialogOpen(true)}>
                  <Plus className="w-4 h-4 mr-2" />
                  New Template
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid gap-3 md:grid-cols-2">
                {templates.map((template) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    onEdit={handleEditTemplate}
                    onDelete={handleDeleteTemplate}
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Dialogs */}
      <SendMessageDialog
        open={sendDialogOpen}
        onOpenChange={setSendDialogOpen}
        templates={templates}
      />

      <CreateTemplateDialog
        open={createTemplateDialogOpen}
        onOpenChange={setCreateTemplateDialogOpen}
        onSuccess={refreshTemplates}
      />

      <EditTemplateDialog
        open={editTemplateDialogOpen}
        onOpenChange={setEditTemplateDialogOpen}
        template={selectedTemplate}
        onSuccess={refreshTemplates}
      />

      <RecipientsDialog
        open={recipientsDialogOpen}
        onOpenChange={setRecipientsDialogOpen}
        message={selectedMessage}
      />
    </>
  );
}