import React, { useEffect, useState } from "react";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import L from "leaflet";
import { useMap, Marker } from "react-leaflet";
import "../../src/main.css";

const markerIcon = L.icon({
  iconUrl: "../../assets/marker.svg",
  iconSize: [20, 20],
  popupAnchor: [0, -20],
});

export function LocationControl() {
  // Keep the last reported device position so it can be shown as a marker
  const [position, setPosition] = useState(null);
  const map = useMap();

  // Track Leaflet's location event and remove the listener when the map switches
  useEffect(() => {
    const handleLocationFound = (e) => {
      // Save the position and move the map closer while preserving the current view
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom() * 1.25);
    };

    map.on("locationfound", handleLocationFound);
    // Remove the Leaflet listener to avoid callbacks after map switfh
    return () => {
      map.off("locationfound", handleLocationFound);
    };
  }, [map]);

  // Ask the browser for the device location when the button is pressed
  const handleLocateClick = () => {
    map.locate();
  };

  return (
    <>
      <div className="location-button-wrapper">
        <button id="location-button" type="button" onClick={handleLocateClick}>
          <MyLocationIcon />
        </button>

        {position !== null && <Marker position={position} icon={markerIcon} />}
      </div>
    </>
  );
}
