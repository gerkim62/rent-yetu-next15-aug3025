import { Text } from '@react-email/components';

export function Footer() {
    return (
        <Text style={{
            fontSize: '12px',
            color: '#666666',
            textAlign: 'center',
            margin: '20px 0 0 0',
            lineHeight: '1.5'
        }}>
            This email was sent by RentYetu. If you have any questions, please contact our support team.
            <br />
            © 2025 RentYetu. All rights reserved.
        </Text>
    );
}