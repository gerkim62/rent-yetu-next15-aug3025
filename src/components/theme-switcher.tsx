"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Sun, Moon, Monitor } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsClient } from "@uidotdev/usehooks";

export function ThemeSwitcher(
  props: React.HTMLAttributes<HTMLDivElement> & {
    className?: string;
    buttonactiveclassname?: string;
  }
) {
  const { setTheme, theme } = useTheme();
  const isClient = useIsClient();

  return (
    <div
      {...props}
      className={cn(
        "flex items-center gap-1 p-1 rounded-full bg-muted/50 border shadow-sm",
        props.className
      )}
    >
      {[
        { key: "system", icon: Monitor, label: "System theme" },
        { key: "light", icon: Sun, label: "Light theme" },
        { key: "dark", icon: Moon, label: "Dark theme" },
      ].map(({ key, icon: Icon, label }) => (
        <Button
          key={key}
          variant="ghost"
          size="sm"
          onClick={() => setTheme(key)}
          aria-label={label}
          className={cn(
            "rounded-full h-8 w-8 p-0 flex items-center justify-center transition-all",
            theme === key &&
              isClient &&
              "bg-background shadow-sm border" + props.buttonactiveclassname
          )}
        >
          <Icon className="h-4 w-4" />
        </Button>
      ))}
    </div>
  );
}
