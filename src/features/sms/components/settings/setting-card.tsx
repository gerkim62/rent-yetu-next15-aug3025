"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ActionButton } from "@/components/ui/action-button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { toggleSmsSetting } from "@/features/sms/actions/toggle-sms-setting";
import { cn } from "@/lib/utils";
import { SmsSetting, SmsTemplate } from "@prisma/client";

type SmsSettingWithTemplate = SmsSetting & {
  template: SmsTemplate;
};

interface SettingCardProps {
  setting: SmsSettingWithTemplate;
  availableTemplates: SmsTemplate[];
}

export const SettingCard = ({
  setting,
  availableTemplates,
}: SettingCardProps) => {
  const enabled = setting.enabled;

  const handleTemplateChange = (id: string) => {
    const idNum = parseInt(id, 10);
    if (isNaN(idNum)) return alert("Invalid template ID");

    console.log(`[${setting.id}] Template changed to:`, id);
  };

  return (
    <div className="mb-3 rounded-lg border border-border bg-card shadow-sm">
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5 flex-1">
            <h3 className="text-base font-semibold">{setting.title}</h3>
            <p className="text-sm text-muted-foreground">
              {setting.description}
            </p>
          </div>
          <ActionButton
            onClick={() => console.log(`[${setting.id}] Edit clicked`)}
            variant="ghost"
            action={toggleSmsSetting.bind(null, {
              newEnabled: !setting.enabled,
              id: setting.id,
            })}
          >
            <Switch
              checked={enabled} />
          </ActionButton>
        </div>
      </div>

      <Accordion type="single" collapsible>
        <AccordionItem value="settings" className="border-0">
          <AccordionTrigger className="px-4 py-0 pb-4 hover:no-underline">
            <span className="text-sm font-medium">Configure Settings</span>
          </AccordionTrigger>
          <AccordionContent
            className={cn(
              "px-4 pt-0 pb-4",
              !enabled && "opacity-50 pointer-events-none"
            )}
          >
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-sm">Message Template</Label>
                <Select
                  value={setting.template.id.toString()}
                  onValueChange={handleTemplateChange}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTemplates.map((template) => (
                      <SelectItem
                        key={template.id}
                        value={template.id.toString()}
                      >
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {setting.template && (
                <div className="space-y-1.5">
                  <Label className="text-sm">Preview</Label>
                  <div className="rounded-md border border-border bg-muted p-2.5 text-sm text-muted-foreground">
                    {setting.template.content}
                  </div>
                </div>
              )}
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
};