import { z } from "zod";
import { ROLE_NAMES } from "@/lib/permissions";

const roleEnum = z.enum(ROLE_NAMES);

export const inviteMemberSchema = z.object({
  email: z.string().email("Invalid email address"),
  role: z.array(roleEnum).min(1, "At least one role is required"),
  organizationId: z.string().optional(),
});

export const cancelInvitationSchema = z.object({
  invitationId: z.string().min(1, "Invitation ID is required"),
});

export const acceptInvitationSchema = z.object({
  invitationId: z.string().min(1, "Invitation ID is required"),
});

export const updateMemberRoleSchema = z.object({
  memberId: z.string().min(1, "Member ID is required"),
  role: z.array(roleEnum).min(1, "At least one role is required"),
  organizationId: z.string().optional(),
});

export const removeMemberSchema = z.object({
  memberIdOrEmail: z.string().min(1, "Member ID or email is required"),
  organizationId: z.string().optional(),
});

export const updateWorkspaceSchema = z.object({
  name: z
    .string()
    .min(2, "Workspace name must be at least 2 characters")
    .max(50, "Workspace name must be less than 50 characters"),
  organizationId: z.string().optional(),
});

export type InviteMemberInput = z.infer<typeof inviteMemberSchema>;
export type CancelInvitationInput = z.infer<typeof cancelInvitationSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;
export type UpdateMemberRoleInput = z.infer<typeof updateMemberRoleSchema>;
export type RemoveMemberInput = z.infer<typeof removeMemberSchema>;
export type UpdateWorkspaceInput = z.infer<typeof updateWorkspaceSchema>;
