import { redirect } from "next/navigation";
import { getProfile } from "@/features/profile/server/get-profile";
import { ProfileInfo } from "@/features/profile/components/profile-info";
import { ActiveSessions } from "@/features/profile/components/active-sessions";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";

export default async function ProfilePage() {
  const profile = await getProfile();

  if (!profile) {
    redirect(`/auth?${REDIRECT_URL_PARAM_NAME}=/profile`);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col items-center justify-between">
        <div className="flex items-center justify-between gap-4 w-full">
          <h1 className="text-3xl font-bold tracking-tight">My Profile</h1>
        </div>
        <p className="hidden md:block text-muted-foreground mt-1 w-full">
          Manage your account settings
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <ProfileInfo user={profile.user} />
        <ActiveSessions
          sessions={profile.sessions}
          currentSessionId={profile.currentSessionId}
        />
      </div>
    </div>
  );
}
