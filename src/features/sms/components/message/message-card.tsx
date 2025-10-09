import { Badge } from "@/components/ui/badge";
import { CheckCircle, User } from "lucide-react";
import { MessageWithDetails } from "../../types";
import { formatDateTime } from "@/lib/format";

interface MessageCardProps {
  message: MessageWithDetails;
}

export function MessageCard({ message }: MessageCardProps) {
  return (
    <div className="p-4 border rounded-xl hover:shadow-lg transition-all duration-200 bg-card/30 hover:bg-card/50">
      <div className="flex items-start gap-4">
        <CheckCircle className="w-5 h-5 text-green-500 mt-1 flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-3 flex-wrap">
            <Badge variant="outline" className="text-xs bg-primary/10 text-primary border-primary/20">
              <User className="w-3 h-3 mr-1" />
              {message.recipient.name}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <User className="w-3 h-3" />
              <span className="font-medium">{message.sentBy.name}</span>
              <span className="text-muted-foreground">•</span>
              <span>{formatDateTime(message.createdAt)}</span>
            </div>
          </div>
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">
            {message.message}
          </p>
        </div>
      </div>
    </div>
  );
}
