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
            lineHeight: '1.5',
            padding: '10px',
            borderTop: '1px solid #e0e0e0'
        }}>
            This is an automatic email from {app.name}. Contact: {app.contact.emails.support} or {app.contact.phoneNumbers.support}.
            <br />
            © {new Date().getFullYear()} {app.name}. All rights reserved.
        </Text>
    );
}