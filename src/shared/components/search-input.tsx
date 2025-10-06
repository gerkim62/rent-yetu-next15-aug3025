"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { Search, X } from "lucide-react";
import { useQueryState } from "nuqs";
import { ComponentProps, useTransition } from "react";

type Props = ComponentProps<typeof Input>;

export default function SearchInput({ ...props }: Props) {
  const [isPending, startTransition] = useTransition();
  const [searchTerm, setSearchTerm] = useQueryState("q", {
    history: "replace",
    shallow: false,
    clearOnDefault: true,
    scroll: false,
    defaultValue: "",
    limitUrlUpdates: {
      method: "debounce",
      timeMs: 400,
    },
    startTransition: startTransition,
  });
  const [, setPage] = useQueryState("page", {
    history: "replace",
    shallow: false,
  });
  return (
    <div className="relative flex-1">
      {isPending && (
        <div className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 border-2 border-t-transparent border-primary rounded-full animate-spin" />
      )}
      <Search
        className={cn(
          "absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground",
          isPending && "opacity-0"
        )}
      />
      {searchTerm && (
        <X
          className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground cursor-pointer"
          onClick={() => {
            setSearchTerm("");
            setPage(null);
          }}
        />
      )}
      <Input
        className="pl-8 pr-8 flex-1"
        placeholder="Search..."
        aria-label="Search units"
        {...props}
        value={searchTerm || ""}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setPage(null); // reset to first page on search
        }}
      />
    </div>
  );
}
