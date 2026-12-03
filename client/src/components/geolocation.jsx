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
  const [position, setPosition] = useState(null);
  const map = useMap();

  useEffect(() => {
    const handleLocationFound = (e) => {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom() * 1.25);
    };

    map.on("locationfound", handleLocationFound);
    return () => {
      map.off("locationfound", handleLocationFound);
    };
  }, [map]);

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
