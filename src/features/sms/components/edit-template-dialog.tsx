"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VariableBadgeList } from "./variable-badge-list";
import { updateTemplate } from "../actions/update-template";
import { TemplateWithDetails, VariableType } from "../types";
import { toast } from "sonner";

interface EditTemplateDialogProps {
  children: React.ReactNode;
  template: TemplateWithDetails | null;
}

export function EditTemplateDialog({ children, template }: EditTemplateDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    id: 0,
    name: '',
    content: ''
  });

  useEffect(() => {
    if (template && open) {
      setFormData({
        id: template.id,
        name: template.name,
        content: template.content,
      });
    }
  }, [template, open]);

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.content.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const result = await updateTemplate(formData);

      if (result.data?.success) {
        toast.success(result.data.message);
        setOpen(false);
      } else {
        toast.error(result.data?.message || "Failed to update template");
      }
    } catch (error) {
      toast.error("Failed to update template");
    } finally {
      setIsLoading(false);
    }
  };

  const insertVariable = (variable: VariableType) => {
    const varText = `[${variable}]`;
    setFormData(prev => ({
      ...prev,
      content: prev.content + varText
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Edit Template</DialogTitle>
          <DialogDescription>
            Update your SMS template
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-sm">Template Name</Label>
            <Input
              value={formData.name}
              onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Template Content</Label>
            <Textarea
              rows={5}
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
            />
            <VariableBadgeList onInsert={insertVariable} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Updating..." : "Update Template"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}