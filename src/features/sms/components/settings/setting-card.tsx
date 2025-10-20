"use client";

import { Switch } from "@/components/ui/switch";
import { toggleSmsSetting } from "@/features/sms/actions/toggle-sms-setting";
import { SmsSetting, SmsTemplate } from "@prisma/client";
import { useAction } from "next-safe-action/hooks";
import { toast } from "sonner";
import { LoadingSwap } from "@/components/ui/loading-swap";

type SmsSettingWithTemplate = SmsSetting & {
  template: SmsTemplate;
};

interface SettingCardProps {
  setting: SmsSettingWithTemplate;
}

export const SettingCard = ({
  setting,
}: SettingCardProps) => {
  const { execute, isExecuting } = useAction(toggleSmsSetting, {
    onSuccess: ({ data }) => {
      if (data?.success) {
        console.log("Toggle SMS Setting Success:", data);
        // toast.success(data?.message || "Setting updated successfully");
      } else {
        console.error("Toggle SMS Setting Error:", data);
        toast.error(data?.message || "Failed to update setting");
      }
    },
    onError: ({ error }) => {
      toast.error(error.serverError || "Failed to update setting");
    },
  });
  const enabled = setting.enabled;

  const handleToggle = (checked: boolean) => {
    execute({
      id: setting.id,
      newEnabled: checked,
    });
  };

  return (
    <div className="rounded-xl border border-border bg-card/30 hover:shadow-lg transition-all duration-200 hover:bg-card/50 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1 flex-1">
          <h3 className="text-lg font-semibold text-foreground">{setting.title}</h3>
          <p className="text-sm text-muted-foreground">
            {setting.description}
          </p>
        </div>
        <LoadingSwap isLoading={isExecuting}>
          <Switch
            checked={enabled}
            onCheckedChange={handleToggle}
            disabled={isExecuting}
          />
        </LoadingSwap>
      </div>
    </div>
  );
};