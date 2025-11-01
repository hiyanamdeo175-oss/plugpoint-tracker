-- Create charging_stations table
CREATE TABLE public.charging_stations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  total_ports INTEGER NOT NULL DEFAULT 0,
  used_ports INTEGER NOT NULL DEFAULT 0,
  port_type TEXT NOT NULL,
  location TEXT NOT NULL,
  last_updated TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.charging_stations ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (anyone can view)
CREATE POLICY "Anyone can view charging stations" 
ON public.charging_stations 
FOR SELECT 
USING (true);

-- Create policies for public insert (anyone can add)
CREATE POLICY "Anyone can add charging stations" 
ON public.charging_stations 
FOR INSERT 
WITH CHECK (true);

-- Create policies for public update (anyone can update)
CREATE POLICY "Anyone can update charging stations" 
ON public.charging_stations 
FOR UPDATE 
USING (true);

-- Create policies for public delete (anyone can delete)
CREATE POLICY "Anyone can delete charging stations" 
ON public.charging_stations 
FOR DELETE 
USING (true);

-- Create function to update last_updated timestamp
CREATE OR REPLACE FUNCTION public.update_charging_station_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.last_updated = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_charging_stations_timestamp
BEFORE UPDATE ON public.charging_stations
FOR EACH ROW
EXECUTE FUNCTION public.update_charging_station_timestamp();

-- Insert sample Pune charging stations
INSERT INTO public.charging_stations (name, total_ports, used_ports, port_type, location) VALUES
('Amanora Mall Charging Hub', 8, 3, 'Type2, CCS', 'Hadapsar, Pune'),
('Phoenix Marketcity Station', 6, 6, 'Type2, CHAdeMO', 'Viman Nagar, Pune'),
('Koregaon Park EV Point', 4, 1, 'Type1, Type2', 'Koregaon Park, Pune'),
('Baner Hub Charging', 10, 5, 'Type2, CCS, CHAdeMO', 'Baner, Pune'),
('Hinjewadi IT Park Station', 12, 8, 'Type2, CCS', 'Hinjewadi Phase 1, Pune'),
('Kothrud Fast Charge', 5, 0, 'CCS, Type2', 'Kothrud, Pune'),
('Shivajinagar Central', 7, 4, 'Type1, Type2, CCS', 'Shivajinagar, Pune'),
('Wakad SuperCharger', 8, 2, 'Type2, CCS, CHAdeMO', 'Wakad, Pune');