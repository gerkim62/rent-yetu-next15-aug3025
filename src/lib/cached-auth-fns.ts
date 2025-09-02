import "server-only";

import { headers } from "next/headers";
import { auth } from "./auth";
import { cache } from "react";
import { AccessControl } from "better-auth/plugins/access";

export const getServerSession = cache(async () =>
  auth.api.getSession({
    headers: await headers(),
  })
);

export const getHasPermission = cache(
  async (statements: AccessControl["statements"]) => {
    const requestHeaders = await headers();
    const hasPermission = await auth.api.hasPermission({
      headers: requestHeaders,
      body: {
        permissions: statements,
      },
    });

    return hasPermission;
  }
);

export const getActiveMember = cache(async () => {
  const activeMember = await auth.api.getActiveMember({
    headers: await headers(),
  });

  return activeMember;
});
