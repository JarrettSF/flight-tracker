import { useCallback, useEffect, useState } from "react";
import AircraftMap from "./AircraftMap";
import AircraftDetails from "./AircraftDetails";
import "./App.css";


function App() {
  const [aircraft, setAircraft] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedAircraft, setSelectedAircraft] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(null);

  const fetchAircraft = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch( "https://kptoyt2v4c.execute-api.us-east-2.amazonaws.com/aircraft");

      if (!response.ok) {
        throw new Error("Failed to retrieve aircraft data");
      }

      const data = await response.json();
      setAircraft(data.aircraft);
	setLastUpdated(new Date());
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  fetchAircraft();

  const interval = setInterval(() => {
    fetchAircraft();
  }, 60000);

  return () => clearInterval(interval);
}, [fetchAircraft]);


const filteredAircraft = aircraft.filter((plane) =>
  (plane.callsign || "")
    .toLowerCase()
    .includes(search.toLowerCase())
);

const airborneCount = aircraft.filter(
  (plane) => plane.on_ground === false
).length;

const groundCount = aircraft.filter(
  (plane) => plane.on_ground === true
).length;

const validSpeeds = aircraft.filter(
  (plane) => plane.velocity != null
);

const averageSpeed =
  validSpeeds.length > 0
    ? (
        validSpeeds.reduce(
          (total, plane) => total + plane.velocity,
          0
        ) / validSpeeds.length
      ) * 1.94384
    : 0;

  return (
    <main>
      <h1>Chicago Flight Tracker</h1>

	<p className="last-updated">
  Last updated:{" "}
  {lastUpdated
    ? lastUpdated.toLocaleTimeString()
    : "Waiting for data..."}
</p>

	<div className="stats-grid">
  <div className="stat-card">
    <span>Aircraft Tracked</span>
    <strong>{aircraft.length}</strong>
  </div>

  <div className="stat-card">
    <span>Airborne</span>
    <strong>{airborneCount}</strong>
  </div>

  <div className="stat-card">
    <span>On Ground</span>
    <strong>{groundCount}</strong>
  </div>

  <div className="stat-card">
    <span>Average Speed</span>
    <strong>{averageSpeed.toFixed(1)} <small>knots</small></strong>
  </div>
</div>

      <button onClick={fetchAircraft} disabled={loading}>
        {loading ? "Loading..." : "Refresh Aircraft"}
      </button>

	<input
  type="text"
  placeholder="Search by callsign..."
  value={search}
  onChange={(event) => setSearch(event.target.value)}
/>

	<AircraftMap
  aircraft={filteredAircraft}
  onSelectAircraft={setSelectedAircraft}
  selectedAircraft={selectedAircraft}
/>

<AircraftDetails plane={selectedAircraft} />

      {error && (
  <div className="error-message">
    <strong>Unable to retrieve aircraft data</strong>
    <p>{error}</p>
    <button onClick={fetchAircraft}>
      Try Again
    </button>
  </div>
)}

      {loading && aircraft.length === 0 && (
        <p>Loading aircraft data...</p>
      )}

      {!error && (
        <>
          <h2>Aircraft detected: {filteredAircraft.length}</h2>

          <table>
            <thead>
              <tr>
                <th>Callsign</th>
                <th>Altitude (ft)</th>
                <th>Speed (knots)</th>
                <th>Heading</th>
                <th>Latitude</th>
                <th>Longitude</th>
              </tr>
            </thead>

            <tbody>
              {filteredAircraft.map((plane) => (
                <tr
  	key={plane.icao24}
  	onClick={() => setSelectedAircraft(plane)}
 	 style={{ cursor: "pointer" }}
	>
                  <td>{plane.callsign || "Unknown"}</td>

                  <td>
                    {plane.altitude == null
                      ? "N/A"
                      : Math.round(plane.altitude * 3.28084)}
                  </td>

                  <td>
                    {plane.velocity == null
                      ? "N/A"
                      : (plane.velocity * 1.94384).toFixed(1)}
                  </td>

                  <td>
                    {plane.heading == null
                      ? "N/A"
                      : `${Math.round(plane.heading)}°`}
                  </td>

                  <td>{plane.latitude ?? "N/A"}</td>
                  <td>{plane.longitude ?? "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </main>
  );
}

export default App;