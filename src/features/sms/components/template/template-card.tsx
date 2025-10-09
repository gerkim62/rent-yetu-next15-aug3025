import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
import { FileText, Pencil, Trash2 } from "lucide-react";
import deleteTemplate from "../../actions/delete-template";
import { EditTemplateDialog } from "./edit-template-dialog";
import type { SmsTemplate } from "@prisma/client";

interface TemplateCardProps {
  template: SmsTemplate;
}

export function TemplateCard({ template }: TemplateCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card/30 hover:shadow-lg transition-all duration-200 hover:bg-card/50 p-5">
      <div className="flex items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold text-foreground">
            {template.name}
          </h3>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <EditTemplateDialog
            template={template}>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 hover:bg-accent"
              aria-label="Edit template"
            >
              <Pencil className="h-3.5 w-3.5" />
            </Button>
          </EditTemplateDialog>

          <ActionButton
            disabled={template.event !== "general"}
            requireAreYouSure
            areYouSureDescription="You are about to delete this template. This action cannot be undone."
            cancelText="Cancel"
            yesText="Yes, Delete"
            action={deleteTemplate.bind(null, {
              id: template.id,
            })}
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
            aria-label="Delete template"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </ActionButton>
        </div>
      </div>

      <div className="rounded-lg bg-muted/50 p-4 border border-border">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
          {template.content}
        </p>
      </div>
    </div>
  );
}
