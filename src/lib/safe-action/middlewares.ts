import "server-only";

import { createMiddleware } from "next-safe-action";
import { forbidden } from "next/navigation";
import {
  getActiveMember,
  getHasPermission,
  getServerSession,
} from "../cached-auth-fns";
import { StatementsInput } from "../permissions";

export const authenticate = createMiddleware().define(async ({ next }) => {
  // Execute auth calls in parallel for better performance
  const session = await getServerSession();

  return next({
    ctx: {
      session,
    },
  });
});

export const authorize = function (
  inputStatements: StatementsInput,
  {
    // if fails, do we show forbidden page or just return false in ctx.permitted
    showForbiddenPage = false,
  }: { showForbiddenPage?: boolean } = {}
) {
  return createMiddleware().define(async ({ next }) => {
    try {
      console.log("Authorizing user...", inputStatements);

      const hasPermissionPromise = getHasPermission(inputStatements);
      const organizationPromise = getActiveMember();

      const [permitted, organization] = await Promise.all([
        hasPermissionPromise,
        organizationPromise,
      ]);

   

      if (!permitted.success && showForbiddenPage) {
        throw forbidden();
      }

      if (!organization && showForbiddenPage) {
        throw forbidden();
      }

      if (!organization) {
        console.log("No active organization found in authorize middleware");
        throw new Error("No active organization found");
      }

      return next({
        ctx: {
          permitted: permitted.success,
          organization,
        },
      });
    } catch (error) {
      console.error("Authorization error:", error);
      // For authorization errors, return a safe default state
      // rather than throwing to prevent breaking the middleware chain
      throw error;
    }
  });
};
