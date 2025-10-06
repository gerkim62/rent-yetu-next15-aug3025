import { SmsSent } from '@prisma/client';
import { Recipient } from './schemas/recipient-schema';


export type MessageWithDetails = SmsSent & {
  recipients: Recipient[];
  sentBy: {
    name: string;
    email: string;
  };
};

export type VariableType = 'TenantName' | 'TenantArrears' | 'PropertyName' | 'DueDate' | 'UnitNumber';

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

export type MessageType = 'template' | 'custom';