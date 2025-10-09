import { ActionButton } from "@/components/ui/action-button";
import { Switch } from "@/components/ui/switch";
import { toggleSmsSetting } from "@/features/sms/actions/toggle-sms-setting";
import { SmsSetting, SmsTemplate } from "@prisma/client";

type SmsSettingWithTemplate = SmsSetting & {
  template: SmsTemplate;
};

interface SettingCardProps {
  setting: SmsSettingWithTemplate;
}

export const SettingCard = ({
  setting,
}: SettingCardProps) => {
  const enabled = setting.enabled;

  return (
    <div className="rounded-xl border border-border bg-card/30 hover:shadow-lg transition-all duration-200 hover:bg-card/50 p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="space-y-1 flex-1">
          <h3 className="text-lg font-semibold text-foreground">{setting.title}</h3>
          <p className="text-sm text-muted-foreground">
            {setting.description}
          </p>
        </div>
        <ActionButton
          variant="ghost"
          action={toggleSmsSetting.bind(null, {
            newEnabled: !setting.enabled,
            id: setting.id,
          })}
        >
          <Switch checked={enabled} />
        </ActionButton>
      </div>
    </div>
  );
};