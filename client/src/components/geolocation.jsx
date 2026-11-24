// Source - https://stackoverflow.com/a/66503808
// Posted by kboul
// Retrieved 2026-11-24, License - CC BY-SA 4.0

import React, { useEffect, useState } from "react";

import L from "leaflet";
import { MapContainer, TileLayer, useMap, Marker, Popup } from "react-leaflet";

export function LocationMarker() {
  const [position, setPosition] = useState(null);
  const [bbox, setBbox] = useState([]);

  const map = useMap();

  const markerIcon = L.icon({
    iconUrl: "../../assets/marker.svg",
    iconSize: [20, 20],
    popupAnchor: [0, -20],
  });

  useEffect(() => {
    map.locate().on("locationfound", function (e) {
      setPosition(e.latlng);
      map.flyTo(e.latlng, map.getZoom());
      const radius = e.accuracy;
      const circle = L.circle(e.latlng, radius);
      circle.addTo(map);
      setBbox(e.bounds.toBBoxString().split(","));
    });
  }, [map]);

  return position === null ? null : (
    <Marker position={position} icon={markerIcon}></Marker>
  );
}
