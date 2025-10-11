import { RequiredHeadersProps } from '../types';

export const RequiredHeaders = ({ headers }: RequiredHeadersProps) => {
    return (
        <div className="bg-muted border border-border rounded-lg p-4">
            {/* <h4 className="font-medium text-foreground mb-2">Required Headers:</h4> */}
            <div className="flex flex-wrap gap-2">
                {headers.map((header, idx) => (
                    <span
                        key={idx}
                        className="bg-card px-3 py-1 rounded-md text-sm border border-border text-muted-foreground"
                    >
                        {header}
                    </span>
                ))}
            </div>
        </div>
    );
};