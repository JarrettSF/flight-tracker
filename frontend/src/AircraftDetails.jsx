function AircraftDetails({ plane }) {
  if (!plane) {
    return <p>Select an aircraft to view its details.</p>;
  }

  const altitudeFeet =
    plane.altitude == null
      ? "N/A"
      : `${Math.round(plane.altitude * 3.28084)} ft`;

  const speedKnots =
    plane.velocity == null
      ? "N/A"
      : `${(plane.velocity * 1.94384).toFixed(1)} knots`;

  return (
    <section>
      <h2>Aircraft Details</h2>

      <p><strong>Callsign:</strong> {plane.callsign || "Unknown"}</p>
      <p><strong>ICAO24:</strong> {plane.icao24}</p>
      <p><strong>Origin:</strong> {plane.origin_country}</p>
      <p><strong>Altitude:</strong> {altitudeFeet}</p>
      <p><strong>Speed:</strong> {speedKnots}</p>
      <p><strong>Heading:</strong> {plane.heading ?? "N/A"}°</p>
      <p><strong>Vertical Rate:</strong> {plane.vertical_rate ?? "N/A"} m/s</p>
      <p><strong>Status:</strong> {plane.on_ground ? "On Ground" : "Airborne"}</p>
    </section>
  );
}

export default AircraftDetails;