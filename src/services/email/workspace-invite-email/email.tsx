import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Button,
  Heading,
} from '@react-email/components';
import { WorkspaceInviteEmailInput } from '@/services/email/workspace-invite-email/types';
import { Footer } from '@/services/email/components/ui/footer';
import { app } from '@/shared/constants/app';

export default function WorkspaceInviteEmail({
  workspaceName,
  inviteLink,
  inviterName
}: WorkspaceInviteEmailInput) {
  return (
    <Html>
      <Head />
      <Body style={main}>
        <Container style={container}>
          {/* Header */}
          <Section style={header}>
            <Heading style={logo}>
              {app.name}
            </Heading>
          </Section>

          {/* Content */}
          <Section style={content}>
            <Heading style={heading}>You&apos;re Invited!</Heading>

            <Text style={text}>
              <strong>{inviterName}</strong> wants you to join their workspace{' '}
              <strong>{workspaceName}</strong> on RentYetu.
            </Text>

            <Button style={button} href={inviteLink}>
              Join Workspace
            </Button>

            <Text style={linkLabel}>Or copy this link:</Text>
            <Text style={linkText}>{inviteLink}</Text>

            <Text style={footerText}>
              This link works for 2 days. If you don&apos;t want to join, just ignore this email.
            </Text>
          </Section>

          {/* Footer */}
          <Footer />
        </Container>
      </Body>
    </Html>
  );
}

// Styles
const main = {
  backgroundColor: '#FAF7F5',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  padding: '10px',
};

const container = {
  margin: '40px auto',
  maxWidth: '600px',
  backgroundColor: '#FFFFFF',
  borderRadius: '12px',
  overflow: 'hidden',
};

const header = {
  backgroundColor: '#D97757',
  padding: '32px 40px',
  textAlign: 'center' as const,
};

const logo = {
  margin: '0',
  color: '#FFFFFF',
  fontSize: '28px',
  fontWeight: '600',
  lineHeight: '1',
};

const content = {
  padding: '40px',
};

const heading = {
  margin: '0 0 20px 0',
  color: '#1A1A1A',
  fontSize: '22px',
  fontWeight: '600',
  lineHeight: '1.3',
};

const text = {
  margin: '0 0 24px 0',
  color: '#525252',
  fontSize: '16px',
  lineHeight: '1.5',
};

const button = {
  backgroundColor: '#D97757',
  color: '#FFFFFF',
  padding: '14px 40px',
  borderRadius: '8px',
  fontSize: '16px',
  fontWeight: '600',
  textDecoration: 'none',
  textAlign: 'center' as const,
  display: 'block',
  width: 'fit-content',
  margin: '0 auto 24px',
};

const linkLabel = {
  margin: '0 0 8px 0',
  color: '#737373',
  fontSize: '13px',
  lineHeight: '1.5',
};

const linkText = {
  margin: '0 0 20px 0',
  padding: '12px',
  backgroundColor: '#FAF7F5',
  borderRadius: '6px',
  color: '#D97757',
  fontSize: '12px',
  wordBreak: 'break-all' as const,
  fontFamily: 'monospace',
};

const footerText = {
  margin: '0',
  color: '#A3A3A3',
  fontSize: '13px',
  lineHeight: '1.5',
};