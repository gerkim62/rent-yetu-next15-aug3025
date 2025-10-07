import env from "@/env";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { organization } from "better-auth/plugins";
import { ac, roles } from "./permissions";
import { prisma } from "./prisma";
import { sendEmail } from "@/services/email/send-email";
import { populateDefaultSmsSettings } from "@/shared/server/populate-default-sms-settings";
import type { Organization, Member, User } from "@prisma/client";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  trustedOrigins: [
    "http://192.168.137.1:3000",
    "http://localhost:3000",
    "https://rentyetu.vercel.app",
  ],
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
        afterCreate: async ({ organization, member, user }) => {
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

        await sendEmail({
          to: data.email,
          subject: `You've been invited to join ${data.organization.name}`,
          text: `Hello,

${data.inviter.user.name} has invited you to join ${data.organization.name} on Rent Yetu.

Click the link below to accept the invitation:
${inviteLink}

This invitation will expire in 48 hours.

If you did not expect this invitation, you can safely ignore this email.

Best regards,
The RentYetu Team`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2>You've been invited!</h2>
              <p>Hello,</p>
              <p><strong>${data.inviter.user.name}</strong> has invited you to join <strong>${data.organization.name}</strong> on Rent Yetu.</p>
              <p>Click the button below to accept the invitation:</p>
              <div style="text-align: center; margin: 30px 0;">
                <a href="${inviteLink}" style="background-color: #0070f3; color: white; padding: 12px 24px; text-decoration: none; border-radius: 5px; display: inline-block;">Accept Invitation</a>
              </div>
              <p style="color: #666; font-size: 14px;">Or copy and paste this link into your browser:</p>
              <p style="color: #666; font-size: 14px; word-break: break-all;">${inviteLink}</p>
              <p style="color: #666; font-size: 12px; margin-top: 30px;">This invitation will expire in 48 hours.</p>
              <p style="color: #666; font-size: 12px;">If you did not expect this invitation, you can safely ignore this email.</p>
              <hr style="margin: 30px 0; border: none; border-top: 1px solid #eee;">
              <p style="color: #999; font-size: 12px;">Best regards,<br>The Rent Yetu Team</p>
            </div>
          `,
        });
      },
    }),
  ],
});
