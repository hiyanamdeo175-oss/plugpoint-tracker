import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { StationCard } from "@/components/StationCard";
import { AddStationDialog } from "@/components/AddStationDialog";
import { StationFilters } from "@/components/StationFilters";
import { StatsOverview } from "@/components/StatsOverview";
import { TimeSlotSelector } from "@/components/TimeSlotSelector";
import { useToast } from "@/hooks/use-toast";
import { Zap, Loader2 } from "lucide-react";
import { addHours, startOfHour } from "date-fns";

interface ChargingStation {
  id: string;
  name: string;
  total_ports: number;
  used_ports: number;
  port_type: string;
  location: string;
  last_updated: string;
}

interface TimeSlot {
  id: string;
  station_id: string;
  start_time: string;
  end_time: string;
  ports_occupied: number;
}

interface StationWithAvailability extends ChargingStation {
  available_ports_in_slot: number;
  used_ports_in_slot: number;
}

const Index = () => {
  const { toast } = useToast();
  const [stations, setStations] = useState<ChargingStation[]>([]);
  const [stationsWithAvailability, setStationsWithAvailability] = useState<StationWithAvailability[]>([]);
  const [filteredStations, setFilteredStations] = useState<StationWithAvailability[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [portTypeFilter, setPortTypeFilter] = useState("all");
  const [selectedStartTime, setSelectedStartTime] = useState<Date | null>(startOfHour(new Date()));
  const [selectedEndTime, setSelectedEndTime] = useState<Date | null>(addHours(startOfHour(new Date()), 2));

  const fetchStations = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("charging_stations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setStations(data || []);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load charging stations. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailabilityForTimeSlot = async () => {
    if (!selectedStartTime || !selectedEndTime) {
      setStationsWithAvailability(stations.map(s => ({
        ...s,
        available_ports_in_slot: s.total_ports - s.used_ports,
        used_ports_in_slot: s.used_ports
      })));
      return;
    }

    try {
      const { data: timeSlots, error } = await supabase
        .from("port_time_slots")
        .select("*")
        .lt("start_time", selectedEndTime.toISOString())
        .gt("end_time", selectedStartTime.toISOString());

      if (error) throw error;

      const stationsWithSlots = stations.map((station) => {
        const stationSlots = (timeSlots || []).filter(
          (slot) => slot.station_id === station.id
        );
        
        const maxOccupied = stationSlots.length > 0
          ? Math.max(...stationSlots.map((slot) => slot.ports_occupied))
          : 0;

        return {
          ...station,
          used_ports_in_slot: maxOccupied,
          available_ports_in_slot: station.total_ports - maxOccupied,
        };
      });

      setStationsWithAvailability(stationsWithSlots);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to load time slot availability.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    fetchStations();
  }, []);

  useEffect(() => {
    if (stations.length > 0) {
      fetchAvailabilityForTimeSlot();
    }
  }, [stations, selectedStartTime, selectedEndTime]);

  useEffect(() => {
    let filtered = stationsWithAvailability;

    if (searchQuery) {
      filtered = filtered.filter(
        (station) =>
          station.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          station.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (portTypeFilter !== "all") {
      filtered = filtered.filter((station) =>
        station.port_type.includes(portTypeFilter)
      );
    }

    setFilteredStations(filtered);
  }, [searchQuery, portTypeFilter, stationsWithAvailability]);

  const totalPorts = stationsWithAvailability.reduce((sum, s) => sum + s.total_ports, 0);
  const usedPorts = stationsWithAvailability.reduce((sum, s) => sum + s.used_ports_in_slot, 0);
  const availablePorts = totalPorts - usedPorts;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <header className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-primary rounded-2xl shadow-electric">
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Pune EV Charging Stations
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Real-time availability of electric vehicle charging stations across Pune.
            Find, manage, and monitor charging infrastructure.
          </p>
        </header>

        {/* Time Slot Selector */}
        <TimeSlotSelector
          selectedStartTime={selectedStartTime}
          selectedEndTime={selectedEndTime}
          onStartTimeChange={setSelectedStartTime}
          onEndTimeChange={setSelectedEndTime}
        />

        {/* Stats Overview */}
        <StatsOverview
          totalStations={stationsWithAvailability.length}
          totalPorts={totalPorts}
          availablePorts={availablePorts}
          usedPorts={usedPorts}
        />

        {/* Filters and Add Button */}
        <div className="flex flex-col md:flex-row gap-4 items-end mb-8">
          <div className="flex-1 w-full">
            <StationFilters
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              portTypeFilter={portTypeFilter}
              onPortTypeChange={setPortTypeFilter}
            />
          </div>
          <AddStationDialog onStationAdded={fetchStations} />
        </div>

        {/* Stations Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredStations.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">
              {searchQuery || portTypeFilter !== "all"
                ? "No stations found matching your filters."
                : "No charging stations available yet."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredStations.map((station) => (
              <StationCard
                key={station.id}
                id={station.id}
                name={station.name}
                totalPorts={station.total_ports}
                usedPorts={station.used_ports_in_slot}
                portType={station.port_type}
                location={station.location}
                lastUpdated={station.last_updated}
                onUpdate={fetchStations}
              />
            ))}
          </div>
        )}

        {/* Footer */}
        <footer className="mt-16 text-center text-sm text-muted-foreground">
          <p>© 2025 Pune EV Charging Network. Built with React + Lovable Cloud.</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
