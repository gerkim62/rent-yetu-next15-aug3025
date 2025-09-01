import "server-only";

import { AccessControl } from "better-auth/plugins/access";
import { createMiddleware } from "next-safe-action";
import { headers } from "next/headers";
import { auth } from "../auth/server";

export const authenticate = createMiddleware().define(async ({ next }) => {
  const requestHeaders = await headers();

  // Execute auth calls in parallel for better performance
  const [session] = await Promise.all([
    auth.api.getSession({ headers: requestHeaders }),
  ]);

  return next({
    ctx: {
      session,
    },
  });
});

export const authorize = function (statements: AccessControl["statements"]) {
  return createMiddleware().define(async ({ next }) => {
    try {
      console.log("Authorizing user...", statements);
      const requestHeaders = await headers();
      const hasPermissionPromise = auth.api.hasPermission({
        headers: requestHeaders,
        body: {
          permissions: statements,
        },
      });
      const organizationPromise = auth.api.getActiveMember({
        headers: requestHeaders,
      });

      console.log("promises loading");

      const [permitted, organization] = await Promise.all([
        hasPermissionPromise,
        organizationPromise,
      ]);

      console.log({ permitted, organization });

      return next({
        ctx: {
          permitted,
          organization,
        },
      });
    } catch (error) {
      console.error("Authorization error:", error);
      // For authorization errors, return a safe default state
      // rather than throwing to prevent breaking the middleware chain
      return next({
        ctx: {
          permitted: false,
          organization: null,
        },
      });
    }
  });
};
