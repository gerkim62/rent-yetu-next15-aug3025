import { redirect } from "next/navigation";
import { getWorkspaces } from "@/features/workspace/server/get-workspaces";
import { WorkspaceSwitcherList } from "@/features/workspace/components/workspace-switcher-list";
import { REDIRECT_URL_PARAM_NAME } from "@/shared/constants/utils";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default async function SwitchWorkspacePage() {
  const data = await getWorkspaces();

  if (!data) {
    redirect(`/auth?${REDIRECT_URL_PARAM_NAME}=/switch-workspace`);
  }

  const { organizations, activeOrganization } = data;

  // If only one workspace, redirect to home
  if (organizations.length <= 1) {
    redirect("/");
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto w-full">
      <div className="flex flex-col gap-4">
        <Button asChild variant="ghost" size="sm" className="w-fit -ml-2">
          <Link href="/" className="flex items-center gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Switch Workspace
          </h1>
          <p className="text-muted-foreground mt-1">
            Select a workspace to switch to
          </p>
        </div>
      </div>

      <WorkspaceSwitcherList
        organizations={organizations}
        activeOrganizationId={activeOrganization?.id || null}
      />
    </div>
  );
}
