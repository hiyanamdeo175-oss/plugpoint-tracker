import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Battery, Zap, Clock, Pencil, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { EditStationDialog } from "./EditStationDialog";

interface StationCardProps {
  id: string;
  name: string;
  totalPorts: number;
  usedPorts: number;
  portType: string;
  location: string;
  lastUpdated: string;
  onUpdate: () => void;
}

export const StationCard = ({
  id,
  name,
  totalPorts,
  usedPorts,
  portType,
  location,
  lastUpdated,
  onUpdate,
}: StationCardProps) => {
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);

  const availablePorts = totalPorts - usedPorts;
  const isAvailable = availablePorts > 0;
  const availabilityPercentage = (availablePorts / totalPorts) * 100;

  const handleDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;
    
    setIsDeleting(true);
    try {
      const { error } = await supabase
        .from("charging_stations")
        .delete()
        .eq("id", id);

      if (error) throw error;

      toast({
        title: "Station deleted",
        description: `${name} has been removed successfully.`,
      });
      onUpdate();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete station. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Card 
        className={`transition-all duration-300 hover:shadow-card-hover border-2 ${
          isAvailable 
            ? "border-success/20 bg-gradient-to-br from-card to-success/5" 
            : "border-destructive/20 bg-gradient-to-br from-card to-destructive/5"
        }`}
      >
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <CardTitle className="text-xl font-bold text-foreground mb-2">
                {name}
              </CardTitle>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>{location}</span>
              </div>
            </div>
            <Badge 
              variant={isAvailable ? "default" : "destructive"}
              className={isAvailable ? "bg-success hover:bg-success/90" : ""}
            >
              {isAvailable ? "Available" : "Full"}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex items-center gap-2">
              <Battery className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Ports in Use</p>
                <p className="text-2xl font-bold text-foreground">
                  {usedPorts}/{totalPorts}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Port Types</p>
                <p className="text-sm font-semibold text-foreground">{portType}</p>
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs text-muted-foreground mb-2">
              <span>Availability</span>
              <span>{availabilityPercentage.toFixed(0)}%</span>
            </div>
            <div className="w-full bg-secondary rounded-full h-2.5 overflow-hidden">
              <div
                className={`h-full transition-all duration-500 ${
                  isAvailable ? "bg-success" : "bg-destructive"
                }`}
                style={{ width: `${availabilityPercentage}%` }}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
            <Clock className="h-3 w-3" />
            <span>Updated: {new Date(lastUpdated).toLocaleString()}</span>
          </div>
        </CardContent>

        <CardFooter className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            onClick={() => setIsEditOpen(true)}
          >
            <Pencil className="h-4 w-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="destructive"
            size="sm"
            className="flex-1"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </CardFooter>
      </Card>

      <EditStationDialog
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        station={{
          id,
          name,
          total_ports: totalPorts,
          used_ports: usedPorts,
          port_type: portType,
          location,
        }}
        onUpdate={onUpdate}
      />
    </>
  );
};
