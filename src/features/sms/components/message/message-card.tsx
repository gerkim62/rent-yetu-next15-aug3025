import { Badge } from "@/components/ui/badge";
import { User } from "lucide-react";
import { MessageWithDetails } from "../../types";
import { formatDateTime } from "@/lib/format";
import { RecipientDialog } from "@/features/sms/components/message/recipient-dialog";

interface MessageCardProps {
  message: MessageWithDetails;
}

export function MessageCard({ message }: MessageCardProps) {
  return (
    <div className="p-4 border rounded-xl hover:shadow-lg transition-all duration-200 bg-card/30 hover:bg-card/50">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="text-xs font-medium text-muted-foreground">To:</span>
          <RecipientDialog recipient={message.recipient}>
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
              <User className="w-3 h-3 mr-1" />
              {message.recipient.name}
            </Badge>
          </RecipientDialog>
          <span className="text-xs font-medium text-muted-foreground">From:</span>
          <span className="text-xs text-foreground font-medium">{message.sentBy.name}</span>
          <span className="text-muted-foreground">•</span>
          <span className="text-xs text-muted-foreground">{formatDateTime(message.createdAt)}</span>
        </div>
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
          {message.message}
        </p>
      </div>
    </div>
  );
}
