import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import WorkspaceForm from "../../../features/onboarding/components/workspace-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Building2 } from "lucide-react";
import { Organization } from "better-auth/plugins";

export default async function InitalWorkSpacePage({}: PageProps<"/onboarding/initial-workspace">) {
  let myOrgs: Organization[] | null = null; // assuming Organization is your type
  try {
    myOrgs = await auth.api.listOrganizations();
  } catch (error) {
    console.error("Failed to fetch organizations:", error);
  }

  console.log(myOrgs)

  if (myOrgs?.length) redirect("/");

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
      <div className="flex min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-lg">
          <CardHeader className="text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Building2 className="h-6 w-6 text-primary" />
            </div>
            <div className="space-y-2">
              <CardTitle className="text-2xl font-bold tracking-tight">
                Create your workspace
              </CardTitle>
              <CardDescription className="text-muted-foreground">
                To get started with managing your properties and tenants
              </CardDescription>
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            <WorkspaceForm />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
