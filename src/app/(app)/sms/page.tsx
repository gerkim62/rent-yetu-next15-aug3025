import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { MessageSquare, Plus, Send } from "lucide-react";
import { getTemplates } from "@/features/sms/server/get-templates";
import { getSentMessages } from "@/features/sms/server/get-sent-messages";
import { SMSManagementClient } from "./client";

export default async function SMSManagement() {
  // Fetch data on the server
  const [templatesResult, messagesResult] = await Promise.all([
    getTemplates(),
    getSentMessages({ page: 1, limit: 20 }),
  ]);

  const templates = templatesResult.success ? templatesResult.payload : [];
  const messages = messagesResult.success ? messagesResult.payload : [];
  const pagination = messagesResult.success ? messagesResult.pagination : null;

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

        <SMSManagementClient
          initialTemplates={templates}
          initialMessages={messages}
          initialPagination={pagination}
        />
      </div>
    </div>
  );
}
