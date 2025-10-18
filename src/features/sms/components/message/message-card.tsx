import { Badge } from "@/components/ui/badge";
import { User, Clock } from "lucide-react";
import { MessageWithDetails } from "../../types";
import { formatDateTime } from "@/lib/format";
import { RecipientDialog } from "@/features/sms/components/message/recipient-dialog";

interface MessageCardProps {
  message: MessageWithDetails;
}

export function MessageCard({ message }: MessageCardProps) {
  return (
    <div className="p-5 border rounded-xl hover:shadow-lg transition-all duration-200 bg-card/30 hover:bg-card/50">
      <div className="border-b border-border/50 pb-4 mb-4">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">To:</span>
            <RecipientDialog recipient={message.recipient}>
              <Badge variant="outline" className="text-sm bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer">
                <User className="w-3 h-3 mr-1" />
                {message.recipient.name}
              </Badge>
            </RecipientDialog>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">By:</span>
            <span className="text-sm text-foreground font-medium">
              {message.sentBy?.name || "System"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{formatDateTime(message.createdAt)}</span>
        </div>
      </div>
      <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
        {message.message}
      </p>
    </div>
  );
}
