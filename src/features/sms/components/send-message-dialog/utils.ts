import { FormData } from './schema/form-schema';

export function transformFormDataToMessageInput(data: FormData) {
    let recipients;
    if (data.recipientMode === 'single') {
        recipients = {
            type: 'list' as const,
            recipients: [parseInt(data.selectedTenantId!)],
        };
    } else {
        if (data.selectionType === 'manual') {
            recipients = {
                type: 'list' as const,
                recipients: data.selectedTenantIds!.map(id => parseInt(id)),
            };
        } else {
            const arrearsFilter = data.arrearsOp === 'any'
                ? { op: 'any' as const }
                : { op: data.arrearsOp as 'gt' | 'lt' | 'eq', amount: parseFloat(data.arrearsAmount!) };

            let propertyId: number | "all";
            if (data.property === 'all') {
                propertyId = 'all';
            } else {
                propertyId = parseInt(data.property!);
            }

            recipients = {
                type: 'filters' as const,
                filters: {
                    propertyId,
                    arrearsFilter,
                    daysJoined: data.daysJoined,
                },
            };
        }
    }

    return {
        recipients,
        template: data.message,
    };
}