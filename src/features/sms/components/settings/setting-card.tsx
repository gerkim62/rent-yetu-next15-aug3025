"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
} from "@/components/ui/accordion";
import { Label } from "@/components/ui/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { MessageTextarea } from "../ui/message-textarea";

type TemplateType = "default" | "friendly" | "formal" | "custom";

interface Templates {
  default: string;
  friendly: string;
  formal: string;
}

export interface SettingConfig {
  id: string;
  value: string;
  title: string;
  description: string;
  type: string;
  templates?: Templates;
}

interface SettingCardProps {
  config: SettingConfig;
}

export const SettingCard = ({ config }: SettingCardProps) => {
  const [enabled, setEnabled] = useState<boolean>(config.value === "enabled");
  const [template, setTemplate] = useState<TemplateType>("default");
  const [customMessage, setCustomMessage] = useState<string>("");

  const handleToggle = () => {
    const newValue = !enabled;
    setEnabled(newValue);
    console.log(`[${config.id}] Toggle:`, newValue ? "enabled" : "disabled");
  };

  const handleTemplateChange = (value: TemplateType) => {
    setTemplate(value);
    console.log(`[${config.id}] Template changed to:`, value);
  };

  const handleCustomMessageChange = (value: string) => {
    setCustomMessage(value);
    console.log(`[${config.id}] Custom message updated:`, value);
  };

  return (
    <div className="mb-3 rounded-lg border border-border bg-card shadow-sm">
      <div className="p-4">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-0.5 flex-1">
            <h3 className="text-base font-semibold">{config.title}</h3>
            <p className="text-sm text-muted-foreground">{config.description}</p>
          </div>
          <Switch checked={enabled} onCheckedChange={handleToggle} />
        </div>
      </div>
      
      <Accordion type="single" collapsible value={enabled ? "settings" : ""}>
        <AccordionItem value="settings" className="border-0">
          <AccordionContent className="px-4 pb-4">
            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-sm">Message Template</Label>
                <Select value={template} onValueChange={handleTemplateChange}>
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
              
              {template === "custom" ? (
                <div className="space-y-1.5">
                  <Label className="text-sm">Custom Message</Label>
                  <MessageTextarea
                    placeholder="Type your custom message here..."
                    value={customMessage}
                    onChange={handleCustomMessageChange}
                    rows={4}
                  />
                </div>
              ) : (
                <div className="space-y-1.5">
                  <Label className="text-sm">Preview</Label>
                  <div className="rounded-md border border-border bg-muted p-2.5 text-sm text-muted-foreground">
                    {config.templates?.[template] || "Template preview"}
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