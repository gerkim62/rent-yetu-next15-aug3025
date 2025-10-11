import { Bell, CreditCard, Database, Globe, Lock, Mail, MessageSquare, Palette, Settings, Smartphone, User } from 'lucide-react';
import Link from 'next/link';

export default function SettingsPage() {
  const settingsLinks = [
    {
      category: "Account",
      items: [
        { icon: User, label: "Profile Settings", path: "/account/profile", description: "Update your personal information and profile details" },
        { icon: Lock, label: "Security Settings", path: "/account/security", description: "Manage passwords, two-factor authentication, and login activity" },
        { icon: Mail, label: "Email Preferences", path: "/account/email", description: "Configure email notifications and communication preferences" },
      ]
    },
    {
      category: "Communication",
      items: [
        { icon: MessageSquare, label: "Messages Settings", path: "/sms/settings", description: "Control how you send and receive messages" },
        { icon: Bell, label: "Notifications", path: "/notifications/settings", description: "Choose what updates and alerts you want to receive" },
        { icon: Smartphone, label: "Push Notifications", path: "/push/settings", description: "Manage mobile and desktop push notification preferences" },
      ]
    },
    {
      category: "Preferences",
      items: [
        { icon: Palette, label: "Appearance", path: "/preferences/appearance", description: "Customize theme, colors, and display settings" },
        { icon: Globe, label: "Language & Region", path: "/preferences/language", description: "Set your language, timezone, and regional formats" },
      ]
    },
    {
      category: "Billing & Data",
      items: [
        { icon: CreditCard, label: "Billing Settings", path: "/billing/settings", description: "Manage payment methods, invoices, and subscription plans" },
        { icon: Database, label: "Data & Privacy", path: "/privacy/settings", description: "Control your data, privacy settings, and download your information" },
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <div className="">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Settings className="w-8 h-8 text-muted-foreground" />
            <h1 className="text-3xl font-bold text-foreground">Settings</h1>
          </div>
          <p className="text-muted-foreground">Manage your account settings and preferences</p>
        </div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {settingsLinks.map((section) => (
            <div key={section.category} className="bg-background rounded-lg border border-border overflow-hidden">
              <div className="px-6 py-4 bg-muted border-b border-border">
                <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                  {section.category}
                </h2>
              </div>
              <div className="divide-y divide-border">
                {section.items.map((item) => (
                  <Link
                    key={item.path}
                    href={item.path}
                    className="flex items-center gap-4 px-6 py-4 hover:bg-muted transition-colors group"
                  >
                    <item.icon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                    <div className="flex-1">
                      <div className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {item.label}
                      </div>
                      <div className="text-sm text-muted-foreground mt-0.5">{item.description}</div>
                    </div>
                    <svg
                      className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}