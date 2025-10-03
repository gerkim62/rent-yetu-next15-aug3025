import { z } from "zod";

export const inviteMemberSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.enum(["owner", "viewer"], {
    message: "Role is required",
  }),
  organizationId: z.string().optional(),
});

export const cancelInvitationSchema = z.object({
  invitationId: z.string().min(1, "Invitation ID is required"),
});

export const updateMemberRoleSchema = z.object({
  memberId: z.string().min(1, "Member ID is required"),
  role: z.enum(["owner", "viewer"], {
    message: "Role is required",
  }),
  organizationId: z.string().optional(),
});

export const removeMemberSchema = z.object({
  memberIdOrEmail: z.string().min(1, "Member ID or email is required"),
  organizationId: z.string().optional(),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type CancelInvitationInput = z.infer<typeof cancelInvitationSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
export type RemoveMemberInput = z.infer<typeof removeMemberSchema>;
