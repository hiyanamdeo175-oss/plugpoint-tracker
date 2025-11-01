import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Station {
  id: string;
  name: string;
  total_ports: number;
  used_ports: number;
  port_type: string;
  location: string;
}

interface EditStationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  station: Station;
  onUpdate: () => void;
}

export const EditStationDialog = ({
  isOpen,
  onClose,
  station,
  onUpdate,
}: EditStationDialogProps) => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: station.name,
    total_ports: station.total_ports.toString(),
    used_ports: station.used_ports.toString(),
    port_type: station.port_type,
    location: station.location,
  });

  useEffect(() => {
    setFormData({
      name: station.name,
      total_ports: station.total_ports.toString(),
      used_ports: station.used_ports.toString(),
      port_type: station.port_type,
      location: station.location,
    });
  }, [station]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Update the charging station
      const { error: stationError } = await supabase
        .from("charging_stations")
        .update({
          name: formData.name,
          total_ports: parseInt(formData.total_ports),
          used_ports: parseInt(formData.used_ports),
          port_type: formData.port_type,
          location: formData.location,
        })
        .eq("id", station.id);

      if (stationError) throw stationError;

      // Update or create time slot entries for the next 24 hours
      const now = new Date();
      const endTime = new Date(now.getTime() + 24 * 60 * 60 * 1000);

      // Delete existing time slots for this station in the next 24 hours
      await supabase
        .from("port_time_slots")
        .delete()
        .eq("station_id", station.id)
        .lt("start_time", endTime.toISOString())
        .gt("end_time", now.toISOString());

      // Create a new time slot entry reflecting current usage
      const { error: slotError } = await supabase
        .from("port_time_slots")
        .insert({
          station_id: station.id,
          start_time: now.toISOString(),
          end_time: endTime.toISOString(),
          ports_occupied: parseInt(formData.used_ports),
        });

      if (slotError) throw slotError;

      toast({
        title: "Station updated successfully!",
        description: `${formData.name} has been updated.`,
      });

      onClose();
      onUpdate();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update station. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Charging Station</DialogTitle>
          <DialogDescription>
            Update the details of the charging station.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="edit-name">Station Name</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-total-ports">Total Ports</Label>
                <Input
                  id="edit-total-ports"
                  type="number"
                  min="0"
                  value={formData.total_ports}
                  onChange={(e) =>
                    setFormData({ ...formData, total_ports: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-used-ports">Used Ports</Label>
                <Input
                  id="edit-used-ports"
                  type="number"
                  min="0"
                  value={formData.used_ports}
                  onChange={(e) =>
                    setFormData({ ...formData, used_ports: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-port-type">Port Type</Label>
              <Input
                id="edit-port-type"
                value={formData.port_type}
                onChange={(e) =>
                  setFormData({ ...formData, port_type: e.target.value })
                }
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="edit-location">Location</Label>
              <Input
                id="edit-location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                required
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update Station"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
