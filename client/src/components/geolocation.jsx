import React, { useEffect, useState } from "react";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import L from "leaflet";
import { useMap, Marker } from "react-leaflet";
import "../../src/style.css";

// const [position, setPosition] = useState(null);
const position = null;

const markerIcon = L.icon({
  iconUrl: "../../assets/marker.svg",
  iconSize: [20, 20],
  popupAnchor: [0, -20],
});

export function LocationControl() {
  const map = useMap();

  useEffect(() => {
    const handleLocationFound = (e) => {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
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
      <button type="button" onClick={handleLocateClick}>
        <MyLocationIcon className="leaflet-top leaflet-left" />
      </button>

      {position !== null && <Marker position={position} icon={markerIcon} />}
    </>
  );
}

// get users current cords to send to route finding

export function userLocation() {
  const pos = position;
}
