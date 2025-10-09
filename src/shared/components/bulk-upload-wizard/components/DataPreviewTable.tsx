import { DataPreviewTableProps } from '../types';

export const DataPreviewTable = ({ data, maxRows = 10 }: DataPreviewTableProps) => {
    if (!data || data.length === 0) {
        return (
            <div className="text-center py-2 text-muted-foreground">
                No data to preview
            </div>
        );
    }

    const headers = data.length > 0 && data[0] ? Object.keys(data[0]) : [];
    const previewData = data.slice(0, maxRows);
    const hasMoreRows = data.length > maxRows;

    return (
        <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="px-3 py-2 bg-muted border-b border-border">
                <h4 className="font-medium text-foreground">
                    Data Preview ({data.length} total rows)
                </h4>
                {hasMoreRows && (
                    <p className="text-sm text-muted-foreground mt-1">
                        Showing first {maxRows} rows
                    </p>
                )}
            </div>

            <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-border">
                    <thead className="bg-muted">
                        <tr>
                            <th className="px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                                #
                            </th>
                            {headers.map((header) => (
                                <th
                                    key={header}
                                    className="px-3 py-2 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                                >
                                    {header}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-card divide-y divide-border">
                        {previewData.map((row, index) => (
                            <tr key={index} className="hover:bg-muted/50">
                                <td className="px-3 py-2 whitespace-nowrap text-sm text-muted-foreground">
                                    {index + 1}
                                </td>
                                {headers.map((header) => (
                                    <td
                                        key={header}
                                        className="px-3 py-2 whitespace-nowrap text-sm text-foreground"
                                    >
                                        {String(row[header] || '')}
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {hasMoreRows && (
                <div className="px-3 py-2 bg-muted border-t border-border text-center">
                    <p className="text-sm text-muted-foreground">
                        ... and {data.length - maxRows} more rows
                    </p>
                </div>
            )}
        </div>
    );
};