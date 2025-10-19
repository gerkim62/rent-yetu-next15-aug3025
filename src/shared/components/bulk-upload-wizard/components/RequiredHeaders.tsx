import { RequiredHeadersProps } from '../types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Info } from 'lucide-react';

export const RequiredHeaders = ({ headers }: RequiredHeadersProps) => {
    return (
        <div className="bg-muted border border-border rounded-lg p-4">
            <div className="flex flex-wrap gap-2">
                {headers.map((header, idx) => (
                    <Popover key={idx}>
                        <PopoverTrigger asChild>
                            <button className="bg-card px-3 py-1 rounded-md text-sm border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors flex items-center gap-2">
                                <span>{header.label}</span>
                                <Info className="h-3 w-3" />
                            </button>
                        </PopoverTrigger>
                        <PopoverContent>
                            <p className="text-sm whitespace-pre-line">{header.description}</p>
                        </PopoverContent>
                    </Popover>
                ))}
            </div>
        </div>
    );
};