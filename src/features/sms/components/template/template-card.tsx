import { ActionButton } from "@/components/ui/action-button";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";
import deleteTemplate from "../../actions/delete-template";
import { EditTemplateDialog } from "./edit-template-dialog";
import type { SmsTemplate } from "@prisma/client";

interface TemplateCardProps {
  template: SmsTemplate;
}

export function TemplateCard({ template }: TemplateCardProps) {
  return (
    <div className="rounded-lg border border-border bg-card hover:shadow-md transition-all duration-200">
      <div className="p-4 pb-3">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-foreground">
            {template.name}
          </h3>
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
      </div>

      <div className="px-4 pb-4">
        <div className="rounded-md bg-muted/50 p-3 border border-border">
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
            {template.content}
          </p>
        </div>
      </div>
    </div>
  );
}
