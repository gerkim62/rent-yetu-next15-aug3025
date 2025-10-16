
import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Button,
  Heading,
  Hr,
} from '@react-email/components';
import { WorkspaceInviteEmailInput } from '@/services/email/workspace-invite-email/types';
import { Footer } from '@/services/email/components/ui/footer';


export default function WorkspaceInviteEmail({
  workspaceName,
  inviteLink,
  inviterName
}: WorkspaceInviteEmailInput) {
  return (
    <Html>
      <Head />
      <Body style={{
        fontFamily: 'Arial, sans-serif',
        backgroundColor: '#f6f9fc',
        margin: 0,
        padding: 0,
      }}>
        <Container style={{
          maxWidth: '600px',
          margin: '0 auto',
          backgroundColor: '#ffffff',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        }}>
          {/* Header */}
          <Section style={{
            backgroundColor: '#1a365d',
            padding: '40px 30px',
            textAlign: 'center',
          }}>
            <Heading style={{
              color: '#ffffff',
              fontSize: '28px',
              fontWeight: 'bold',
              margin: '0 0 10px 0',
            }}>
              Welcome to RentYetu
            </Heading>
            <Text style={{
              color: '#e2e8f0',
              fontSize: '16px',
              margin: 0,
            }}>
              Property Management Made Simple
            </Text>
          </Section>

          {/* Main Content */}
          <Section style={{
            padding: '40px 30px',
          }}>
            <Heading style={{
              color: '#1a202c',
              fontSize: '24px',
              fontWeight: '600',
              margin: '0 0 20px 0',
              textAlign: 'center',
            }}>
              You&apos;re Invited to Join {workspaceName}
            </Heading>

            <Text style={{
              fontSize: '16px',
              color: '#4a5568',
              lineHeight: '1.6',
              margin: '0 0 20px 0',
            }}>
              Hi there!
            </Text>

            <Text style={{
              fontSize: '16px',
              color: '#4a5568',
              lineHeight: '1.6',
              margin: '0 0 20px 0',
            }}>
              <strong>{inviterName}</strong> has invited you to join the <strong>{workspaceName}</strong> workspace on RentYetu.
              This will give you access to manage properties, tenants, and rental operations seamlessly.
            </Text>

            <Text style={{
              fontSize: '16px',
              color: '#4a5568',
              lineHeight: '1.6',
              margin: '0 0 30px 0',
            }}>
              Click the button below to accept your invitation and get started:
            </Text>

            <Section style={{
              textAlign: 'center',
              margin: '30px 0',
            }}>
              <Button
                href={inviteLink}
                style={{
                  backgroundColor: '#3182ce',
                  color: '#ffffff',
                  padding: '14px 28px',
                  borderRadius: '6px',
                  fontSize: '16px',
                  fontWeight: '600',
                  textDecoration: 'none',
                  display: 'inline-block',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                }}
              >
                Accept Invitation
              </Button>
            </Section>

            <Text style={{
              fontSize: '14px',
              color: '#718096',
              lineHeight: '1.5',
              margin: '20px 0 0 0',
            }}>
              If the button doesn&apos;t work, you can copy and paste this link into your browser:
            </Text>

            <Text style={{
              fontSize: '14px',
              color: '#3182ce',
              wordBreak: 'break-all',
              margin: '5px 0 0 0',
            }}>
              {inviteLink}
            </Text>

            <Hr style={{
              borderColor: '#e2e8f0',
              margin: '30px 0',
            }} />

            <Text style={{
              fontSize: '14px',
              color: '#718096',
              lineHeight: '1.5',
              margin: '0',
            }}>
              <strong>What you can do with RentYetu:</strong>
            </Text>

            <ul style={{
              fontSize: '14px',
              color: '#4a5568',
              lineHeight: '1.6',
              margin: '10px 0 0 0',
              paddingLeft: '20px',
            }}>
              <li>Manage multiple properties and units</li>
              <li>Track tenant information and leases</li>
              <li>Handle rent payments and expenses</li>
              <li>Generate reports and insights</li>
              <li>Communicate with tenants via SMS</li>
            </ul>
          </Section>

          {/* Footer */}
          <Section style={{
            backgroundColor: '#f7fafc',
            padding: '20px 30px',
            borderTop: '1px solid #e2e8f0',
          }}>
            <Footer />
          </Section>
        </Container>
      </Body>
    </Html>
  );
}