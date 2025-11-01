import { Calendar, Clock } from "lucide-react";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { format, addHours, startOfHour } from "date-fns";

interface TimeSlotSelectorProps {
  selectedStartTime: Date | null;
  selectedEndTime: Date | null;
  onStartTimeChange: (time: Date) => void;
  onEndTimeChange: (time: Date) => void;
}

export const TimeSlotSelector = ({
  selectedStartTime,
  selectedEndTime,
  onStartTimeChange,
  onEndTimeChange,
}: TimeSlotSelectorProps) => {
  // Generate time slots for next 24 hours in 2-hour intervals
  const generateTimeSlots = () => {
    const slots = [];
    const now = startOfHour(new Date());
    for (let i = 0; i < 12; i++) {
      const time = addHours(now, i * 2);
      slots.push(time);
    }
    return slots;
  };

  const timeSlots = generateTimeSlots();

  return (
    <div className="flex flex-col md:flex-row gap-4 p-4 bg-card rounded-lg border border-border shadow-sm">
      <div className="flex items-center gap-2">
        <Clock className="h-5 w-5 text-primary" />
        <span className="font-semibold text-foreground">Time Slot Filter:</span>
      </div>
      
      <div className="flex flex-col sm:flex-row gap-4 flex-1">
        <div className="flex-1">
          <Label htmlFor="start-time" className="text-sm text-muted-foreground">
            Start Time
          </Label>
          <Select
            value={selectedStartTime?.toISOString()}
            onValueChange={(value) => onStartTimeChange(new Date(value))}
          >
            <SelectTrigger id="start-time" className="mt-1">
              <SelectValue placeholder="Select start time" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots.map((slot) => (
                <SelectItem key={slot.toISOString()} value={slot.toISOString()}>
                  {format(slot, "MMM dd, yyyy - HH:mm")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex-1">
          <Label htmlFor="end-time" className="text-sm text-muted-foreground">
            End Time
          </Label>
          <Select
            value={selectedEndTime?.toISOString()}
            onValueChange={(value) => onEndTimeChange(new Date(value))}
            disabled={!selectedStartTime}
          >
            <SelectTrigger id="end-time" className="mt-1">
              <SelectValue placeholder="Select end time" />
            </SelectTrigger>
            <SelectContent>
              {timeSlots
                .filter((slot) => selectedStartTime && slot > selectedStartTime)
                .map((slot) => (
                  <SelectItem key={slot.toISOString()} value={slot.toISOString()}>
                    {format(slot, "MMM dd, yyyy - HH:mm")}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
};
