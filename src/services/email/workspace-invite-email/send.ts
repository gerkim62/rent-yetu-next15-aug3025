import { sendEmail } from "@/services/email/core/send-email";
import WorkspaceInviteEmail from "@/services/email/workspace-invite-email/email";
import { WorkspaceInviteEmailInput } from "@/services/email/workspace-invite-email/types";
import { render, toPlainText } from "@react-email/render";

export async function sendWorkspaceInviteEmail(
  input: WorkspaceInviteEmailInput
) {
  const html = await render(WorkspaceInviteEmail(input));
  const text = toPlainText(html);
  await sendEmail({
    to: input.to,
    subject: `You're invited to join ${input.workspaceName} on RentYetu`,
    html,
    text,
  });
}
