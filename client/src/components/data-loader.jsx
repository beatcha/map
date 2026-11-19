// Component to load all data instead of splitting into multiple different then

// use client and imports

"use client";
import React, { useEffect, useState } from "react";
import { Marker, Popup } from "react-leaflet";
import L from "leaflet";

// Import icons and sytling
import ag from "../../src/icons/svgs/art-gallery-v4.svg";
import "leaflet/dist/leaflet.css";

// object for icon params

const icon = L.icon({
  iconUrl: ag.src || ag,
  iconRetinaUrl: ag.src || ag,
  iconSize: [20, 20],
  popupAnchor: [0, -20],
});

export function dataHandling() {
  const [geoData, setGeoData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/data/art-galleries.geojson")
      .then((res) =>
        res.ok ? res.json() : Promise.reject(`Status: ${res.status}`),
      )
      .then(setGeoData)
      .catch((err) => setError(err.message || err));
  }, []);

  if (error) return <div>Error loading galleries: {error}</div>;
  if (!geoData) return <div>Loading galleries...</div>;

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
            icon={artGalleryIcon}
          >
            <Popup>{feature.properties?.name || "Art Gallery"}</Popup>
          </Marker>
        );
      })}
    </>
  );
}
