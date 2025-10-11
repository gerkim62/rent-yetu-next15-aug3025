"use client";

import { useRef, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Building2, ChevronDown, ChevronUp, GripVertical } from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import Draggable, {
  type DraggableData,
  type DraggableEvent,
} from "react-draggable";
import { useLocalStorage } from "@uidotdev/usehooks";

interface Position {
  x: number;
  y: number;
}

export function WorkspaceNotification() {
  const [position, setPosition] = useLocalStorage<Position>(
    "workspace-notification-position",
    { x: 0, y: 0 }
  );
  const [isExpanded, setIsExpanded] = useState(false);
  const { data: activeOrg, isPending } = authClient.useActiveOrganization();
  const {
    data: organizations,
    isPending: isListLoading,
    error: listError,
  } = authClient.useListOrganizations();
  const nodeRef = useRef<HTMLDivElement>(null);

  const handleDragStop = (_e: DraggableEvent, data: DraggableData) => {
    setPosition({ x: data.x, y: data.y });
  };

  // Don't render on server or while loading or if no active organization
  if (isPending || !activeOrg || isListLoading || listError || !organizations || organizations.length <= 1) {
    return null;
  }

  return (
    <Draggable
      handle=".drag-handle"
      position={position}
      onStop={handleDragStop}
      bounds="parent"
      nodeRef={nodeRef}
    >
      <div ref={nodeRef} className="fixed bottom-4 right-4 z-50">
        <div
          className={cn(
            "bg-card border rounded-lg shadow-lg transition-all duration-200 cursor-move",
            isExpanded ? "border-primary/50" : "border-border"
          )}
        >
          {/* Compact header - Always visible */}
          <div className="flex items-center">
            <button
              className="drag-handle flex items-center justify-center px-1 py-2 hover:bg-muted/50 transition-colors rounded-l-lg cursor-grab active:cursor-grabbing"
              type="button"
            >
              <GripVertical className="h-4 w-4 text-muted-foreground" />
            </button>
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="flex items-center gap-2 px-2 py-2 hover:bg-muted/50 transition-colors rounded-r-lg flex-1 text-left"
              type="button"
            >
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/10 flex-shrink-0">
                <Building2 className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate max-w-[160px]">
                  {activeOrg.name}
                </p>
              </div>
              {isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
              )}
            </button>
          </div>

          {/* Expandable content */}
          {isExpanded && (
            <div className="px-3 pb-2 pt-1 space-y-2 border-t">
              <Link
                href="/switch-workspace"
                className="text-xs text-primary inline-flex items-center gap-1 underline-offset-4 hover:underline underline decoration-dotted hover:decoration-solid"
              >
                Manage Workspaces
              </Link>
            </div>
          )}
        </div>
      </div>
    </Draggable>
  );
}
