"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TemplateWithDetails } from "../types";

interface TemplateCardProps {
  template: TemplateWithDetails;
  children?: React.ReactNode;
}

export function TemplateCard({ template, children }: TemplateCardProps) {
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <span>{template.name}</span>
          <div className="flex gap-1">
            {children}
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <p className="text-xs text-muted-foreground">{template.content}</p>
      </CardContent>
    </Card>
  );
}