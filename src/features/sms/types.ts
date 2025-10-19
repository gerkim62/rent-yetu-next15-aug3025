import { SmsSent } from '@prisma/client';
import { Recipient } from './schemas/recipient-schema';


export type MessageWithDetails = SmsSent & {
  recipient: Recipient;
  sentBy: {
    name: string;
    email: string;
  } | null;
  error?: {
    clientMessage: string;
    developerMessage: string;
    code: number;
  } | null;
};


export type RecipientType =
  | 'all-tenants'
  | 'tenants-with-arrears'
  | 'tenants-arrears-amount'
  | 'new-tenants'
  | 'active-tenants'
  | 'tenants-expiring-lease'
  | 'specific-property'
  | 'vacant-properties';

export type AmountOperator = 'gt' | 'lt' | 'eq';

