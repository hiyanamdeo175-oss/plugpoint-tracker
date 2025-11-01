const express = require("express");
const cors = require("cors");
const app = express();
const PORT = 4000;

app.use(cors());
app.use(express.json());

// Temporary in-memory data
let stations = [
  {
    id: 1,
    name: "Phoenix Mall Station",
    availableSlots: 3,
    totalSlots: 5,
  },
  {
    id: 2,
    name: "Magarpatta Station",
    availableSlots: 1,
    totalSlots: 4,
  },
];

// Get all stations
app.get("/api/stations", (req, res) => {
  res.json(stations);
});

// Get available slots for one station
app.get("/api/stations/:id", (req, res) => {
  const station = stations.find((s) => s.id == req.params.id);
  if (!station) return res.status(404).json({ message: "Station not found" });
  res.json(station);
});

// Book a slot
app.post("/api/book", (req, res) => {
  const { id } = req.body;
  const station = stations.find((s) => s.id == id);
  if (!station) return res.status(404).json({ message: "Station not found" });

  if (station.availableSlots > 0) {
    station.availableSlots--;
    res.json({ success: true, station });
  } else {
    res.status(400).json({ success: false, message: "No slots available" });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
});
