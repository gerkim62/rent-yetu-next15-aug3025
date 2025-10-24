"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { User, Clock, AlertTriangle, CheckCircle, RotateCcw } from "lucide-react";
import { MessageWithDetails } from "../../types";
import { formatDateTime } from "@/lib/format";
import { RecipientDialog } from "@/features/sms/components/message/recipient-dialog";
import { retrySms } from "../../actions/retry-sms";
import { useTransition } from "react";
import { toast } from "sonner";
import { getReadableActionResult } from "@/lib/safe-action";

interface MessageCardProps {
  message: MessageWithDetails;
}

export function MessageCard({ message }: MessageCardProps) {
  const [isRetrying, startTransition] = useTransition();

  const handleRetry = () => {
    startTransition(async () => {
      const result = await retrySms({ smsSentId: message.id });
      const readableResult = getReadableActionResult(result);

      if (readableResult.success) {
        toast.success("SMS resent successfully");
      } else {
        toast.error(readableResult.message || "Failed to resend SMS");
      }
    });
  };

  const isFailed = message.status === "failed";
  const isSent = message.status === "sent";

  return (
    <div className={`p-5 border rounded-xl transition-all duration-200 ${
      isFailed
        ? "border-destructive/50 bg-destructive/5 hover:bg-destructive/10"
        : "bg-card/30 hover:bg-card/50 hover:shadow-lg"
    }`}>
      <div className="border-b border-border/50 pb-4 mb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">To:</span>
            <RecipientDialog recipient={message.recipient}>
              <Badge variant="outline" className="text-sm bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 transition-colors cursor-pointer">
                <User className="w-3 h-3 mr-1" />
                <span className="truncate">{message.recipient.name}</span>
              </Badge>
            </RecipientDialog>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={isSent ? "default" : "destructive"}
              className="text-xs"
            >
              {isSent ? (
                <>
                  <CheckCircle className="w-3 h-3 mr-1" />
                  Sent
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3 mr-1" />
                  Failed
                </>
              )}
            </Badge>
            <span className="text-sm font-medium text-muted-foreground">By:</span>
            <span className="text-sm text-foreground font-medium truncate">
              {message.sentBy?.name || "System"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          <span>{formatDateTime(message.createdAt)}</span>
        </div>
      </div>

      {isFailed && message.error && (
        <Alert className="mb-4 border-destructive/50 bg-destructive/10">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            <strong>Delivery failed:</strong> {message.error.clientMessage}
          </AlertDescription>
        </Alert>
      )}

      <div className="flex items-start justify-between gap-4">
        <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words flex-1">
          {message.message}
        </p>

        {isFailed && (
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            disabled={isRetrying}
            className="shrink-0 border-destructive/50 text-destructive hover:bg-destructive/10"
          >
            <RotateCcw className={`w-4 h-4 mr-2 ${isRetrying ? 'animate-spin' : ''}`} />
            {isRetrying ? 'Retrying...' : 'Retry'}
          </Button>
        )}
      </div>
    </div>
  );
}
