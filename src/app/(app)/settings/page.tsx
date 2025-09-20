export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        </div>
        <p className="text-muted-foreground mt-1 w-full">
          Configure your application preferences
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">SMS Configuration</h3>
          <p className="text-sm text-muted-foreground">
            Configure SMS provider and settings
          </p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">Reminder Settings</h3>
          <p className="text-sm text-muted-foreground">
            Set up automatic rent reminders
          </p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">
            Notification Preferences
          </h3>
          <p className="text-sm text-muted-foreground">
            Manage notification settings
          </p>
        </div>
        <div className="p-6 border rounded-lg">
          <h3 className="text-lg font-semibold mb-2">General Settings</h3>
          <p className="text-sm text-muted-foreground">
            General application settings
          </p>
        </div>
      </div>
    </div>
  );
}
