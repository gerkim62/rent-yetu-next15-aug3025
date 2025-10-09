import { ClientOnly } from '@/components/client-only';
import PropertyChecklistClient from '../../../features/onboarding/components/property-checklist-client';
import { Loader2Icon } from 'lucide-react';

export default function PropertyChecklist() {
    return <ClientOnly
        fallBack={<div className="h-full flex items-center justify-center"><Loader2Icon className="size-20 animate-spin" /></div>}
    ><PropertyChecklistClient /></ClientOnly>;
}