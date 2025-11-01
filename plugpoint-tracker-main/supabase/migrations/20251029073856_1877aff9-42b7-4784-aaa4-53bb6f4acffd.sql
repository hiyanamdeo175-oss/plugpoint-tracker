-- Create table for tracking port availability by time slots
CREATE TABLE public.port_time_slots (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  station_id UUID NOT NULL REFERENCES public.charging_stations(id) ON DELETE CASCADE,
  start_time TIMESTAMP WITH TIME ZONE NOT NULL,
  end_time TIMESTAMP WITH TIME ZONE NOT NULL,
  ports_occupied INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.port_time_slots ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view time slots" 
ON public.port_time_slots 
FOR SELECT 
USING (true);

CREATE POLICY "Anyone can add time slots" 
ON public.port_time_slots 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Anyone can update time slots" 
ON public.port_time_slots 
FOR UPDATE 
USING (true);

CREATE POLICY "Anyone can delete time slots" 
ON public.port_time_slots 
FOR DELETE 
USING (true);

-- Add index for faster queries
CREATE INDEX idx_port_time_slots_station_id ON public.port_time_slots(station_id);
CREATE INDEX idx_port_time_slots_time_range ON public.port_time_slots(start_time, end_time);

-- Insert sample time slot data for today and tomorrow
INSERT INTO public.port_time_slots (station_id, start_time, end_time, ports_occupied)
SELECT 
  id as station_id,
  NOW() + (slot * INTERVAL '2 hours') as start_time,
  NOW() + ((slot + 1) * INTERVAL '2 hours') as end_time,
  FLOOR(RANDOM() * (total_ports + 1))::INTEGER as ports_occupied
FROM 
  public.charging_stations,
  generate_series(0, 11) as slot;