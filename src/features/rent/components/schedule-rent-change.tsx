"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Plus } from 'lucide-react';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface ScheduleRentChangeProps {
  propertyId: number;
  onSuccess?: () => void;
}

export function ScheduleRentChange({ onSuccess }: ScheduleRentChangeProps) {
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState('');
  const [effectiveDate, setEffectiveDate] = useState<Date>();
  const [closePrevious, setClosePrevious] = useState(true);
  const [pending, setPending] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!amount || !effectiveDate) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (effectiveDate <= new Date()) {
      toast.error('Effective date must be in the future');
      return;
    }

    setPending(true);
    try {
      // TODO: Call scheduleRentChange action
      toast.success('Rent change scheduled successfully');
      setOpen(false);
      setAmount('');
      setEffectiveDate(undefined);
      onSuccess?.();
    } catch (error) {
      console.error(error);
      toast.error('Failed to schedule rent change');
    } finally {
      setPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          Schedule Rent Change
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Schedule Rent Change</DialogTitle>
          <DialogDescription>
            Schedule a future rent change for all units in the selected property.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="amount">New Rent Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Enter amount"
              required
            />
          </div>
          
          <div className="space-y-2">
            <Label>Effective Date *</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start text-left font-normal",
                    !effectiveDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {effectiveDate ? format(effectiveDate, "PPP") : "Select date"}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={effectiveDate}
                  onSelect={setEffectiveDate}
                  disabled={(date) => date <= new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            <p className="text-xs text-muted-foreground">
              Date cannot be changed once created
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="closePrevious"
              checked={closePrevious}
              onChange={(e) => setClosePrevious(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="closePrevious" className="text-sm">
              Close previous rent periods automatically
            </Label>
          </div>

          <div className="flex justify-end space-x-2">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending}>
              {pending ? 'Scheduling...' : 'Schedule Change'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
