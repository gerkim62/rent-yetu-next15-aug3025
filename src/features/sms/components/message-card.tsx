"use client";

import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { MessageSquare, User, Mail } from "lucide-react";
import { MessageWithDetails } from "../types";

interface MessageCardProps {
  message: MessageWithDetails;
  onViewRecipients: (message: MessageWithDetails) => void;
}

export function MessageCard({ message, onViewRecipients }: MessageCardProps) {
  return (
    <Card className="p-3 border rounded-lg hover:shadow-md transition-shadow bg-background">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2 flex-wrap">
            <Badge
              variant="secondary"
              className="cursor-pointer hover:bg-accent transition-colors text-xs"
              onClick={() => onViewRecipients(message)}
            >
              <User className="w-3 h-3 mr-1" />
              {message.recipients.length}
            </Badge>
            <div className="flex items-center gap-1 text-xs text-muted-foreground">
              <User className="w-3 h-3" />
              <span className="font-medium">{message.sentBy.name}</span>
              <span className="text-muted-foreground">•</span>
              <span>{new Date(message.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <p className="text-sm text-foreground">{message.message}</p>
        </div>
      </div>
    </Card>
  );
}