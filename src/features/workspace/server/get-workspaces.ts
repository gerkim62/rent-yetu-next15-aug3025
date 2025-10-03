import "server-only";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";

export async function getWorkspaces() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const organizations = await auth.api.listOrganizations({
    headers: await headers(),
  });

  const activeOrg = await auth.api.getFullOrganization({
    headers: await headers(),
  });

  return {
    organizations: organizations || [],
    activeOrganization: activeOrg || null,
  };
}
