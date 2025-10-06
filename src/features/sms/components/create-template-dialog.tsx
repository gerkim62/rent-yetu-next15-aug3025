"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { VariableBadgeList } from "./variable-badge-list";
import { createTemplate } from "../actions/create-template";
import { VariableType } from "../types";
import { toast } from "sonner";

interface CreateTemplateDialogProps {
  children: React.ReactNode;
}

export function CreateTemplateDialog({ children }: CreateTemplateDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    content: "",
  });

  const handleSubmit = async () => {
    if (!formData.name.trim() || !formData.content.trim()) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    try {
      const result = await createTemplate(formData);

      if (result.data?.success) {
        toast.success(result.data.message);
        setOpen(false);
        setFormData({ name: "", content: "" });
      } else {
        toast.error(result.data?.message || "Failed to create template");
      }
    } catch (error) {
      toast.error("Failed to create template");
    } finally {
      setIsLoading(false);
    }
  };

  const insertVariable = (variable: VariableType) => {
    const varText = `[${variable}]`;
    setFormData((prev) => ({
      ...prev,
      content: prev.content + varText,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create SMS Template</DialogTitle>
          <DialogDescription>
            Create a reusable template with dynamic variables
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-sm">Template Name</Label>
            <Input
              placeholder="e.g., Payment Reminder"
              value={formData.name}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, name: e.target.value }))
              }
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Template Content</Label>
            <Textarea
              placeholder="Dear [TenantName], your arrears are [TenantArrears]..."
              rows={5}
              value={formData.content}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, content: e.target.value }))
              }
            />
            <VariableBadgeList onInsert={insertVariable} />
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? "Creating..." : "Create Template"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}