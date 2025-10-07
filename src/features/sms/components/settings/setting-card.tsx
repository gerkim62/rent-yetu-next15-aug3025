"use client";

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
import { useState } from "react";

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
    <Card className="mb-4">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{config.title}</CardTitle>
            <CardDescription>{config.description}</CardDescription>
          </div>
          <Switch checked={enabled} onCheckedChange={handleToggle} />
        </div>
      </CardHeader>
      {enabled && (
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Message Template</Label>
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
            <div className="space-y-2">
              <Label>Custom Message</Label>
              <Textarea
                placeholder="Type your custom message here..."
                value={customMessage}
                onChange={(e) => handleCustomMessageChange(e.target.value)}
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
                {config.templates?.[template] || "Template preview"}
              </div>
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
};