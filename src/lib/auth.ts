import env from "@/env";
import { populateDefaultSmsSettings } from "@/features/sms/server/populate-default-sms-settings";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { organization } from "better-auth/plugins";
import { ac, roles } from "./permissions";
import { prisma } from "./prisma";
import { sendWorkspaceInviteEmail } from "@/services/email/workspace-invite-email/send";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: [
    "http://192.168.137.1:3000",
    "http://localhost:3000",
    "https://*.rentyetu.co.ke",
    "https://rentyetu.vercel.app",
  ],
  onAPIError: {
    errorURL: "/auth/handle-error",
  },
  socialProviders: {
    google: {
      clientId: env.GOOGLE_CLIENT_ID,
      clientSecret: env.GOOGLE_CLIENT_SECRET,
    },
  },
  plugins: [
    organization({
      organizationCreation: {
        disabled: false,
        afterCreate: async ({ organization }) => {
          console.log("New organization created:", organization);
          try {
            // Populate default SMS settings for the new organization
            await populateDefaultSmsSettings(organization.id);
            console.log(
              "SMS settings populated successfully for org:",
              organization.id
            );
          } catch (error) {
            console.error("Error populating SMS settings:", error);
            // Don't throw - let organization creation succeed even if this fails
          }
        },
      },

      ac,
      roles,
      allowUserToCreateOrganization: true,
      creatorRole: "super-admin",
      async sendInvitationEmail(data) {
        const inviteLink = `${
          env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
        }/accept-invitation/${data.id}`;

        await sendWorkspaceInviteEmail({
          to: data.email,
          workspaceName: data.organization.name,
          inviteLink,
          inviterName: data.inviter.user.name,
        });
      },
    }),
  ],
});
