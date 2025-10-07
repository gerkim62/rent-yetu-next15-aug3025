import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { User } from "lucide-react";
import { MessageWithDetails } from "../../types";
import { formatDateTime } from "@/lib/format";

interface MessageCardProps {
  message: MessageWithDetails;
}

export function MessageCard({ message }: MessageCardProps) {
  return (
    <Card className="p-3 border rounded-lg hover:shadow-md transition-shadow bg-background">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge variant="secondary" className="text-xs">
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
    </Card>
  );
}
