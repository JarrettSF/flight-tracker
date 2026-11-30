
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

function AircraftMap({ aircraft, onSelectAircraft, selectedAircraft }) {
  return (
    <MapContainer
      center={[41.8781, -87.6298]}
      zoom={8}
      style={{ height: "500px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      {aircraft.map((plane) => {
        if (plane.latitude == null || plane.longitude == null) {
          return null;
        }

        const aircraftIcon = L.divIcon({
          className: "aircraft-marker",
          html: `
            <div style="
              transform: rotate(${plane.heading ?? 0}deg);
              font-size: 24px;
              color: ${selectedAircraft?.icao24 === plane.icao24 ? "#facc15" : "#2563eb"};
              text-align: center;
            ">
              ✈
            </div>
          `,
          iconSize: [30, 30],
          iconAnchor: [15, 15],
        });

        return (
          <Marker
            key={plane.icao24}
            position={[plane.latitude, plane.longitude]}
            icon={aircraftIcon}
            eventHandlers={{
              click: () => onSelectAircraft(plane),
            }}
          >
            <Popup>
              <strong>{plane.callsign || "Unknown aircraft"}</strong>
              <br />
              Altitude: {plane.altitude ?? "N/A"} meters
              <br />
              Heading: {plane.heading ?? "N/A"}°
            </Popup>
          </Marker>
        );
      })}
    </MapContainer>
  );
}

export default AircraftMap;
