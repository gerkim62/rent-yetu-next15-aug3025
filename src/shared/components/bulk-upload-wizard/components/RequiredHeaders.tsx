import { RequiredHeadersProps } from '../types';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

export const RequiredHeaders = ({ headers }: RequiredHeadersProps) => {
    return (
        <div className="bg-muted border border-border rounded-lg p-4">
            {/* <h4 className="font-medium text-foreground mb-2">Required Headers:</h4> */}
            <div className="flex flex-wrap gap-2">
                {headers.map((header, idx) => (
                    <div key={idx} className="flex items-center gap-1">
                        <span className="bg-card px-3 py-1 rounded-md text-sm border border-border text-muted-foreground">
                            {header.label}
                        </span>
                        <Popover>
                            <PopoverTrigger asChild>
                                <button className="text-muted-foreground hover:text-foreground text-sm font-bold">
                                    !
                                </button>
                            </PopoverTrigger>
                            <PopoverContent>
                                <p className="text-sm">{header.description}</p>
                            </PopoverContent>
                        </Popover>
                    </div>
                ))}
            </div>
        </div>
    );
};