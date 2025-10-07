import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  SettingCard,
} from "@/features/sms/components/settings/setting-card";
import { CreateTemplateDialog } from "@/features/sms/components/template/create-template-dialog";
import { TemplateCard } from "@/features/sms/components/template/template-card";
import { getSmsSettings } from "@/features/sms/server/get-sms-settings";
import { getTemplates } from "@/features/sms/server/get-templates";
import { getReadableActionResult } from "@/lib/safe-action";
import { ErrorLoading } from "@/shared/components";
import { Copy, Plus, Settings } from "lucide-react";
export default async function MessagingSettings() {
  const templatesResult = await getTemplates();
  const templates = templatesResult.data?.success
    ? templatesResult.data?.payload
    : [];
  const settingsRes = await getSmsSettings()
  const settings = settingsRes.data?.success ? settingsRes.data.payload : [];
  const readableSettingsResult = getReadableActionResult(settingsRes)
  const readableTemplatesResult = getReadableActionResult(templatesResult)

  const success = readableSettingsResult.success && readableTemplatesResult.success
  const message = !readableSettingsResult.success ? readableSettingsResult.message : readableTemplatesResult.message

  const isEmpty = success && settings.length === 0

  if (isEmpty) {
    return <ErrorLoading
      title="Oh no!"
      subtitle="There don't seem to be any SMS settings configured yet. Please contact support for assistance."
    />
  }

  if (!success) {
    return <ErrorLoading
      title="Failed to load SMS settings"
      subtitle={message || "An error occurred while fetching SMS settings."}
    />
  }

  return (
    <div className="min-h-full">
      <div className="mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <h1 className="text-3xl font-bold">Messaging Settings</h1>
          </div>
          <p>Configure automatic messages and manage templates</p>
        </div>

        <Tabs defaultValue="settings" className="w-full space-y-4">
          <TabsList className="grid w-full max-w-md grid-cols-2">
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="templates">
              <Copy className="w-4 h-4 mr-2" />
              Templates
            </TabsTrigger>
          </TabsList>

          <TabsContent value="settings" className="mt-0">
            <div className="space-y-4">
              {settings.map((setting) => (
                <SettingCard key={setting.id}
                  setting={setting}
                  availableTemplates={templates}
                />
              ))}
            </div>


          </TabsContent>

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
                  <CreateTemplateDialog
                    templateEvent="general"
                  >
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
                    <TemplateCard key={template.id} template={template} />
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
