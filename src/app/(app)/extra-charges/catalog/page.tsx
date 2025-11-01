import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Pencil, Plus, Trash2 } from 'lucide-react';

const templates = [
    {
        id: 'ec_1',
        name: 'Security Fee',
        description: 'Monthly security service charge',
        frequency: 'Monthly',
        unitsAssigned: 35,
    },
    {
        id: 'ec_2',
        name: 'Garbage Collection',
        description: 'Weekly garbage collection service',
        frequency: 'Monthly',
        unitsAssigned: 28,
    },
    {
        id: 'ec_3',
        name: 'Parking Fee',
        description: 'Dedicated parking space',
        frequency: 'Monthly',
        unitsAssigned: 12,
    },
    {
        id: 'ec_4',
        name: 'Water Bill',
        description: 'Individual water consumption',
        frequency: 'Monthly',
        unitsAssigned: 8,
    },
    {
        id: 'ec_5',
        name: 'Pet Deposit',
        description: 'One-time pet deposit fee',
        frequency: 'One-time',
        unitsAssigned: 1,
    },
];

const formatFrequency = (frequency: string) => {
    const f = frequency.toLowerCase();
    if (f === 'one-time') return 'One-time';
    if (f === 'monthly') return 'per month';
    if (f === 'quarterly') return 'per quarter';
    if (f === 'yearly' || f === 'annual') return 'per year';
    if (f === 'weekly') return 'per week';
    if (f === 'daily') return 'per day';
    return frequency;
};

export default function Page() {
    return (
        <div className="flex-1 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">
                        Extra Charges Catalog
                    </h1>
                </div>
                <Button className="gap-2">
                    <Plus className="h-4 w-4" />
                    Extra Charge
                </Button>
            </div>

            <Card>
                <CardContent className="sm:px-6 py-0">
                    <Table>
                        <TableHeader>
                            <TableRow className="hover:bg-transparent">
                                <TableHead className="w-[40%]">Charge Name</TableHead>
                                <TableHead className="w-[20%]">Frequency</TableHead>
                                <TableHead className="w-[20%]">Units Assigned</TableHead>
                                <TableHead className="w-[20%] text-right">Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {templates.map((t) => (
                                <TableRow key={t.id}>
                                    <TableCell>
                                        <div className="space-y-1">
                                            <div className="font-medium leading-none">{t.name}</div>
                                            <div className="text-sm text-muted-foreground">
                                                {t.description}
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant="secondary" className="font-normal">
                                            {formatFrequency(t.frequency)}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        <span className="font-medium">{t.unitsAssigned}</span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <div className="flex items-center gap-2 justify-end">
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-8 w-8"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
