import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

interface StationFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  portTypeFilter: string;
  onPortTypeChange: (value: string) => void;
}

export const StationFilters = ({
  searchQuery,
  onSearchChange,
  portTypeFilter,
  onPortTypeChange,
}: StationFiltersProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
      <div className="space-y-2">
        <Label htmlFor="search">Search by Location or Name</Label>
        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input
            id="search"
            type="text"
            placeholder="Search stations..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="port-type">Filter by Port Type</Label>
        <Select value={portTypeFilter} onValueChange={onPortTypeChange}>
          <SelectTrigger id="port-type">
            <SelectValue placeholder="All port types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Port Types</SelectItem>
            <SelectItem value="Type1">Type1</SelectItem>
            <SelectItem value="Type2">Type2</SelectItem>
            <SelectItem value="CCS">CCS</SelectItem>
            <SelectItem value="CHAdeMO">CHAdeMO</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};
