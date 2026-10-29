"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";
import libIcon from "../../src/icons/svgs/library-v2.svg";
import "leaflet/dist/leaflet.css";


const libraryIcon = L.icon({
  iconUrl: libIcon.src || libIcon,
  iconRetinaUrl: libIcon.src || libIcon,
  iconSize:[15,15],
  popupAnchor: [0, -20]
});

export function Libraries() {
  const [geoData, setGeoData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/data/libraries.geojson")
      .then((res) => res.ok ? res.json() : Promise.reject(`Status: ${res.status}`))
      .then(setGeoData)
      .catch((err) => setError(err.message || err));
  }, []);

  if (error) return <div>Error loading libraries: {error}</div>;
  if (!geoData) return <div>Loading libraries...</div>;

  return (
    <>
      {geoData.features?.map((feature, index) => {
     
        const point = feature.geometry?.coordinates?.[0]?.[0]?.[0];
        if (!point) return null;

        const [lng, lat] = point;

        return (
          <Marker 
            key={feature.id || index} 
            position={[lat, lng]} 
            icon={libraryIcon}
          >
            <Popup>
              {feature.properties?.name || "Library"}
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}
