import { useState } from "react";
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
import { Plus } from "lucide-react";

interface AddStationDialogProps {
  onStationAdded: () => void;
}

export const AddStationDialog = ({ onStationAdded }: AddStationDialogProps) => {
  const { toast } = useToast();
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    total_ports: "",
    used_ports: "",
    port_type: "",
    location: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const { error } = await supabase.from("charging_stations").insert([
        {
          name: formData.name,
          total_ports: parseInt(formData.total_ports),
          used_ports: parseInt(formData.used_ports),
          port_type: formData.port_type,
          location: formData.location,
        },
      ]);

      if (error) throw error;

      toast({
        title: "Station added successfully!",
        description: `${formData.name} has been added to the database.`,
      });

      setFormData({
        name: "",
        total_ports: "",
        used_ports: "",
        port_type: "",
        location: "",
      });
      setIsOpen(false);
      onStationAdded();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add station. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Button
        onClick={() => setIsOpen(true)}
        size="lg"
        className="shadow-electric bg-gradient-primary hover:opacity-90"
      >
        <Plus className="mr-2 h-5 w-5" />
        Add New Station
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Charging Station</DialogTitle>
            <DialogDescription>
              Enter the details of the new EV charging station in Pune.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Station Name</Label>
                <Input
                  id="name"
                  placeholder="e.g., Amanora Mall Charging Hub"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="total_ports">Total Ports</Label>
                  <Input
                    id="total_ports"
                    type="number"
                    min="0"
                    placeholder="e.g., 8"
                    value={formData.total_ports}
                    onChange={(e) =>
                      setFormData({ ...formData, total_ports: e.target.value })
                    }
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="used_ports">Used Ports</Label>
                  <Input
                    id="used_ports"
                    type="number"
                    min="0"
                    placeholder="e.g., 3"
                    value={formData.used_ports}
                    onChange={(e) =>
                      setFormData({ ...formData, used_ports: e.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="port_type">Port Type</Label>
                <Input
                  id="port_type"
                  placeholder="e.g., Type2, CCS, CHAdeMO"
                  value={formData.port_type}
                  onChange={(e) =>
                    setFormData({ ...formData, port_type: e.target.value })
                  }
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  placeholder="e.g., Hadapsar, Pune"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Adding..." : "Add Station"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
};
