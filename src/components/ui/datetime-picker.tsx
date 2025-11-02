"use client";

import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface DateTimePickerProps {
    date: Date;
    setDate: (date: Date) => void;
    disabled?: boolean;
    className?: string;
}

export function DateTimePicker({
    date,
    setDate,
    disabled = false,
    className,
}: DateTimePickerProps) {
    // Format date to datetime-local input format (YYYY-MM-DDTHH:mm)
    const formatDateTimeLocal = (d: Date) => {
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, "0");
        const day = String(d.getDate()).padStart(2, "0");
        const hours = String(d.getHours()).padStart(2, "0");
        const minutes = String(d.getMinutes()).padStart(2, "0");
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        if (value) {
            setDate(new Date(value));
        }
    };

    return (
        <Input
            type="datetime-local"
            value={formatDateTimeLocal(date)}
            onChange={handleChange}
            disabled={disabled}
            className={cn("w-full", className)}
        />
    );
}
