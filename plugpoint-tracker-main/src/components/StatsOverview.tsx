import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, Battery, CheckCircle2, XCircle } from "lucide-react";

interface StatsOverviewProps {
  totalStations: number;
  totalPorts: number;
  availablePorts: number;
  usedPorts: number;
}

export const StatsOverview = ({
  totalStations,
  totalPorts,
  availablePorts,
  usedPorts,
}: StatsOverviewProps) => {
  const availabilityRate = totalPorts > 0 ? ((availablePorts / totalPorts) * 100).toFixed(1) : "0";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Stations</CardTitle>
          <Building2 className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalStations}</div>
          <p className="text-xs text-muted-foreground">Across Pune</p>
        </CardContent>
      </Card>

      <Card className="border-primary/20 bg-gradient-to-br from-card to-primary/5">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Ports</CardTitle>
          <Battery className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalPorts}</div>
          <p className="text-xs text-muted-foreground">Charging ports</p>
        </CardContent>
      </Card>

      <Card className="border-success/20 bg-gradient-to-br from-card to-success/5">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Available Ports</CardTitle>
          <CheckCircle2 className="h-4 w-4 text-success" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-success">{availablePorts}</div>
          <p className="text-xs text-muted-foreground">{availabilityRate}% availability</p>
        </CardContent>
      </Card>

      <Card className="border-destructive/20 bg-gradient-to-br from-card to-destructive/5">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Ports in Use</CardTitle>
          <XCircle className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-destructive">{usedPorts}</div>
          <p className="text-xs text-muted-foreground">Currently charging</p>
        </CardContent>
      </Card>
    </div>
  );
};
