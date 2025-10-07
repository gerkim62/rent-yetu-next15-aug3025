"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { getRecipients } from "../../actions/get-recipients";
import { sendMessage } from "../../actions/send-message";
import { AmountOperator, MessageType, RecipientType } from "../../types";
import { MessageTextarea } from "../ui/message-textarea";

interface SendMessageDialogProps {
  children: React.ReactNode;
  templates: Array<{ id: number; name: string; content: string }>;
}

export function SendMessageDialog({
  children,
  templates,
}: SendMessageDialogProps) {
  const [open, setOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [recipientCount, setRecipientCount] = useState<number | null>(null);

  const [formData, setFormData] = useState({
    recipientType: "tenants-with-arrears" as RecipientType,
    amountOperator: "gt" as AmountOperator,
    amount: "",
    messageType: "template" as MessageType,
    selectedTemplate: "",
    customMessage: "",
  });

  const recipientOptions = [
    { value: "all-tenants", label: "All Tenants" },
    { value: "tenants-with-arrears", label: "Tenants with Arrears" },
    {
      value: "tenants-arrears-amount",
      label: "Tenants with Specific Arrears Amount",
    },
    { value: "new-tenants", label: "New Tenants (Last 30 days)" },
    { value: "active-tenants", label: "Active Tenants" },
    { value: "tenants-expiring-lease", label: "Tenants with Expiring Lease" },
    { value: "specific-property", label: "Tenants in Specific Property" },
    { value: "vacant-properties", label: "Vacant Properties (Owners)" },
  ];

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      const result = await sendMessage(formData);

      if (result.data?.success) {
        toast.success(result.data.message);
        setOpen(false);
        // Reset form
        setFormData({
          recipientType: "tenants-with-arrears",
          amountOperator: "gt",
          amount: "",
          messageType: "template",
          selectedTemplate: "",
          customMessage: "",
        });
        setRecipientCount(null);
      } else {
        toast.error(result.data?.message || "Failed to send message");
      }
    } catch (error) {
      toast.error("Failed to send message");
    } finally {
      setIsLoading(false);
    }
  };

  const handlePreviewRecipients = async () => {
    try {
      const result = await getRecipients(formData);
      if (result.data?.success) {
        setRecipientCount(result.data.payload.length);
      }
    } catch (error) {
      console.error("Error fetching recipients:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Send SMS to Tenants</DialogTitle>
          <DialogDescription>
            Select recipients and compose your message
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-2">
            <Label className="text-sm font-semibold">Recipients</Label>
            <Select
              value={formData.recipientType}
              onValueChange={(value: RecipientType) =>
                setFormData((prev) => ({ ...prev, recipientType: value }))
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select recipients" />
              </SelectTrigger>
              <SelectContent>
                {recipientOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {recipientCount !== null && (
              <p className="text-sm text-muted-foreground">
                {recipientCount} recipient(s) will receive this message
              </p>
            )}
          </div>

          {formData.recipientType === "tenants-arrears-amount" && (
            <div className="grid grid-cols-2 gap-3 p-3 bg-muted rounded-lg">
              <div className="space-y-1.5">
                <Label className="text-sm">Condition</Label>
                <Select
                  value={formData.amountOperator}
                  onValueChange={(value: AmountOperator) =>
                    setFormData((prev) => ({ ...prev, amountOperator: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gt">Greater than</SelectItem>
                    <SelectItem value="lt">Less than</SelectItem>
                    <SelectItem value="eq">Equal to</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Amount (KES)</Label>
                <Input
                  type="number"
                  placeholder="10000"
                  value={formData.amount}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, amount: e.target.value }))
                  }
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label className="text-sm font-semibold">Message Type</Label>
            <RadioGroup
              value={formData.messageType}
              onValueChange={(value: MessageType) =>
                setFormData((prev) => ({ ...prev, messageType: value }))
              }
            >
              <div className="flex items-center space-x-2 p-2.5 border rounded-lg hover:bg-accent">
                <RadioGroupItem value="template" id="template" />
                <Label
                  htmlFor="template"
                  className="cursor-pointer flex-1 text-sm"
                >
                  Use Template
                </Label>
              </div>
              <div className="flex items-center space-x-2 p-2.5 border rounded-lg hover:bg-accent">
                <RadioGroupItem value="custom" id="custom" />
                <Label
                  htmlFor="custom"
                  className="cursor-pointer flex-1 text-sm"
                >
                  Write Custom Message
                </Label>
              </div>
            </RadioGroup>
          </div>

          {formData.messageType === "template" ? (
            <div className="space-y-2">
              <Label className="text-sm">Select Template</Label>
              <Select
                value={formData.selectedTemplate}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, selectedTemplate: value }))
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Choose a template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem
                      key={template.id}
                      value={template.id.toString()}
                    >
                      {template.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {formData.selectedTemplate && (
                <div className="p-3 bg-muted border border-border rounded-lg">
                  <p className="text-sm text-foreground">
                    {
                      templates.find(
                        (t) => t.id === parseInt(formData.selectedTemplate)
                      )?.content
                    }
                  </p>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Label className="text-sm">Custom Message</Label>
              <MessageTextarea
                value={formData.customMessage}
                onChange={(value) =>
                  setFormData((prev) => ({ ...prev, customMessage: value }))
                }
                rows={4}
                placeholder="Type your message here..."
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={handlePreviewRecipients}
            disabled={isLoading}
          >
            Preview Recipients
          </Button>
          <Button onClick={handleSubmit} disabled={isLoading}>
            <Send className="w-4 h-4 mr-2" />
            {isLoading ? "Sending..." : "Send Message"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
