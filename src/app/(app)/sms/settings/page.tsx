"use client";

import { Button } from "@/components/ui/button";
import { SettingCard, SettingConfig } from "@/features/sms/components/settings/setting-card";
import { Save } from "lucide-react";
export default function MessagingSettings() {
  const settingsConfig: SettingConfig[] = [
    {
      id: "welcomeMessage",
      value: "enabled",
      title: "Welcome Message",
      description: "Send when adding a new tenant",
      type: "toggle",
      templates: {
        default:
          "Welcome to [Property Name]! We're excited to have you as our tenant. Your lease begins on [Start Date]. If you have any questions, feel free to reach out.",
        friendly:
          "Hi [Tenant Name]! 👋 Welcome to your new home at [Property Name]! We're here to help make your stay comfortable. Don't hesitate to contact us anytime!",
        formal:
          "Dear [Tenant Name], Welcome to [Property Name]. Your tenancy commences on [Start Date]. Should you require any assistance, please contact our office during business hours.",
      },
    },
    {
      id: "paymentAdded",
      value: "enabled",
      title: "Payment Added Notification",
      description: "Notify tenant when you add a payment to their account",
      type: "toggle",
      templates: {
        default:
          "Your payment of [Amount] for [Month] has been recorded in our system. Due date: [Due Date]. Thank you!",
        friendly:
          "Hey [Tenant Name]! Just a heads up - your rent payment of [Amount] for [Month] is due on [Due Date]. Thanks for being awesome!",
        formal:
          "Dear [Tenant Name], This is to inform you that a payment of [Amount] has been added to your account for [Month], due on [Due Date].",
      },
    },
    {
      id: "paymentConfirmation",
      value: "enabled",
      title: "Payment Confirmation",
      description: "Confirm when tenant pays online",
      type: "toggle",
      templates: {
        default:
          "Payment received! Thank you for your payment of [Amount] on [Date]. Your account is now up to date.",
        friendly:
          "Got it! 🎉 Thanks for your payment of [Amount]. You're all set for [Month]!",
        formal:
          "Dear [Tenant Name], We acknowledge receipt of your payment of [Amount] on [Date]. Thank you for your prompt payment.",
      },
    },
    {
      id: "moveOutReminder",
      value: "enabled",
      title: "Move-Out Reminder",
      description: "Send SMS reminder before tenant's lease ends",
      type: "toggle",
      templates: {
        default:
          "This is a reminder that your lease at [Property Name] ends on [End Date]. Please ensure the property is cleaned and all keys are returned. Contact us to schedule a move-out inspection.",
        friendly:
          "Hey [Tenant Name]! Just a reminder that your move-out date is [End Date]. Let us know when you'd like to schedule your final walk-through. Thanks for being a great tenant! 🏠",
        formal:
          "Dear [Tenant Name], This is to remind you that your tenancy at [Property Name] will end on [End Date]. Please schedule a move-out inspection and ensure all obligations are fulfilled.",
      },
    },
    {
      id: "rentChanged",
      value: "enabled",
      title: "Rent Changed Notification",
      description: "Notify tenant when their rent amount changes",
      type: "toggle",
      templates: {
        default:
          "Your rent at [Property Name] will change from [Old Amount] to [New Amount], effective [Effective Date]. If you have any questions, please contact us.",
        friendly:
          "Hi [Tenant Name]! We wanted to let you know that your rent will be [New Amount] starting [Effective Date] (currently [Old Amount]). Reach out if you have any questions!",
        formal:
          "Dear [Tenant Name], Please be advised that your rent at [Property Name] will be adjusted from [Old Amount] to [New Amount], effective [Effective Date].",
      },
    },
  ];

  return (
    <div className="min-h-full">
      <div className="mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">Messaging Settings</h1>
          </div>
          <p>Configure automatic messages sent to your tenants</p>
        </div>

        <div className="space-y-4">
          {settingsConfig.map((config) => (
            <SettingCard key={config.id} config={config} />
          ))}
        </div>

        <div className="mt-8 flex justify-end gap-3">
          <Button variant="outline">Cancel</Button>
          <Button>
            <Save className="w-4 h-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
}