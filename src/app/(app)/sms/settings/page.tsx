"use client";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Save } from "lucide-react";
import { useState } from "react";

export default function MessagingSettings() {
  const [settings, setSettings] = useState({
    welcomeMessage: {
      enabled: true,
      template: "default",
      customMessage: "",
    },
    paymentAdded: {
      enabled: true,
      template: "default",
      customMessage: "",
    },
    paymentConfirmation: {
      enabled: true,
      template: "default",
      customMessage: "",
    },
    moveOutReminder: {
      enabled: true,
      template: "default",
      customMessage: "",
    },
    rentChanged: {
      enabled: true,
      template: "default",
      customMessage: "",
    },
  });

  const templates = {
    welcomeMessage: {
      default:
        "Welcome to [Property Name]! We're excited to have you as our tenant. Your lease begins on [Start Date]. If you have any questions, feel free to reach out.",
      friendly:
        "Hi [Tenant Name]! 👋 Welcome to your new home at [Property Name]! We're here to help make your stay comfortable. Don't hesitate to contact us anytime!",
      formal:
        "Dear [Tenant Name], Welcome to [Property Name]. Your tenancy commences on [Start Date]. Should you require any assistance, please contact our office during business hours.",
    },
    paymentAdded: {
      default:
        "Your payment of [Amount] for [Month] has been recorded in our system. Due date: [Due Date]. Thank you!",
      friendly:
        "Hey [Tenant Name]! Just a heads up - your rent payment of [Amount] for [Month] is due on [Due Date]. Thanks for being awesome!",
      formal:
        "Dear [Tenant Name], This is to inform you that a payment of [Amount] has been added to your account for [Month], due on [Due Date].",
    },
    paymentConfirmation: {
      default:
        "Payment received! Thank you for your payment of [Amount] on [Date]. Your account is now up to date.",
      friendly:
        "Got it! 🎉 Thanks for your payment of [Amount]. You're all set for [Month]!",
      formal:
        "Dear [Tenant Name], We acknowledge receipt of your payment of [Amount] on [Date]. Thank you for your prompt payment.",
    },
    moveOutReminder: {
      default:
        "This is a reminder that your lease at [Property Name] ends on [End Date]. Please ensure the property is cleaned and all keys are returned. Contact us to schedule a move-out inspection.",
      friendly:
        "Hey [Tenant Name]! Just a reminder that your move-out date is [End Date]. Let us know when you'd like to schedule your final walk-through. Thanks for being a great tenant! 🏠",
      formal:
        "Dear [Tenant Name], This is to remind you that your tenancy at [Property Name] will end on [End Date]. Please schedule a move-out inspection and ensure all obligations are fulfilled.",
    },
    rentChanged: {
      default:
        "Your rent at [Property Name] will change from [Old Amount] to [New Amount], effective [Effective Date]. If you have any questions, please contact us.",
      friendly:
        "Hi [Tenant Name]! We wanted to let you know that your rent will be [New Amount] starting [Effective Date] (currently [Old Amount]). Reach out if you have any questions!",
      formal:
        "Dear [Tenant Name], Please be advised that your rent at [Property Name] will be adjusted from [Old Amount] to [New Amount], effective [Effective Date].",
    },
  };

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...prev[key], enabled: !prev[key].enabled },
    }));
  };

  const handleTemplateChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...prev[key], template: value },
    }));
  };

  const handleCustomMessageChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: { ...prev[key], customMessage: value },
    }));
  };

  const MessageCard = ({ title, description, settingKey }) => (
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          <Switch
            checked={settings[settingKey].enabled}
            onCheckedChange={() => handleToggle(settingKey)}
          />
        </div>
      </CardHeader>
      {settings[settingKey].enabled && (
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Message Template</Label>
            <Select
              value={settings[settingKey].template}
              onValueChange={(value) => handleTemplateChange(settingKey, value)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="friendly">Friendly</SelectItem>
                <SelectItem value="formal">Formal</SelectItem>
                <SelectItem value="custom">Custom Message</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {settings[settingKey].template === "custom" ? (
            <div className="space-y-2">
              <Label>Custom Message</Label>
              <Textarea
                placeholder="Type your custom message here..."
                value={settings[settingKey].customMessage}
                onChange={(e) =>
                  handleCustomMessageChange(settingKey, e.target.value)
                }
                rows={4}
              />
              <p className="text-xs text-muted-foreground">
                Available variables: [Tenant Name], [Property Name], [Amount],
                [Date], [Due Date], [Month], [Start Date], [End Date], [Old
                Amount], [New Amount], [Effective Date]
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Label>Preview</Label>
              <div className="p-3 bg-muted rounded-md text-sm">
                {templates[settingKey][settings[settingKey].template]}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );

  return (
    <div className="min-h-full">
      <div className=" mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold ">
              Messaging Settings
            </h1>
          </div>
          <p className="">
            Configure automatic messages sent to your tenants
          </p>
        </div>

        <div className="space-y-4">
          <MessageCard
            title="Welcome Message"
            description="Send when adding a new tenant"
            settingKey="welcomeMessage"
          />

          <MessageCard
            title="Payment Added Notification"
            description="Notify tenant when you add a payment to their account"
            settingKey="paymentAdded"
          />

          <MessageCard
            title="Payment Confirmation"
            description="Confirm when tenant pays online"
            settingKey="paymentConfirmation"
          />

          <MessageCard
            title="Move-Out Reminder"
            description="Send SMS reminder before tenant's lease ends"
            settingKey="moveOutReminder"
          />

          <MessageCard
            title="Rent Changed Notification"
            description="Notify tenant when their rent amount changes"
            settingKey="rentChanged"
          />
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <Button variant="outline">Cancel</Button>
          <Button className="">
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}
