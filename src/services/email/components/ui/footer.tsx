import { app } from '@/shared/constants/app';
import { Text } from '@react-email/components';

export function Footer() {
    return (
        <Text style={{
            fontSize: '12px',
            color: '#666666',
            textAlign: 'center',
            marginTop: '20px',
            marginBottom: '10px',
            lineHeight: '1.5'
        }}>
            This email was sent by {app.name}. If you have any questions, please contact our support team.
            <br />
            © {new Date().getFullYear()} {app.name}. All rights reserved.
        </Text>
    );
}